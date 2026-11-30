export async function iniciarPortada() {
    const portada = document.querySelector(".portada__contenido");

    if (!portada) return;

    try {
        const respuesta = await fetch("assets/data/articulos.json");

        if (!respuesta.ok) {
            throw new Error("No se pudieron cargar los artículos");
        }

        const articulos = await respuesta.json();

        if (!Array.isArray(articulos)) {
            throw new Error("El archivo de artículos no contiene una lista válida");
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