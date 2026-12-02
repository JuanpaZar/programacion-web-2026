const API_AUTH = new URL("../../api/auth.php", import.meta.url);

export function iniciarMenu() {
    const encabezado = document.querySelector(".encabezado");
    if (!encabezado) return;

    const menuAnterior = encabezado.querySelector(".menu");
    if (menuAnterior) menuAnterior.remove();

    const script = document.querySelector('script[src$="assets/js/main.js"]');
    const rutaBase = script && script.getAttribute("src").startsWith("../")
        ? "../"
        : "";

    const menu = document.createElement("nav");
    menu.classList.add("menu");
    menu.setAttribute("aria-label", "Navegación principal");

    menu.innerHTML = `
        <button
            type="button"
            class="menu__boton boton-interactivo"
            id="boton-menu"
            aria-expanded="false"
            aria-controls="lista-menu">
            ☰ Menú
        </button>

        <ul class="menu__lista" id="lista-menu">

            <li class="menu__item">
                <a class="menu__enlace" href="${rutaBase}index.html">Inicio</a>
            </li>

            <li class="menu__item">
                <a class="menu__enlace" href="${rutaBase}pages/articulos.html">Artículos</a>
            </li>

            <li class="menu__item">
                <a class="menu__enlace" href="${rutaBase}pages/favoritos.html">Mis guardados</a>
            </li>

            <li class="menu__item">
                <a class="menu__enlace" href="${rutaBase}pages/temas.html">Temas</a>
            </li>

            <li class="menu__item">
                <a class="menu__enlace" href="${rutaBase}pages/sobre-mi.html">Sobre mí</a>
            </li>

            <li class="menu__item" id="opcion-acceso">
                <a class="menu__enlace" href="${rutaBase}pages/login.html">Iniciar sesión</a>
            </li>

            <li class="menu__item" id="opcion-admin" hidden>
                <a class="menu__enlace" href="${rutaBase}pages/admin.html">Panel de gestión</a>
            </li>

            <li class="menu__item" id="opcion-cerrar" hidden>
                <button
                    type="button"
                    class="tema__boton boton-interactivo"
                    id="boton-cerrar-sesion">
                    Cerrar sesión
                </button>
            </li>

            <li class="menu__item">
                <button
                    type="button"
                    class="tema__boton boton-interactivo"
                    id="boton-tema"
                    aria-pressed="true">
                    Modo
                </button>
            </li>

        </ul>
    `;

    encabezado.prepend(menu);

    const botonVolver = encabezado.querySelector(":scope > a.boton");
    if (botonVolver) botonVolver.remove();

    const titulo = encabezado.querySelector("h1");

    if (titulo && !titulo.querySelector("a")) {
        const enlaceInicio = document.createElement("a");
        enlaceInicio.href = rutaBase + "index.html";
        enlaceInicio.textContent = titulo.textContent;
        enlaceInicio.style.color = "inherit";
        enlaceInicio.style.textDecoration = "none";
        titulo.replaceChildren(enlaceInicio);
    }

    const botonMenu = menu.querySelector("#boton-menu");

    function cerrarMenu(devolverFoco = false) {
        menu.classList.remove("menu--abierto");
        botonMenu.setAttribute("aria-expanded", "false");

        if (devolverFoco) botonMenu.focus();
    }

    botonMenu.addEventListener("click", () => {
        const abierto = menu.classList.toggle("menu--abierto");
        botonMenu.setAttribute("aria-expanded", String(abierto));
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && menu.classList.contains("menu--abierto")) {
            cerrarMenu(true);
        }
    });

    document.addEventListener("click", (event) => {
        if (!menu.contains(event.target) && menu.classList.contains("menu--abierto")) {
            cerrarMenu();
        }
    });

    fetch(API_AUTH, { credentials: "same-origin" })
        .then((respuesta) => {
            if (!respuesta.ok) {
                throw new Error("No se pudo consultar la sesión.");
            }

            return respuesta.json();
        })
        .then((estado) => {
            if (!estado.autenticado) {
                localStorage.removeItem("nodo_perfil");
                return;
            }

            menu.querySelector("#opcion-acceso").hidden = true;
            menu.querySelector("#opcion-cerrar").hidden = false;

            if (estado.rol === "admin") {
                menu.querySelector("#opcion-admin").hidden = false;
            }

            const botonCerrar = menu.querySelector("#boton-cerrar-sesion");

            botonCerrar.addEventListener("click", async () => {
                botonCerrar.disabled = true;

                try {
                    const respuesta = await fetch(API_AUTH, {
                        method: "POST",
                        credentials: "same-origin",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            accion: "logout",
                            csrfToken: estado.csrfToken
                        })
                    });

                    const resultado = await respuesta.json();

                    if (!respuesta.ok) {
                        throw new Error(resultado.error || "No se pudo cerrar sesión.");
                    }

                    localStorage.removeItem("nodo_perfil");
                    window.location.href = rutaBase + "index.html";

                } catch (error) {
                    console.error(error);
                    botonCerrar.disabled = false;
                }
            });
        })
        .catch((error) => {
            console.error("No se pudo comprobar la sesión:", error);
        });
}