<?php
require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';
require __DIR__ . '/controllers/ArticuloController.php';

$metodo = $_SERVER['REQUEST_METHOD'];
$id = null;
if (isset($_GET['id'])) {
    $id = filter_var($_GET['id'], FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($id === false) responder(['error' => 'ID inválido.'], 422);
}
if (!in_array($metodo, ['GET', 'POST', 'PUT', 'DELETE'], true)) {
    responder(['error' => 'Método no permitido.'], 405);
}
if ($metodo !== 'GET') requireAdmin();

try {
    $controlador = new ArticuloController(conectar());
    switch ($metodo) {
        case 'GET':
            if ($id !== null) $controlador->ver((int)$id);
            $controlador->listar();
            break;
        case 'POST':
            $controlador->crear(leerJson());
            break;
        case 'PUT':
            if ($id === null) responder(['error' => 'Falta el ID del artículo.'], 400);
            $controlador->actualizar((int)$id, leerJson());
            break;
        case 'DELETE':
            if ($id === null) responder(['error' => 'Falta el ID del artículo.'], 400);
            $controlador->eliminar((int)$id);
            break;
    }
} catch (PDOException $error) {
    error_log($error->getMessage());
    responder(['error' => 'Error interno al consultar los artículos.'], 500);
}
