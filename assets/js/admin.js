import { iniciarIdioma } from "./idioma.js";

const API_AUTH = new URL("../../api/auth.php", import.meta.url);
const API_ARTICULOS = new URL("../../api/articulos.php", import.meta.url);
const API_ADMIN = new URL("../../api/admin.php", import.meta.url);
const API_TRADUCCIONES = new URL("../data/interfaz-en.json", import.meta.url);

let traduccionesAdmin = {};

async function cargarTraduccionesAdmin() {
    if (localStorage.getItem("nodo_idioma") !== "en") {
        return;
    }

    try {
        const respuesta = await fetch(API_TRADUCCIONES);

        if (!respuesta.ok) {
            throw new Error("No se pudieron cargar las traducciones.");
        }

        traduccionesAdmin = await respuesta.json();

    } catch (error) {
        console.error(error);
    }
}

function traducirTituloArticulo(titulo) {
    if (localStorage.getItem("nodo_idioma") !== "en") {
        return titulo;
    }

    return traduccionesAdmin[titulo] || titulo;
}
const adminSection = document.getElementById("seccion-admin");
const accessMessage = document.getElementById("mensaje-acceso-admin");

const articleForm = document.getElementById("form-articulo");
const articleMessage = document.getElementById("mensaje-articulo");
const articleList = document.getElementById("lista-articulos-admin");
const articleState = document.getElementById("estado-articulos-admin");

const logoutButton = document.getElementById("btn-cerrar-sesion");
const cancelButton = document.getElementById("btn-cancelar-edicion");
const formTitle = document.getElementById("titulo-formulario");
const saveButton = document.getElementById("btn-guardar-articulo");

const tabs = document.querySelectorAll("[data-admin-tab]");
const panels = document.querySelectorAll("[data-admin-panel]");

const tableReactions = document.getElementById("tabla-reacciones");
const tableUsers = document.getElementById("tabla-usuarios");
const tableProposals = document.getElementById("tabla-propuestas");

let csrfToken = "";
let editingId = null;
let articles = [];

iniciarIdioma();

async function request(url, options = {}) {
    const response = await fetch(url, {
        credentials: "same-origin",
        ...options,
        headers: {
            ...(options.headers || {}),
            ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {})
        }
    });

    const data = response.status === 204
        ? null
        : await response.json();

    if (!response.ok) {
        throw new Error(data?.error || `Error HTTP ${response.status}`);
    }

    return data;
}

// -----------------------------
// PESTAÑAS
// -----------------------------

function mostrarPestana(nombre) {
    tabs.forEach((tab) => {
        const activa = tab.dataset.adminTab === nombre;

        tab.setAttribute("aria-selected", String(activa));
        tab.tabIndex = activa ? 0 : -1;
    });

    panels.forEach((panel) => {
        panel.hidden = panel.dataset.adminPanel !== nombre;
    });

    if (nombre !== "articulos") {
        cargarDatosPanel();
    }
}

tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
        mostrarPestana(tab.dataset.adminTab);
    });
});

// -----------------------------
// SESIÓN Y PERMISOS
// -----------------------------

async function comprobarSesion() {
    try {
        const estado = await request(API_AUTH);

        if (!estado.autenticado) {
            window.location.href = "login.html";
            return;
        }

        if (estado.rol !== "admin") {
            window.location.href = "../index.html";
            return;
        }

        csrfToken = estado.csrfToken;

adminSection.hidden = false;
accessMessage.hidden = true;

await cargarTraduccionesAdmin();

mostrarPestana("articulos");

await cargarArticulos();
await cargarDatosPanel();

    } catch (error) {
        accessMessage.hidden = false;
        accessMessage.textContent = error.message;
    }
}

// -----------------------------
// CERRAR SESIÓN
// -----------------------------

logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;

    try {
        await request(API_AUTH, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                accion: "logout",
                csrfToken
            })
        });

        localStorage.removeItem("nodo_perfil");
        window.location.href = "../index.html";

    } catch (error) {
        articleMessage.textContent = error.message;
        logoutButton.disabled = false;
    }
});

// -----------------------------
// GESTIÓN DE ARTÍCULOS
// -----------------------------

function limpiarFormulario() {
    editingId = null;
    articleForm.reset();

    articleForm.elements.autor.value = "Juan Pablo Zamora Romero";

    formTitle.textContent = "Agregar artículo";
    saveButton.textContent = "Guardar artículo";
    cancelButton.hidden = true;
}

cancelButton.addEventListener("click", limpiarFormulario);

articleForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const datos = Object.fromEntries(new FormData(articleForm));

    articleMessage.textContent = "Guardando...";
    saveButton.disabled = true;

    try {
        const url = editingId
            ? `${API_ARTICULOS.href}?id=${editingId}`
            : API_ARTICULOS.href;

        const result = await request(url, {
            method: editingId ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datos)
        });

        articleMessage.textContent = editingId
            ? "Artículo actualizado."
            : `Artículo creado con ID ${result.id}.`;

        limpiarFormulario();
        await cargarArticulos();
        await cargarDatosPanel();

    } catch (error) {
        articleMessage.textContent = error.message;

    } finally {
        saveButton.disabled = false;
    }
});

