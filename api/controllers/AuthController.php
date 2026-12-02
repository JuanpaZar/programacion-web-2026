<?php
require_once __DIR__ . '/../models/Usuario.php';

class AuthController {
    private Usuario $modelo;

    public function __construct(PDO $pdo) {
        $this->modelo = new Usuario($pdo);
    }

    public function estado(): void {
        iniciarSesion();
        $autenticado = !empty($_SESSION['user_id']);

        responder([
            'autenticado' => $autenticado,
            'usuario' => $autenticado ? ($_SESSION['username'] ?? null) : null,
            'rol' => $autenticado ? ($_SESSION['user_role'] ?? 'usuario') : null,
            'csrfToken' => $autenticado ? csrfToken() : null
        ]);
    }

    public function login(array $datos): void {
        iniciarSesion();
        $usuario = trim((string) ($datos['usuario'] ?? ''));
        $contrasena = (string) ($datos['contrasena'] ?? '');

        if ($usuario === '' || $contrasena === '') {
            responder(['error' => 'Escribe tu usuario y contraseña.'], 422);
        }

        $registro = $this->modelo->buscarPorNombre($usuario);

        if (!$registro || !password_verify($contrasena, $registro['password_hash'])) {
            responder(['error' => 'Usuario o contraseña incorrectos.'], 401);
        }

        $this->crearSesion($registro);

        responder([
            'mensaje' => 'Sesión iniciada.',
            'usuario' => $_SESSION['username'],
            'rol' => $_SESSION['user_role'],
            'csrfToken' => $_SESSION['csrf_token']
        ]);
    }

    public function registrar(array $datos): void {
        iniciarSesion();

        $usuario = trim((string) ($datos['nombre'] ?? ''));
        $correo = strtolower(trim((string) ($datos['correo'] ?? '')));
        $contrasena = (string) ($datos['contrasena'] ?? '');

        if (!preg_match('/^[a-zA-Z0-9_]{3,20}$/', $usuario)) {
            responder(['error' => 'El nombre de usuario debe tener entre 3 y 20 caracteres: letras, números o guion bajo.'], 422);
        }

        if (!filter_var($correo, FILTER_VALIDATE_EMAIL) || strlen($correo) > 254) {
            responder(['error' => 'Escribe un correo electrónico válido.'], 422);
        }

        if (strlen($contrasena) < 6 || strlen($contrasena) > 72) {
            responder(['error' => 'La contraseña debe tener entre 6 y 72 caracteres.'], 422);
        }

        if ($this->modelo->existeUsuarioOCorreo($usuario, $correo)) {
            responder(['error' => 'Ese nombre de usuario o correo ya está registrado.'], 409);
        }

        $temasPermitidos = [
            'sin-preferencias',
            'sociedad',
            'tecnologia',
            'cultura',
            'condiciones-materiales'
        ];
        $tema = (string) ($datos['tema'] ?? 'sin-preferencias');
        if (!in_array($tema, $temasPermitidos, true)) {
            $tema = 'sin-preferencias';
        }

        $tipoContenido = (string) ($datos['tipo_contenido'] ?? 'corto');
        if (!in_array($tipoContenido, ['corto', 'largo'], true)) {
            $tipoContenido = 'corto';
        }

        $temasInteres = trim((string) ($datos['temas'] ?? ''));
        if (strlen($temasInteres) > 1000) {
            responder(['error' => 'El campo de temas no puede superar los 1000 caracteres.'], 422);
        }

        $nuevoId = $this->modelo->crear([
            'usuario' => $usuario,
            'correo' => $correo,
            'password_hash' => password_hash($contrasena, PASSWORD_DEFAULT),
            'tema' => $tema,
            'tipo_contenido' => $tipoContenido,
            'temas_interes' => $temasInteres !== '' ? $temasInteres : null,
            'notificaciones' => !empty($datos['notificaciones']) ? 1 : 0
        ]);

        $registro = [
            'id' => $nuevoId,
            'usuario' => $usuario,
            'rol' => 'usuario'
        ];
        $this->crearSesion($registro);

        responder([
            'mensaje' => 'Cuenta creada correctamente.',
            'usuario' => $_SESSION['username'],
            'rol' => $_SESSION['user_role'],
            'csrfToken' => $_SESSION['csrf_token']
        ], 201);
    }

    public function logout(array $datos): void {
        iniciarSesion();
        $token = (string) ($datos['csrfToken'] ?? '');

        if (empty($_SESSION['user_id']) || empty($_SESSION['csrf_token']) || !hash_equals($_SESSION['csrf_token'], $token)) {
            responder(['error' => 'No se pudo validar la sesión. Actualiza la página e inténtalo de nuevo.'], 403);
        }

        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(
                session_name(),
                '',
                time() - 42000,
                $params['path'],
                $params['domain'],
                $params['secure'],
                $params['httponly']
            );
        }
        session_destroy();
        responder(['mensaje' => 'Sesión cerrada.']);
    }

    private function crearSesion(array $registro): void {
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int) $registro['id'];
        $_SESSION['username'] = $registro['usuario'];
        $_SESSION['user_role'] = $registro['rol'];

        // Compatibilidad con la protección existente del CRUD.
        if ($registro['rol'] === 'admin') {
            $_SESSION['admin_id'] = (int) $registro['id'];
            $_SESSION['admin_usuario'] = $registro['usuario'];
        } else {
            unset($_SESSION['admin_id'], $_SESSION['admin_usuario']);
        }

        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
}
