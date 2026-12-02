import { actualizarFavoritos } from "./favoritos.js";

export async function iniciarPortada() {
    const portada = document.querySelector(".portada__contenido");

    if (!portada) return;

    try {
        let articulos;

        try {
            const respuestaAPI = await fetch(new URL("../../api/articulos.php", import.meta.url));
            if (!respuestaAPI.ok) throw new Error("API no disponible");
            articulos = await respuestaAPI.json();
        } catch (errorAPI) {

            const respuesta = await fetch("assets/data/articulos.json");
            if (!respuesta.ok) throw new Error("No se pudieron cargar los artículos");
            articulos = await respuesta.json();
        }

        if (!Array.isArray(articulos)) {
            throw new Error("La fuente de artículos no contiene una lista válida");
        }

        // El inicio muestra los cuatro artículos más recientes, sin depender
        // del orden en que la API o el archivo JSON entregue los registros.
        articulos.sort((a, b) => Number(b.id) - Number(a.id));

        const listaInicio = document.getElementById("lista-inicio");
        if (listaInicio) {
            listaInicio.replaceChildren();
            articulos.slice(0, 4).forEach((articulo) => {
                const tarjeta = document.createElement("article");
                tarjeta.className = "articulos__tarjeta";

                const categoria = document.createElement("p");
                categoria.className = "articulos__categoria";
                const categoriaTexto = document.createElement("strong");
                categoriaTexto.textContent = articulo.categoria;
                categoria.append(categoriaTexto);

                const imagen = document.createElement("img");
                imagen.className = "articulos__imagen";
                imagen.src = articulo.imagen.replace(/^\.\.\//, "");
                imagen.alt = articulo.alt || "";
                imagen.loading = "lazy";

                const titulo = document.createElement("h3");
                titulo.className = "articulos__titulo";
                titulo.textContent = articulo.titulo;

                const descripcion = document.createElement("p");
                descripcion.textContent = articulo.descripcion;

                const favorito = document.createElement("button");
                favorito.type = "button";
                favorito.className = "boton-favorito";
                favorito.dataset.favorito = String(articulo.id);
                favorito.setAttribute("aria-pressed", "false");
                favorito.setAttribute("aria-label", "Guardar " + articulo.titulo);

                const enlace = document.createElement("a");
                enlace.className = "boton";
                enlace.href = articulo.enlace.replace(/^\.\.\//, "");
                enlace.textContent = "Leer artículo";

                tarjeta.append(categoria, imagen, titulo, descripcion, favorito, enlace);
                listaInicio.append(tarjeta);
            });
            actualizarFavoritos();
        }

        const idsRecomendados = [7, 8, 13];

        const disponibles = articulos.filter(articulo =>
            idsRecomendados.includes(Number(articulo.id))
        );

        const faltantes = idsRecomendados.filter(id =>
            !disponibles.some(articulo => Number(articulo.id) === id)
        );

        if (faltantes.length > 0) {
            console.warn("Faltan estos artículos en articulos.json:", faltantes);
        }

        if (disponibles.length === 0) return;

        const anterior = sessionStorage.getItem("nodo_ultima_portada");

        let opciones = disponibles.filter(articulo =>
            String(articulo.id) !== anterior
        );

        if (opciones.length === 0) {
            opciones = disponibles;
        }

        const indice = Math.floor(Math.random() * opciones.length);
        const elegido = opciones[indice];

        sessionStorage.setItem("nodo_ultima_portada", String(elegido.id));

        const imagen = portada.querySelector(".portada__imagen");
        const categoria = portada.querySelector(".portada__informacion .destacado");
        const titulo = portada.querySelector(".portada__informacion h3");
        const parrafos = portada.querySelectorAll(
            ".portada__informacion > p:not(.destacado)"
        );
        const enlace = portada.querySelector(".portada__informacion a.boton");

        if (imagen) {
            imagen.src = elegido.imagen.replace(/^\.\.\//, "");
            imagen.alt = elegido.alt;
        }

        if (categoria) {
            categoria.textContent = elegido.categoria;
        }

        if (titulo) {
            titulo.textContent = elegido.titulo;
        }

        if (parrafos.length > 0) {
            parrafos[0].textContent = elegido.descripcion;
        }

        if (parrafos.length > 1) {
            parrafos[1].remove();
        }

        if (enlace) {
            enlace.href = elegido.enlace.replace(/^\.\.\//, "");
        }

        console.log("Lectura recomendada:", elegido.id, elegido.titulo);

    } catch (error) {
        console.error("No se pudo actualizar la lectura recomendada:", error);
    }
}