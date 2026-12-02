import { guardarPerfilLocal } from "./perfil.js";
import { iniciarIdioma } from "./idioma.js";

const API_AUTH = new URL("../../api/auth.php", import.meta.url);

const formulario = document.getElementById("form-login-publico");
const mensaje = document.getElementById("mensaje-login-publico");
iniciarIdioma();

async function consultarSesion() {
    const respuesta = await fetch(API_AUTH, {
        credentials: "same-origin"
    });

    if (!respuesta.ok) {
        throw new Error("No se pudo consultar la sesión.");
    }

    return respuesta.json();
}

function redirigirPorRol(rol) {
    if (rol === "admin") {
        window.location.href = "admin.html";
    } else {
        window.location.href = "../index.html";
    }
}

consultarSesion()
    .then((estado) => {
        if (estado.autenticado) {
            redirigirPorRol(estado.rol);
        }
    })
    .catch(() => {
        mensaje.textContent =
            "No se pudo conectar con el servidor. Inténtalo de nuevo.";
    });

formulario.addEventListener("submit", async (event) => {
    event.preventDefault();

    const boton = formulario.querySelector('button[type="submit"]');
    const datos = Object.fromEntries(new FormData(formulario));

    boton.disabled = true;
    mensaje.textContent = "Comprobando acceso...";

    try {
        const respuesta = await fetch(API_AUTH, {
            method: "POST",
            credentials: "same-origin",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                ...datos,
                accion: "login"
            })
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(
                resultado.error || "No se pudo iniciar sesión."
            );
        }

        guardarPerfilLocal(resultado.usuario);

        mensaje.textContent = "Acceso correcto. Redirigiendo...";

        redirigirPorRol(resultado.rol);

    } catch (error) {
        mensaje.textContent = error.message;
        boton.disabled = false;
    }
});