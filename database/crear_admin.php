<?php
// Ejecutar desde la terminal: php database/crear_admin.php
if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("Este script solo se puede ejecutar desde la terminal.\n");
}
require __DIR__ . '/../api/db.php';

function pedir(string $mensaje): string {
    echo $mensaje;
    return trim((string)fgets(STDIN));
}

try {
    $pdo = conectar();
    $usuario = pedir('Nombre de usuario administrador: ');
    if (!preg_match('/^[a-zA-Z0-9_]{3,30}$/', $usuario)) {
        throw new RuntimeException('Usa entre 3 y 30 caracteres: letras, números o guion bajo.');
    }
    echo 'Contraseña (mínimo 10 caracteres): ';
    $contrasena = trim((string)fgets(STDIN));
    if (strlen($contrasena) < 10) {
        throw new RuntimeException('La contraseña debe tener al menos 10 caracteres.');
    }
    $hash = password_hash($contrasena, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare('INSERT INTO usuarios (usuario, password_hash, rol) VALUES (:usuario, :hash, \'admin\')');
    $stmt->execute(['usuario' => $usuario, 'hash' => $hash]);
    echo "Administrador creado correctamente. Guarda tus credenciales.\n";
} catch (Throwable $error) {
    fwrite(STDERR, 'No se pudo crear el administrador: ' . $error->getMessage() . "\n");
    exit(1);
}
