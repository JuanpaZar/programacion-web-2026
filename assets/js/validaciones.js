export function validarRegistro(datos) {
    const errores = {};
    const ingles = localStorage.getItem("nodo_idioma") === "en";

    const nombreUsuario = datos.nombre.trim();

    if (nombreUsuario.length < 3) {
        errores.nombre = ingles
            ? "Your username must have at least 3 characters"
            : "El nombre de usuario debe tener al menos 3 caracteres";
    }

    else if (nombreUsuario.length > 20) {
        errores.nombre = ingles
            ? "Your username cannot be longer than 20 characters"
            : "El nombre de usuario no puede tener más de 20 caracteres";
    }

    else if (!/^[a-zA-Z0-9_]+$/.test(nombreUsuario)) {
        errores.nombre = ingles
            ? "Your username can only contain letters, numbers and underscores"
            : "El nombre de usuario solo puede contener letras, números y guiones bajos";
    }

    if (!/^\S+@\S+\.\S+$/.test(datos.correo.trim())) {
        errores.correo = ingles
            ? "Enter a valid email address"
            : "Escribe un correo válido";
    }

    if (datos.contrasena.length < 6) {
        errores.contrasena = ingles
            ? "Your password must be at least 6 characters long"
            : "La contraseña debe tener al menos 6 caracteres";
    }

    if (!datos.tema || datos.tema === "seleccionar") {
        errores.tema = ingles
            ? "Choose a topic or select No preference"
            : "Selecciona un tema o la opción Sin preferencias";
    }

    return errores;
}