<?php
require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';
require __DIR__ . '/controllers/AuthController.php';

$metodo = $_SERVER['REQUEST_METHOD'];

try {
    $controlador = new AuthController(conectar());

    if ($metodo === 'GET') {
        $controlador->estado();
    }

    if ($metodo === 'POST') {
        $datos = leerJson();
        $accion = $datos['accion'] ?? 'login';

        if ($accion === 'logout') {
            $controlador->logout($datos);
        }

        if ($accion === 'register') {
            $controlador->registrar($datos);
        }

        if ($accion === 'login') {
            $controlador->login($datos);
        }

        responder(['error' => 'Acción no válida.'], 400);
    }

    responder(['error' => 'Método no permitido.'], 405);
} catch (PDOException $error) {
    error_log($error->getMessage());
    if ($error->getCode() === '23000') {
        responder(['error' => 'Ese nombre de usuario o correo ya está registrado.'], 409);
    }
    responder(['error' => 'No fue posible completar la operación con la base de datos.'], 500);
} catch (Throwable $error) {
    error_log($error->getMessage());
    responder(['error' => 'Ocurrió un error interno.'], 500);
}
