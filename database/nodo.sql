CREATE DATABASE IF NOT EXISTS nodo
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE nodo;


CREATE TABLE IF NOT EXISTS propuestas (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tema VARCHAR(80) NOT NULL,
    descripcion VARCHAR(500) NOT NULL,
    fecha DATE NOT NULL DEFAULT (CURRENT_DATE)
);


INSERT INTO propuestas (tema, descripcion, fecha) VALUES
('El costo de la vivienda', 'Cómo afecta el precio de las rentas a los jóvenes que quieren independizarse.', '2026-11-24'),
('El tiempo libre', 'Por qué cada vez parece más difícil encontrar tiempo fuera del trabajo y el estudio.', '2026-11-24'),
('La presión de ser productivos', 'La sensación de que descansar es perder el tiempo y siempre deberíamos estar haciendo algo.', '2026-11-24');


SELECT * FROM propuestas;
