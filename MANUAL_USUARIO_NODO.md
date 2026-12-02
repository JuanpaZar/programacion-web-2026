# Manual de usuario — NODO

## Sitio público

1. Entra a la página principal de NODO.
2. Usa el menú para visitar Inicio, Artículos, Temas, Sobre mí y Registro.
3. En Artículos puedes consultar el catálogo y utilizar el buscador.
4. En el apartado de propuestas puedes enviar un tema y una descripción para sugerir futuras publicaciones.
5. Puedes guardar artículos en Favoritos y utilizar las opciones de interacción disponibles.

## Panel de administración

1. Abre `pages/admin.html` desde el sitio instalado en un servidor con PHP y MySQL.
2. Introduce el usuario y la contraseña de administrador.
3. Para crear un artículo, completa categoría, título, autor, imagen, texto alternativo, ruta del artículo y descripción. Los campos en inglés son opcionales.
4. Pulsa **Guardar artículo**. El nuevo registro se almacena en MySQL.
5. En **Artículos registrados**, pulsa **Editar** para cargar un registro en el formulario y guardar los cambios.
6. Pulsa **Eliminar** para borrar un artículo después de confirmar la acción.
7. Usa **Cancelar** para abandonar una edición y **Cerrar sesión** para salir del panel.

## Consideraciones

- Las rutas de imagen y artículo deben corresponder a archivos existentes dentro del proyecto.
- La gestión administrativa requiere una sesión válida.
- El sitio público puede consultar los artículos y enviar propuestas; solo el administrador autenticado puede crear, modificar o eliminar artículos.
- Para ejecutar la versión completa se necesita un servidor PHP con PDO MySQL y una base de datos MySQL.
