<?php

class Usuario {
    private PDO $pdo;

    public function __construct(PDO $pdo) {
        $this->pdo = $pdo;
    }

    public function buscarPorNombre(string $usuario): ?array {
        $stmt = $this->pdo->prepare(
            'SELECT id, usuario, correo, password_hash, rol
             FROM usuarios
             WHERE usuario = :usuario
             LIMIT 1'
        );
        $stmt->execute(['usuario' => $usuario]);
        $fila = $stmt->fetch();
        return $fila ?: null;
    }

    public function existeUsuarioOCorreo(string $usuario, string $correo): bool {
        $stmt = $this->pdo->prepare(
            'SELECT id FROM usuarios
             WHERE usuario = :usuario OR correo = :correo
             LIMIT 1'
        );
        $stmt->execute([
            'usuario' => $usuario,
            'correo' => $correo
        ]);
        return (bool) $stmt->fetch();
    }

    public function crear(array $datos): int {
        $stmt = $this->pdo->prepare(
            'INSERT INTO usuarios
                (usuario, correo, password_hash, rol, tema_preferido,
                 tipo_contenido, temas_interes, notificaciones)
             VALUES
                (:usuario, :correo, :password_hash, \'usuario\', :tema,
                 :tipo_contenido, :temas_interes, :notificaciones)'
        );

        $stmt->execute([
            'usuario' => $datos['usuario'],
            'correo' => $datos['correo'],
            'password_hash' => $datos['password_hash'],
            'tema' => $datos['tema'],
            'tipo_contenido' => $datos['tipo_contenido'],
            'temas_interes' => $datos['temas_interes'],
            'notificaciones' => $datos['notificaciones']
        ]);

        return (int) $this->pdo->lastInsertId();
    }
}
