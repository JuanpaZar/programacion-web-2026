USE nodo;

INSERT INTO articulos (
    id, categoria, titulo, descripcion, autor, imagen, alt, enlace,
    titulo_en, categoria_en, descripcion_en, alt_en
) VALUES (
    14,
    'REFLEXIÓN',
    'Escenarios imaginarios: el hubiera',
    'A veces nos perdemos pensando en lo que pudo haber pasado y olvidamos vivir lo que sí pasó.',
    'Juan Pablo Zamora Romero',
    '../assets/img/hubiera.jpg',
    'Una habitación tranquila iluminada por la luz que entra por una ventana',
    '../articulos/escenarios-imaginarios-el-hubiera.html',
    'Imaginary Scenarios: What If?',
    'Reflection',
    'Sometimes we get lost thinking about what could have happened and forget to live what actually did.',
    'A quiet room lit by sunlight coming through a window'
)
ON DUPLICATE KEY UPDATE
    categoria = VALUES(categoria),
    titulo = VALUES(titulo),
    descripcion = VALUES(descripcion),
    autor = VALUES(autor),
    imagen = VALUES(imagen),
    alt = VALUES(alt),
    enlace = VALUES(enlace),
    titulo_en = VALUES(titulo_en),
    categoria_en = VALUES(categoria_en),
    descripcion_en = VALUES(descripcion_en),
    alt_en = VALUES(alt_en);

SELECT id, titulo, enlace FROM articulos WHERE id = 14;
