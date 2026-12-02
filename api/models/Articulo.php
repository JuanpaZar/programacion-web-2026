<?php

class Articulo {
    private PDO $pdo;

    public function __construct(PDO $pdo) {
        $this->pdo = $pdo;
    }

    public function todos(): array {
        $stmt = $this->pdo->query(
            'SELECT id, categoria, titulo, descripcion, autor, imagen, alt, enlace,
                    titulo_en, categoria_en, descripcion_en, alt_en
             FROM articulos ORDER BY id DESC'
        );
        return $stmt->fetchAll();
    }

    public function buscar(int $id): ?array {
        $stmt = $this->pdo->prepare(
            'SELECT id, categoria, titulo, descripcion, autor, imagen, alt, enlace,
                    titulo_en, categoria_en, descripcion_en, alt_en
             FROM articulos WHERE id = :id'
        );
        $stmt->execute(['id' => $id]);
        $fila = $stmt->fetch();
        return $fila ?: null;
    }

    public function crear(array $datos): int {
        $stmt = $this->pdo->prepare(
            'INSERT INTO articulos
             (categoria, titulo, descripcion, autor, imagen, alt, enlace,
              titulo_en, categoria_en, descripcion_en, alt_en)
             VALUES (:categoria, :titulo, :descripcion, :autor, :imagen, :alt, :enlace,
                     :titulo_en, :categoria_en, :descripcion_en, :alt_en)'
        );
        $stmt->execute($datos);
        return (int) $this->pdo->lastInsertId();
    }

    public function actualizar(int $id, array $datos): bool {
        $stmt = $this->pdo->prepare(
            'UPDATE articulos SET categoria=:categoria, titulo=:titulo,
             descripcion=:descripcion, autor=:autor, imagen=:imagen, alt=:alt,
             enlace=:enlace, titulo_en=:titulo_en, categoria_en=:categoria_en,
             descripcion_en=:descripcion_en, alt_en=:alt_en WHERE id=:id'
        );
        $datos['id'] = $id;
        $stmt->execute($datos);
        return $stmt->rowCount() > 0 || $this->buscar($id) !== null;
    }

    public function eliminar(int $id): bool {
        $stmt = $this->pdo->prepare('DELETE FROM articulos WHERE id = :id');
        $stmt->execute(['id' => $id]);
        return $stmt->rowCount() > 0;
    }
}
