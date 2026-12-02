const clavePerfil = "nodo_perfil";

export function guardarPerfilLocal(nombre) {
    try {
        localStorage.setItem(
            clavePerfil,
            JSON.stringify({ nombre: String(nombre).trim() })
        );
    } catch (error) {
        console.error("No se pudo guardar el nombre de perfil", error);
    }
}

export function iniciarPerfil() {
    const bienvenida = document.querySelector(".bienvenida");
    if (!bienvenida) return;

    const anterior = document.getElementById("perfil-local");
    if (anterior) anterior.remove();

    let perfil = null;

    try {
        perfil = JSON.parse(localStorage.getItem(clavePerfil));
    } catch (error) {
        console.error("No se pudo leer el perfil", error);
    }

    if (!perfil || typeof perfil.nombre !== "string" || !perfil.nombre.trim()) {
        return;
    }

    const contenedor = document.createElement("div");
    contenedor.id = "perfil-local";
    contenedor.className = "perfil-local";

    const saludo = document.createElement("p");
    saludo.classList.add("destacado");

    function actualizarSaludo() {
        const ingles = localStorage.getItem("nodo_idioma") === "en";

        saludo.textContent = ingles
            ? `Hi, ${perfil.nombre} 👋`
            : `Hola, ${perfil.nombre} 👋`;
    }

    actualizarSaludo();

    contenedor.append(saludo);

    const titulo = bienvenida.querySelector("h2");

    if (titulo) {
        bienvenida.insertBefore(contenedor, titulo);
    } else {
        bienvenida.append(contenedor);
    }

    const botonIdioma = document.getElementById("boton-idioma");

    if (botonIdioma) {
        botonIdioma.addEventListener("click", () => {
            setTimeout(actualizarSaludo, 0);
        });
    }
}