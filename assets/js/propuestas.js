const API = new URL('../../api/propuestas.php', import.meta.url);

export function iniciarPropuestas() {
    const formulario = document.getElementById('form-sugerencias');
    const lista = document.getElementById('lista-propuestas');
    const estado = document.getElementById('estado-propuestas');
    const mensaje = document.getElementById('mensaje-sugerencia');
    const campoTema = document.getElementById('propuesta-tema');
    const campoDescripcion = document.getElementById('sugerencia-tema');

    if (!formulario || !lista || !estado || !mensaje ||
        !campoTema || !campoDescripcion) return;

    const textos = {
        es: {
            cargando: 'Cargando propuestas...',
            vacio: 'Todavía no hay propuestas.',
            error: 'No se pudieron cargar las propuestas.',
            guardada: 'Propuesta enviada correctamente.',
            editada: 'Propuesta actualizada correctamente.',
            eliminada: 'Propuesta eliminada.',
            invalida: 'Escribe un tema (mínimo 3 caracteres) y una descripción (mínimo 10).',
            enviando: 'Guardando propuesta...',
            errorEnvio: 'No se pudo guardar la propuesta.',
            errorBorrado: 'No se pudo eliminar la propuesta.',
            tema: 'Tema',
            descripcion: 'Tu propuesta',
            enviar: 'Enviar propuesta',
            guardar: 'Guardar cambios',
            cancelar: 'Cancelar edición',
            editar: 'Editar',
            eliminar: 'Eliminar',
            confirmar: '¿Eliminar esta propuesta?',
            pregunta: '¿Hay algún tema del que te gustaría que habláramos?',
            encabezado: '¿Sobre qué te gustaría leer?',
            tituloLista: 'Propuestas de la comunidad',
            ver: 'Ver propuestas',
            ocultar: 'Ocultar propuestas',
            propuestas: 'propuestas',
            propuesta: 'propuesta',
            placeholderTema: 'Ej. El costo de la vivienda',
            placeholderDescripcion: 'Escribe tu idea...'
        },
        en: {
            cargando: 'Loading suggestions...',
            vacio: 'There are no suggestions yet.',
            error: 'Could not load suggestions.',
            guardada: 'Suggestion submitted successfully.',
            editada: 'Suggestion updated successfully.',
            eliminada: 'Suggestion deleted.',
            invalida: 'Enter a topic (at least 3 characters) and a description (at least 10).',
            enviando: 'Saving suggestion...',
            errorEnvio: 'Could not save the suggestion.',
            errorBorrado: 'Could not delete the suggestion.',
            tema: 'Topic',
            descripcion: 'Your suggestion',
            enviar: 'Submit suggestion',
            guardar: 'Save changes',
            cancelar: 'Cancel editing',
            editar: 'Edit',
            eliminar: 'Delete',
            confirmar: 'Delete this suggestion?',
            pregunta: 'Is there a topic you would like us to discuss?',
            encabezado: 'What would you like to read about?',
            tituloLista: 'Community suggestions',
            ver: 'View suggestions',
            ocultar: 'Hide suggestions',
            propuestas: 'suggestions',
            propuesta: 'suggestion',
            placeholderTema: 'E.g. The cost of housing',
            placeholderDescripcion: 'Write your idea...'
        }
    };

    let propuestas = [];
    let estadoActual = 'cargando';
    let mensajeActual = '';
    let editandoId = null;
    let adminAutenticado = false;
    let csrfToken = '';

    const seccion = formulario.closest('.sugerencias');
    const encabezado = seccion?.querySelector('h2');
    const pregunta = seccion?.querySelector('h2 + p');
    const tituloLista = document.getElementById('titulo-propuestas');

    const labelTema = formulario.querySelector(
        'label[for="propuesta-tema"]'
    );

    const labelDescripcion = formulario.querySelector(
        'label[for="sugerencia-tema"]'
    );

    const botonEnviar = formulario.querySelector(
        'button[type="submit"]'
    );

    // Botón para cancelar una edición.
    const botonCancelar = document.createElement('button');
    botonCancelar.type = 'button';
    botonCancelar.className = 'boton';
    botonCancelar.hidden = true;
    formulario.insertBefore(botonCancelar, mensaje);

    // Panel desplegable de propuestas.
    const panel = document.createElement('details');
    panel.className = 'nodo-panel-propuestas';

    const resumen = document.createElement('summary');
    resumen.className = 'nodo-panel-resumen';

    const textoResumen = document.createElement('span');
    const contador = document.createElement('span');

    contador.className = 'nodo-panel-contador';
    resumen.append(textoResumen, contador);

    const contenidoPanel = document.createElement('div');
    contenidoPanel.className = 'nodo-panel-contenido';

    panel.append(resumen, contenidoPanel);
    lista.parentNode.insertBefore(panel, estado);
    contenidoPanel.append(estado, lista);

    // Estilos propios del panel.
    // No necesitamos modificar styles.css.
    const estilos = document.createElement('style');
    estilos.textContent = `
        .nodo-panel-propuestas {
            margin-top: 1.2rem;
            border: 1px solid var(--color-borde, #677582);
            border-radius: 10px;
            overflow: hidden;
        }

        .nodo-panel-resumen {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            padding: 16px;
            cursor: pointer;
            font-weight: 600;
            list-style: none;
        }

        .nodo-panel-resumen::-webkit-details-marker {
            display: none;
        }

        .nodo-panel-resumen:hover {
            background: rgba(136, 192, 208, 0.08);
        }

        .nodo-panel-resumen:focus-visible {
            outline: 2px solid #88c0d0;
            outline-offset: -3px;
        }

        .nodo-panel-contador {
            padding: 4px 10px;
            border: 1px solid rgba(136, 192, 208, 0.4);
            border-radius: 20px;
            font-size: 0.8rem;
            font-weight: normal;
        }

        .nodo-panel-contenido {
            padding: 0 14px 14px;
        }

        .nodo-panel-propuestas #lista-propuestas {
            display: block;
            max-height: 350px;
            overflow-y: auto;
            padding-right: 5px;
        }

        .nodo-propuesta-fila {
            padding: 14px 2px;
            border-bottom: 1px solid rgba(136, 192, 208, 0.2);
        }

        .nodo-propuesta-fila:last-child {
            border-bottom: none;
        }

        .nodo-propuesta-superior {
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 10px;
        }

        .nodo-propuesta-titulo {
            margin: 0;
            font-size: 1rem;
            font-weight: 600;
        }

        .nodo-propuesta-descripcion {
            margin: 8px 0;
            font-size: 0.9rem;
            line-height: 1.5;
        }

        .nodo-propuesta-fecha {
            font-size: 0.75rem;
            opacity: 0.65;
        }

        .nodo-propuesta-acciones {
            display: flex;
            gap: 8px;
        }

        .nodo-propuesta-acciones button {
            padding: 6px 10px;
            font-size: 0.8rem;
            border-radius: 6px;
        }

        .nodo-propuesta-acciones button:hover {
            opacity: 0.8;
        }
    `;
    document.head.append(estilos);

    function idiomaActual() {
        try {
            return localStorage.getItem('nodo_idioma') === 'en'
                ? 'en'
                : 'es';
        } catch (error) {
            return 'es';
        }
    }

    function mostrarLista() {
        const t = textos[idiomaActual()];

        lista.replaceChildren();

        propuestas.forEach(function (propuesta) {
            const fila = document.createElement('article');
            fila.className = 'nodo-propuesta-fila';

            const superior = document.createElement('div');
            superior.className = 'nodo-propuesta-superior';

            const titulo = document.createElement('h3');
            titulo.className = 'nodo-propuesta-titulo';
            titulo.textContent = propuesta.tema;

            const acciones = document.createElement('div');
            acciones.className = 'nodo-propuesta-acciones';

            if (adminAutenticado) {
            const botonEditar = document.createElement('button');
            botonEditar.type = 'button';
            botonEditar.className = 'boton';
            botonEditar.dataset.accion = 'editar';
            botonEditar.dataset.id = propuesta.id;
            botonEditar.textContent = t.editar;

            const botonEliminar = document.createElement('button');
            botonEliminar.type = 'button';
            botonEliminar.className = 'boton';
            botonEliminar.dataset.accion = 'eliminar';
            botonEliminar.dataset.id = propuesta.id;
            botonEliminar.textContent = t.eliminar;

            acciones.append(botonEditar, botonEliminar);
            superior.append(titulo, acciones);
            } else {
                superior.append(titulo);
            }

            const descripcion = document.createElement('p');
            descripcion.className = 'nodo-propuesta-descripcion';
            descripcion.textContent = propuesta.descripcion;

            const fecha = document.createElement('small');
            fecha.className = 'nodo-propuesta-fecha';
            fecha.textContent = propuesta.fecha;

            fila.append(superior, descripcion, fecha);
            lista.append(fila);
        });

        estado.textContent = estadoActual === 'lista'
            ? (propuestas.length ? '' : t.vacio)
            : t[estadoActual];

        mensaje.textContent = mensajeActual
            ? t[mensajeActual]
            : '';

        // Encabezado del panel.
        if (tituloLista) {
            tituloLista.textContent = t.tituloLista;
        }

        textoResumen.textContent = panel.open
            ? t.ocultar
            : t.ver;

        contador.textContent = propuestas.length + ' ' +
            (propuestas.length === 1 ? t.propuesta : t.propuestas);

        if (encabezado) encabezado.textContent = t.encabezado;
        if (pregunta) pregunta.textContent = t.pregunta;
        if (labelTema) labelTema.textContent = t.tema;

        if (labelDescripcion) {
            labelDescripcion.textContent = t.descripcion;
        }

        botonEnviar.textContent = editandoId === null
            ? t.enviar
            : t.guardar;

        botonCancelar.textContent = t.cancelar;
        botonCancelar.hidden = editandoId === null;

        campoTema.placeholder = t.placeholderTema;
        campoDescripcion.placeholder = t.placeholderDescripcion;
    }

    panel.addEventListener('toggle', function () {
        const t = textos[idiomaActual()];
        textoResumen.textContent = panel.open
            ? t.ocultar
            : t.ver;
    });

    async function cargar() {
        estadoActual = 'cargando';
        mostrarLista();

        try {
            try {
                const sesion = await fetch(new URL('../../api/auth.php', import.meta.url));
                const datosSesion = await sesion.json();
                adminAutenticado = Boolean(datosSesion.autenticado);
                csrfToken = datosSesion.csrfToken || '';
            } catch (errorSesion) {
                adminAutenticado = false;
                csrfToken = '';
            }

            const respuesta = await fetch(API);

            if (!respuesta.ok) {
                throw new Error('HTTP ' + respuesta.status);
            }

            const datos = await respuesta.json();

            if (!Array.isArray(datos)) {
                throw new Error('Respuesta inválida');
            }

            propuestas = datos;
            estadoActual = 'lista';

        } catch (error) {
            console.error(error);
            estadoActual = 'error';
        }

        mostrarLista();
    }

    function cancelarEdicion() {
        editandoId = null;
        formulario.reset();
        mensajeActual = '';
        mostrarLista();
    }

    botonCancelar.addEventListener('click', cancelarEdicion);

    formulario.addEventListener('submit', async function (evento) {
        evento.preventDefault();

        const tema = campoTema.value.trim();
        const descripcion = campoDescripcion.value.trim();

        if (tema.length < 3 || descripcion.length < 10) {
            mensajeActual = 'invalida';
            mostrarLista();
            return;
        }

        mensajeActual = 'enviando';
        mostrarLista();
        botonEnviar.disabled = true;

        const estabaEditando = editandoId !== null;

        try {
            const url = estabaEditando
                ? `${API.href}?id=${editandoId}`
                : API.href;

            const respuesta = await fetch(url, {
                method: estabaEditando ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {})
                },
                body: JSON.stringify({ tema, descripcion })
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(datos.error || 'HTTP ' + respuesta.status);
            }

            editandoId = null;
            formulario.reset();

            await cargar();

            mensajeActual = estabaEditando
                ? 'editada'
                : 'guardada';

        } catch (error) {
            console.error(error);
            mensajeActual = 'errorEnvio';

        } finally {
            botonEnviar.disabled = false;
            mostrarLista();
        }
    });

    lista.addEventListener('click', async function (evento) {
        const boton = evento.target.closest('button[data-accion]');
        if (!boton) return;

        const id = Number(boton.dataset.id);

        const propuesta = propuestas.find(function (p) {
            return Number(p.id) === id;
        });

        if (!propuesta) return;

        if (boton.dataset.accion === 'editar') {
            editandoId = id;
            campoTema.value = propuesta.tema;
            campoDescripcion.value = propuesta.descripcion;
            mensajeActual = '';
            mostrarLista();
            campoTema.focus();
            formulario.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });
            return;
        }

        if (boton.dataset.accion === 'eliminar') {
            if (!confirm(textos[idiomaActual()].confirmar)) return;

            boton.disabled = true;

            try {
                const respuesta = await fetch(
                    `${API.href}?id=${id}`,
                    { method: 'DELETE', headers: csrfToken ? { 'X-CSRF-Token': csrfToken } : {} }
                );

                if (!respuesta.ok) {
                    throw new Error('HTTP ' + respuesta.status);
                }

                if (editandoId === id) cancelarEdicion();

                await cargar();
                mensajeActual = 'eliminada';

            } catch (error) {
                console.error(error);
                mensajeActual = 'errorBorrado';
            }

            mostrarLista();
        }
    });

    document.addEventListener('click', function (evento) {
        if (evento.target.closest('#boton-idioma')) {
            queueMicrotask(mostrarLista);
        }
    });

    cargar();
}