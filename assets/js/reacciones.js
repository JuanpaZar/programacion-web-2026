import { tieneSesion, solicitarRegistro } from "./favoritos.js";

const claveReacciones = "nodo_reacciones";
const API_AUTH = new URL("../../api/auth.php", import.meta.url);
const API_REACCIONES = new URL("../../api/reacciones.php", import.meta.url);

export function leerReacciones() {
    try {
        const datos = JSON.parse(localStorage.getItem(claveReacciones));

        return datos && typeof datos === "object" && !Array.isArray(datos)
            ? datos
            : {};
    } catch (error) {
        console.error("No se pudieron leer las reacciones", error);
        return {};
    }
}

function guardarReacciones(reacciones) {
    try {
        localStorage.setItem(claveReacciones, JSON.stringify(reacciones));
    } catch (error) {
        console.error("No se pudieron guardar las reacciones", error);
    }
}

export function iniciarReacciones() {
    const articulo = document.querySelector(".lectura");
    if (!articulo) return;

    const favorito = articulo.querySelector(".boton-favorito");
    if (!favorito) return;

    const idArticulo = Number(favorito.dataset.favorito);
    if (!Number.isInteger(idArticulo) || idArticulo < 1) return;

    let csrfToken = "";
    let seleccionada = leerReacciones()[String(idArticulo)] || null;

    const seccion = document.createElement("section");
    seccion.classList.add("lectura__reacciones");

    const titulo = document.createElement("h3");
    titulo.textContent = "¿Qué te pareció este artículo?";

    const contenedor = document.createElement("div");
    contenedor.style.display = "flex";
    contenedor.style.flexWrap = "wrap";
    contenedor.style.gap = "10px";

    const mensaje = document.createElement("p");
    mensaje.setAttribute("role", "status");
    mensaje.setAttribute("aria-live", "polite");

    const opciones = [
        { valor: "encanta", texto: "❤️ Me encanta", color: "#D85C75" },
        { valor: "gusta", texto: "👍 Me gusta", color: "#5B9EAF" },
        { valor: "no-gusta", texto: "👎 No me gusta", color: "#A67C65" }
    ];

    function actualizarCache() {
        const reacciones = leerReacciones();

        if (seleccionada) {
            reacciones[String(idArticulo)] = seleccionada;
        } else {
            delete reacciones[String(idArticulo)];
        }

        guardarReacciones(reacciones);
    }

    function actualizarBotones() {
        contenedor.querySelectorAll("button").forEach((boton) => {
            const activo = boton.dataset.reaccion === seleccionada;
            const color = boton.dataset.color;

            boton.setAttribute("aria-pressed", String(activo));
            boton.style.backgroundColor = activo ? color : "transparent";
            boton.style.color = activo ? "#FFFFFF" : "var(--color-texto)";
            boton.style.border = activo
                ? `1px solid ${color}`
                : "1px solid var(--color-acento)";
            boton.style.fontWeight = activo ? "bold" : "normal";
        });
    }

    async function cargarReaccionServidor() {
        try {
            const respuestaSesion = await fetch(API_AUTH, {
                credentials: "same-origin"
            });

            if (!respuestaSesion.ok) return;

            const sesion = await respuestaSesion.json();

            if (!sesion.autenticado) return;

            csrfToken = sesion.csrfToken;

            const respuesta = await fetch(
                `${API_REACCIONES.href}?articulo_id=${idArticulo}`,
                { credentials: "same-origin" }
            );

            if (!respuesta.ok) return;

            const datos = await respuesta.json();
            seleccionada = datos.reaccion || null;

            actualizarCache();
            actualizarBotones();

        } catch (error) {
            console.error("No se pudo consultar la reacción:", error);
        }
    }

    async function cambiarReaccion(valor) {
        if (!tieneSesion()) {
            solicitarRegistro();
            return;
        }

        mensaje.textContent = "";

        try {
            if (!csrfToken) {
                const respuestaSesion = await fetch(API_AUTH, {
                    credentials: "same-origin"
                });

                const sesion = await respuestaSesion.json();

                if (!respuestaSesion.ok || !sesion.autenticado) {
                    throw new Error("Inicia sesión nuevamente para reaccionar.");
                }

                csrfToken = sesion.csrfToken;
            }

            const quitar = seleccionada === valor;

            const respuesta = await fetch(API_REACCIONES, {
                method: quitar ? "DELETE" : "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRF-Token": csrfToken
                },
                body: JSON.stringify({
                    articulo_id: idArticulo,
                    reaccion: valor
                })
            });

            const resultado = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(resultado.error || "No se pudo guardar la reacción.");
            }

            seleccionada = resultado.reaccion;
            actualizarCache();
            actualizarBotones();

            document.dispatchEvent(new Event("reacciones-actualizadas"));

        } catch (error) {
            mensaje.textContent = error.message;
        }
    }

    opciones.forEach((opcion) => {
        const boton = document.createElement("button");

        boton.type = "button";
        boton.classList.add("boton");
        boton.dataset.reaccion = opcion.valor;
        boton.dataset.color = opcion.color;
        boton.textContent = opcion.texto;

        boton.addEventListener("click", () => {
            cambiarReaccion(opcion.valor);
        });

        contenedor.append(boton);
    });

    seccion.append(titulo, contenedor, mensaje);

    const navegacion = articulo.querySelector(".lectura__navegacion");

    if (navegacion) {
        articulo.insertBefore(seccion, navegacion);
    } else {
        articulo.append(seccion);
    }

    actualizarBotones();
    cargarReaccionServidor();
}