async function cargarArticulos() {
    articleState.textContent =
    localStorage.getItem("nodo_idioma") === "en"
        ? "Loading articles..."
        : "Cargando artículos...";

    try {
        articles = await request(API_ARTICULOS);
        articleList.replaceChildren();

        if (!articles.length) {
            articleState.textContent = "Todavía no hay artículos registrados.";
            return;
        }

        const ingles = localStorage.getItem("nodo_idioma") === "en";

articleState.textContent = ingles
    ? `${articles.length} registered articles.`
    : `${articles.length} artículos registrados.`;

        articles.forEach((article) => {
            const row = document.createElement("article");
            row.className = "admin-articulo";

            const info = document.createElement("div");

            const title = document.createElement("strong");
            title.textContent = traducirTituloArticulo(article.titulo);

            const category = document.createElement("p");
            category.textContent = article.categoria;

            info.append(title, category);

            const actions = document.createElement("div");
            actions.className = "admin-acciones";

            const edit = document.createElement("button");
            edit.type = "button";
            edit.className = "boton";
            edit.textContent = "Editar";
            edit.addEventListener("click", () => editarArticulo(article));

            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "boton";
            remove.textContent = "Eliminar";
            remove.addEventListener("click", () => eliminarArticulo(article.id));

            actions.append(edit, remove);
            row.append(info, actions);
            articleList.append(row);
        });

    } catch (error) {
        articleState.textContent = error.message;
    }
}

function editarArticulo(article) {
    editingId = Number(article.id);

    for (const [key, value] of Object.entries(article)) {
        const campo = articleForm.elements.namedItem(key);

        if (campo) {
            campo.value = value ?? "";
        }
    }

    formTitle.textContent = `Editar artículo #${editingId}`;
    saveButton.textContent = "Guardar cambios";
    cancelButton.hidden = false;

    articleForm.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    articleForm.elements.titulo.focus();
}

async function eliminarArticulo(id) {
    if (!confirm("¿Seguro que quieres eliminar este artículo?")) {
        return;
    }

    try {
        await request(`${API_ARTICULOS.href}?id=${id}`, {
            method: "DELETE"
        });

        articleMessage.textContent = "Artículo eliminado.";

        if (editingId === Number(id)) {
            limpiarFormulario();
        }

        await cargarArticulos();
        await cargarDatosPanel();

    } catch (error) {
        articleMessage.textContent = error.message;
    }
}

// -----------------------------
// TABLAS DEL PANEL
// -----------------------------

function crearTabla(contenedor, encabezados, filas) {
    contenedor.replaceChildren();

    if (!filas.length) {
        const vacio = document.createElement("p");
        vacio.className = "admin-vacio";
        vacio.textContent = "Sin datos para mostrar.";
        contenedor.append(vacio);
        return;
    }

    const tabla = document.createElement("table");
    tabla.className = "admin-tabla";

    const thead = document.createElement("thead");
    const filaEncabezados = document.createElement("tr");

    encabezados.forEach((texto) => {
        const th = document.createElement("th");
        const span = document.createElement("span");

        span.textContent = texto;
        th.append(span);
        filaEncabezados.append(th);
    });

    thead.append(filaEncabezados);

    const tbody = document.createElement("tbody");

    filas.forEach((fila) => {
        const tr = document.createElement("tr");

        fila.forEach((valor) => {
            const td = document.createElement("td");
            td.textContent = valor ?? "—";
            tr.append(td);
        });

        tbody.append(tr);
    });

    tabla.append(thead, tbody);
    contenedor.append(tabla);
}

async function cargarDatosPanel() {
    try {
        const datos = await request(API_ADMIN);

        const filasReacciones = datos.reacciones.map((item) => [
            traducirTituloArticulo(item.titulo),
            Number(item.encanta),
            Number(item.gusta),
            Number(item.no_gusta),
            Number(item.total)
        ]);

        crearTabla(
            tableReactions,
            ["Artículo", "Me encanta", "Me gusta", "No me gusta", "Total"],
            filasReacciones
        );

        const filasUsuarios = datos.usuarios.map((usuario) => [
            usuario.usuario,
            usuario.correo || "Sin correo",
            usuario.rol === "admin" ? "Administrador" : "Usuario",
            usuario.creado_en
        ]);

        crearTabla(
            tableUsers,
            ["Usuario", "Correo", "Rol", "Fecha de registro"],
            filasUsuarios
        );

        const filasPropuestas = datos.propuestas.map((propuesta) => [
            propuesta.tema,
            propuesta.descripcion,
            propuesta.fecha
        ]);

        crearTabla(
            tableProposals,
            ["Tema", "Descripción", "Fecha"],
            filasPropuestas
        );

    } catch (error) {
        [tableReactions, tableUsers, tableProposals].forEach((contenedor) => {
            contenedor.textContent = error.message;
        });
    }
}

comprobarSesion();