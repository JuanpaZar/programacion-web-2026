
<?php

require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';

iniciarSesion();

$usuarioId = $_SESSION['user_id'] ?? null;

if (!$usuarioId) {
    responder(['error' => 'Debes iniciar sesión para reaccionar.'], 401);
}

$metodo = $_SERVER['REQUEST_METHOD'];

if (!in_array($metodo, ['GET', 'POST', 'DELETE'], true)) {
    responder(['error' => 'Método no permitido.'], 405);
}

// Las modificaciones requieren token CSRF.
if ($metodo === 'POST' || $metodo === 'DELETE') {
    $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';

    if (
        !$token ||
        empty($_SESSION['csrf_token']) ||
        !hash_equals($_SESSION['csrf_token'], $token)
    ) {
        responder(['error' => 'Token de seguridad inválido.'], 403);
    }
}

try {
    $pdo = conectar();

    if ($metodo === 'GET') {
        $articuloId = filter_var(
            $_GET['articulo_id'] ?? null,
            FILTER_VALIDATE_INT,
            ['options' => ['min_range' => 1]]
        );

        if (!$articuloId) {
            responder(['error' => 'ID de artículo inválido.'], 422);
        }

        $stmt = $pdo->prepare(
            'SELECT reaccion
             FROM reacciones
             WHERE usuario_id = :usuario
             AND articulo_id = :articulo'
        );

        $stmt->execute([
            'usuario' => $usuarioId,
            'articulo' => $articuloId
        ]);

        $registro = $stmt->fetch();

        responder([
            'reaccion' => $registro['reaccion'] ?? null
        ]);
    }

    $datos = leerJson();

    $articuloId = filter_var(
        $datos['articulo_id'] ?? null,
        FILTER_VALIDATE_INT,
        ['options' => ['min_range' => 1]]
    );

    if (!$articuloId) {
        responder(['error' => 'ID de artículo inválido.'], 422);
    }

    if ($metodo === 'POST') {
        $reaccion = $datos['reaccion'] ?? '';

        $permitidas = ['encanta', 'gusta', 'no-gusta'];

        if (!in_array($reaccion, $permitidas, true)) {
            responder(['error' => 'Tipo de reacción inválido.'], 422);
        }

        $stmt = $pdo->prepare(
            'INSERT INTO reacciones
                (usuario_id, articulo_id, reaccion)
             VALUES
                (:usuario, :articulo, :reaccion)
             ON DUPLICATE KEY UPDATE
                reaccion = VALUES(reaccion)'
        );

        $stmt->execute([
            'usuario' => $usuarioId,
            'articulo' => $articuloId,
            'reaccion' => $reaccion
        ]);

        responder([
            'mensaje' => 'Reacción guardada.',
            'reaccion' => $reaccion
        ]);
    }

    if ($metodo === 'DELETE') {
        $stmt = $pdo->prepare(
            'DELETE FROM reacciones
             WHERE usuario_id = :usuario
             AND articulo_id = :articulo'
        );

        $stmt->execute([
            'usuario' => $usuarioId,
            'articulo' => $articuloId
        ]);

        responder([
            'mensaje' => 'Reacción eliminada.',
            'reaccion' => null
        ]);
    }

} catch (PDOException $error) {
    error_log($error->getMessage());

    responder([
        'error' => 'No se pudo guardar o consultar la reacción.'
    ], 500);
}
