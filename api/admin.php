
<?php

require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    responder(['error' => 'Método no permitido.'], 405);
}


requireAdmin();

try {
    $pdo = conectar();

    // Usuarios registrados.
    $usuarios = $pdo->query(
        'SELECT id, usuario, correo, rol, creado_en
         FROM usuarios
         ORDER BY creado_en DESC'
    )->fetchAll();

    // Propuestas enviadas por los lectores.
    $propuestas = $pdo->query(
        'SELECT id, tema, descripcion, fecha
         FROM propuestas
         ORDER BY id DESC'
    )->fetchAll();

    // Reacciones agrupadas por artículo y tipo.
    $reacciones = $pdo->query(
        "SELECT
            a.id AS articulo_id,
            a.titulo,
            COUNT(r.id) AS total,
            COALESCE(SUM(r.reaccion = 'encanta'), 0) AS encanta,
            COALESCE(SUM(r.reaccion = 'gusta'), 0) AS gusta,
            COALESCE(SUM(r.reaccion = 'no-gusta'), 0) AS no_gusta
         FROM articulos a
         LEFT JOIN reacciones r ON r.articulo_id = a.id
         GROUP BY a.id, a.titulo
         ORDER BY total DESC, a.titulo ASC"
    )->fetchAll();

    responder([
        'usuarios' => $usuarios,
        'propuestas' => $propuestas,
        'reacciones' => $reacciones
    ]);

} catch (PDOException $error) {
    error_log($error->getMessage());

    responder([
        'error' => 'No se pudieron consultar los datos del panel.'
    ], 500);
}
