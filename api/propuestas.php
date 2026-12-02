<?php

require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';

function validarPropuesta(array $datos): array {
    $tema = trim($datos['tema'] ?? '');
    $descripcion = trim($datos['descripcion'] ?? '');

    if (strlen($tema) < 3 || strlen($tema) > 80) {
        responder([
            'error' => 'El tema debe tener entre 3 y 80 caracteres.'
        ], 422);
    }

    if (strlen($descripcion) < 10 || strlen($descripcion) > 500) {
        responder([
            'error' => 'La descripción debe tener entre 10 y 500 caracteres.'
        ], 422);
    }

    return [$tema, $descripcion];
}

$metodo = $_SERVER['REQUEST_METHOD'];

if (!in_array($metodo, ['GET', 'POST', 'PUT', 'DELETE'], true)) {
    responder(['error' => 'Método no permitido.'], 405);
}

if (in_array($metodo, ['PUT', 'DELETE'], true)) {
    requireAdmin();
}

$id = null;

if (isset($_GET['id'])) {
    $id = filter_var(
        $_GET['id'],
        FILTER_VALIDATE_INT,
        ['options' => ['min_range' => 1]]
    );

    if ($id === false) {
        responder(['error' => 'ID inválido.'], 422);
    }
}

try {
    $pdo = conectar();

    switch ($metodo) {

        case 'GET':
            if ($id !== null) {
                $stmt = $pdo->prepare(
                    'SELECT id, tema, descripcion, fecha
                     FROM propuestas
                     WHERE id = :id'
                );

                $stmt->execute(['id' => $id]);
                $propuesta = $stmt->fetch();

                if (!$propuesta) {
                    responder(['error' => 'Propuesta no encontrada.'], 404);
                }

                responder($propuesta);
            }

            $stmt = $pdo->prepare(
                'SELECT id, tema, descripcion, fecha
                 FROM propuestas
                 ORDER BY id'
            );

            $stmt->execute();
            responder($stmt->fetchAll());

        case 'POST':
            [$tema, $descripcion] = validarPropuesta(leerJson());

            $stmt = $pdo->prepare(
                'INSERT INTO propuestas (tema, descripcion, fecha)
                 VALUES (:tema, :descripcion, CURDATE())'
            );

            $stmt->execute([
                'tema' => $tema,
                'descripcion' => $descripcion
            ]);

            $nuevoId = (int) $pdo->lastInsertId();

            $stmt = $pdo->prepare(
                'SELECT id, tema, descripcion, fecha
                 FROM propuestas
                 WHERE id = :id'
            );

            $stmt->execute(['id' => $nuevoId]);

            responder($stmt->fetch(), 201);

        case 'PUT':
            if ($id === null) {
                responder(['error' => 'Falta el ID.'], 400);
            }

            [$tema, $descripcion] = validarPropuesta(leerJson());

            $existe = $pdo->prepare(
                'SELECT id FROM propuestas WHERE id = :id'
            );

            $existe->execute(['id' => $id]);

            if (!$existe->fetch()) {
                responder(['error' => 'Propuesta no encontrada.'], 404);
            }

            $stmt = $pdo->prepare(
                'UPDATE propuestas
                 SET tema = :tema, descripcion = :descripcion
                 WHERE id = :id'
            );

            $stmt->execute([
                'tema' => $tema,
                'descripcion' => $descripcion,
                'id' => $id
            ]);

            $stmt = $pdo->prepare(
                'SELECT id, tema, descripcion, fecha
                 FROM propuestas
                 WHERE id = :id'
            );

            $stmt->execute(['id' => $id]);

            responder($stmt->fetch());

        case 'DELETE':
            if ($id === null) {
                responder(['error' => 'Falta el ID.'], 400);
            }

            $stmt = $pdo->prepare(
                'DELETE FROM propuestas WHERE id = :id'
            );

            $stmt->execute(['id' => $id]);

            if ($stmt->rowCount() === 0) {
                responder(['error' => 'Propuesta no encontrada.'], 404);
            }

            http_response_code(204);
            exit;
    }

} catch (PDOException $error) {
    error_log($error->getMessage());

    responder([
        'error' => 'Error interno del servidor.'
    ], 500);
}
