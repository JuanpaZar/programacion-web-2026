-- Ejecutar UNA SOLA VEZ en DBeaver sobre la base de datos nodo.
-- Esta migración conserva el administrador que ya creaste y los datos existentes.
USE nodo;

ALTER TABLE usuarios
    MODIFY COLUMN rol ENUM('admin', 'usuario') NOT NULL DEFAULT 'usuario',
    ADD COLUMN correo VARCHAR(254) NULL AFTER usuario,
    ADD COLUMN tema_preferido VARCHAR(50) NOT NULL DEFAULT 'sin-preferencias' AFTER rol,
    ADD COLUMN tipo_contenido ENUM('corto', 'largo') NOT NULL DEFAULT 'corto' AFTER tema_preferido,
    ADD COLUMN temas_interes VARCHAR(1000) NULL AFTER tipo_contenido,
    ADD COLUMN notificaciones TINYINT(1) NOT NULL DEFAULT 0 AFTER temas_interes,
    ADD UNIQUE KEY uq_usuarios_correo (correo);

-- El correo queda NULL para el administrador antiguo; los nuevos registros sí lo requieren.
SELECT id, usuario, correo, rol, creado_en FROM usuarios;
