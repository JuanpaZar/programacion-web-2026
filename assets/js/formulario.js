import { validarRegistro } from "./validaciones.js";
import { guardarPerfilLocal } from "./perfil.js";
import Swal from "../vendor/sweetalert2.esm.all.js";

const API_AUTH = new URL("../../api/auth.php", import.meta.url);

export function iniciarFormulario() {
    const formulario = document.getElementById("form-registro");
    if (!formulario) return;

    const mensaje = document.getElementById("mensaje-registro");
    const botonEnviar = formulario.querySelector('button[type="submit"]');
    const camposValidables = ["nombre", "correo", "contrasena", "tema"];

    function obtenerDatos() {
        const datos = Object.fromEntries(new FormData(formulario));
        datos.notificaciones = formulario.elements.notificaciones.checked;
        return datos;
    }

    function actualizarCampo(nombre, error) {
        const campo = formulario.elements.namedItem(nombre);
        const campoError = formulario.querySelector(`[data-error-para="${nombre}"]`);
        if (!campo || !campoError) return;

        const tieneError = Boolean(error);
        campoError.textContent = error || "";
        campo.classList.toggle("invalido", tieneError);
        campo.setAttribute("aria-invalid", String(tieneError));
    }

    formulario.addEventListener("submit", async function (e) {
        e.preventDefault();
        const datos = obtenerDatos();
        const errores = validarRegistro(datos);
        let primerCampoError = null;

        camposValidables.forEach(function (nombre) {
            const error = errores[nombre] || "";
            actualizarCampo(nombre, error);
            if (error && !primerCampoError) {
                primerCampoError = formulario.elements.namedItem(nombre);
            }
        });

        if (Object.keys(errores).length > 0) {
            mensaje.textContent = "Revisa los campos señalados para continuar.";
            primerCampoError?.focus();
            return;
        }

        const ingles = localStorage.getItem("nodo_idioma") === "en";
        botonEnviar.disabled = true;
        formulario.setAttribute("aria-busy", "true");
        mensaje.textContent = "Creando cuenta...";

        try {
            const respuesta = await fetch(API_AUTH, {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...datos, accion: "register" })
            });
            const resultado = await respuesta.json();
            if (!respuesta.ok) throw new Error(resultado.error || "No se pudo crear la cuenta.");

            guardarPerfilLocal(resultado.usuario);

            await Swal.fire({
                icon: "success",
                title: ingles ? "Account created" : "Cuenta creada",
                text: ingles ? "Your account is ready." : "Tu cuenta se creó correctamente. Ya has iniciado sesión.",
                confirmButtonText: ingles ? "Continue" : "Continuar"
            });

            window.location.href = "../index.html";
        } catch (error) {
            mensaje.textContent = error.message;
            botonEnviar.disabled = false;
            formulario.removeAttribute("aria-busy");
        }
    });

    function revisarCampo(e) {
        const campo = e.target;
        if (!camposValidables.includes(campo.name)) return;
        const errores = validarRegistro(obtenerDatos());
        actualizarCampo(campo.name, errores[campo.name] || "");
        if (Object.keys(errores).length === 0) mensaje.textContent = "";
    }

    formulario.addEventListener("input", revisarCampo);
    formulario.addEventListener("change", revisarCampo);
}
