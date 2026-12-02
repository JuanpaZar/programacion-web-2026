<?php
require_once __DIR__ . '/../models/Articulo.php';

class ArticuloController {
    private Articulo $modelo;

    public function __construct(PDO $pdo) {
        $this->modelo = new Articulo($pdo);
    }

    private function validar(array $entrada): array {
        $campos = ['categoria', 'titulo', 'descripcion', 'autor', 'imagen', 'alt', 'enlace'];
        $datos = [];
        foreach ($campos as $campo) {
            $datos[$campo] = trim((string)($entrada[$campo] ?? ''));
        }
        $opcionales = ['titulo_en', 'categoria_en', 'descripcion_en', 'alt_en'];
        foreach ($opcionales as $campo) {
            $valor = trim((string)($entrada[$campo] ?? ''));
            $datos[$campo] = $valor === '' ? null : $valor;
        }

        $limites = [
            'categoria' => 80, 'titulo' => 200, 'descripcion' => 500,
            'autor' => 120, 'imagen' => 255, 'alt' => 255, 'enlace' => 255
        ];
        foreach ($limites as $campo => $maximo) {
            $longitud = preg_match_all('/./us', $datos[$campo], $coincidencias);
            if ($longitud === false) $longitud = strlen($datos[$campo]);
            if ($longitud < 2 || $longitud > $maximo) {
                responder(['error' => "El campo {$campo} debe tener entre 2 y {$maximo} caracteres."], 422);
            }
        }
        return $datos;
    }

    public function listar(): void {
        responder($this->modelo->todos());
    }

    public function ver(int $id): void {
        $articulo = $this->modelo->buscar($id);
        if (!$articulo) responder(['error' => 'Artículo no encontrado.'], 404);
        responder($articulo);
    }

    public function crear(array $entrada): void {
        $datos = $this->validar($entrada);
        $id = $this->modelo->crear($datos);
        responder($this->modelo->buscar($id), 201);
    }

    public function actualizar(int $id, array $entrada): void {
        if (!$this->modelo->buscar($id)) responder(['error' => 'Artículo no encontrado.'], 404);
        $datos = $this->validar($entrada);
        $this->modelo->actualizar($id, $datos);
        responder($this->modelo->buscar($id));
    }

    public function eliminar(int $id): void {
        if (!$this->modelo->eliminar($id)) responder(['error' => 'Artículo no encontrado.'], 404);
        responder(['mensaje' => 'Artículo eliminado correctamente.']);
    }
}
