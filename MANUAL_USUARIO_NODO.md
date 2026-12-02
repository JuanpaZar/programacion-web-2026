# Manual de usuario — NODO

## 1. Sitio público

1. Entra a la página principal de NODO.
2. Desde el menú puedes acceder a Inicio, Artículos, Temas, Sobre mí y otras secciones.
3. En **Artículos** puedes consultar las publicaciones y utilizar el buscador para encontrar alguna en particular.
4. Dentro de cada artículo puedes leer el contenido y utilizar las opciones de interacción disponibles.
5. Puedes guardar publicaciones en **Favoritos** y consultarlas después desde tu perfil.
6. En la sección de propuestas puedes enviar ideas para futuros artículos.
7. Puedes cambiar el idioma del sitio y activar el modo claro u oscuro.
8. Si quieres participar con una cuenta, puedes registrarte e iniciar sesión.

## 2. Registro e inicio de sesión

1. Entra a la sección de Registro.
2. Completa los datos solicitados para crear una cuenta.
3. Cuando tengas una cuenta, entra a **Iniciar sesión**.
4. Escribe tu nombre de usuario y contraseña.
5. Desde tu perfil puedes consultar las opciones disponibles para tu cuenta.

## 3. Panel de administración

Para entrar al panel necesitas una cuenta con permisos de administrador.

1. Abre `pages/login.html` e inicia sesión con tus datos de administrador.
2. Accede al panel de administración.
3. En la pestaña **Artículos** puedes agregar nuevas publicaciones.
4. Completa los campos solicitados: categoría, título, autor, imagen, texto alternativo, ruta del artículo y descripción. Los campos en inglés son opcionales.
5. Pulsa **Guardar artículo** para registrar la publicación.
6. En la lista de artículos registrados puedes editar o eliminar publicaciones.
7. Al editar, puedes modificar los datos y guardar los cambios. También puedes cancelar la edición.
8. En **Reacciones** puedes consultar las reacciones de los artículos.
9. En **Usuarios** puedes consultar las cuentas registradas.
10. En **Propuestas** puedes revisar las ideas enviadas por los usuarios.
11. Cuando termines, pulsa **Cerrar sesión**.

## 4. Consideraciones

- El sitio completo necesita ejecutarse en un servidor compatible con PHP y MySQL.
- Las imágenes y páginas de los artículos deben tener rutas correctas.
- Algunas funciones, como el registro, inicio de sesión y administración, necesitan conexión con la base de datos.
- Solo un administrador autenticado puede crear, editar o eliminar artículos.
- Se necesita PHP con PDO MySQL para que funcionen las operaciones con la base de datos.