
CREATE DATABASE IF NOT EXISTS nodo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE nodo;

CREATE TABLE IF NOT EXISTS propuestas (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tema VARCHAR(80) NOT NULL,
    descripcion VARCHAR(500) NOT NULL,
    fecha DATE NOT NULL DEFAULT (CURRENT_DATE)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS articulos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    categoria VARCHAR(80) NOT NULL,
    titulo VARCHAR(200) NOT NULL,
    descripcion VARCHAR(500) NOT NULL,
    autor VARCHAR(120) NOT NULL,
    imagen VARCHAR(255) NOT NULL,
    alt VARCHAR(255) NOT NULL,
    enlace VARCHAR(255) NOT NULL,
    titulo_en VARCHAR(200) NULL,
    categoria_en VARCHAR(80) NULL,
    descripcion_en VARCHAR(500) NULL,
    alt_en VARCHAR(255) NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS usuarios (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    usuario VARCHAR(30) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    rol ENUM('admin') NOT NULL DEFAULT 'admin',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO articulos (id, categoria, titulo, descripcion, autor, imagen, alt, enlace, titulo_en, categoria_en, descripcion_en, alt_en) VALUES
(1, 'SOLEDAD', 'La pandemia de la soledad.', 'Conectados como nunca pero desde el mundo virtual.', 'Juan Pablo Zamora Romero', '../assets/img/soledad.jpg', 'Persona sola en un momento de reflexión', '../articulos/pandemia-soledad.html', 'The Loneliness Pandemic', 'Loneliness', 'More connected than ever, yet so much of it lives behind a screen.', 'A person alone in a quiet moment of reflection'),
(2, 'ALGORITMOS', 'No son tus ideas', 'Cuestiona el origen de tus ideas, de dónde vienen.', 'Juan Pablo Zamora Romero', '../assets/img/algoritmos.jpg', 'Marioneta controlada mediante hilos', '../articulos/no-son-tus-ideas.html', 'These Aren’t Your Ideas', 'Algorithms', 'Question where your ideas came from—and who placed them there.', 'A puppet suspended from strings'),
(3, 'REDES SOCIALES', 'Scroll infinito, vacío real', 'Reorganizan nuestro deseo.', 'Juan Pablo Zamora Romero', '../assets/img/redes-sociales.jpg', 'Persona absorta utilizando su teléfono', '../articulos/scroll-infinito.html', 'Endless Scrolling, Real Emptiness', 'Social Media', 'They are reshaping what we want.', 'Someone absorbed in their phone'),
(4, 'MATERIALISMO', 'Modelos políticos', 'Economía mundial.', 'Juan Pablo Zamora Romero', '../assets/img/materialismo.jpg', 'Escena relacionada con desigualdad y explotación social', '../articulos/modelos-politicos.html', 'Political Models', 'Material Conditions', 'The world economy.', 'An image evoking inequality and social exploitation'),
(5, 'ATENCIÓN', 'Ya no sabemos concentrarnos', 'Nos cuesta estar presentes incluso cuando queremos hacerlo.', 'Juan Pablo Zamora Romero', '../assets/img/concentracion.jpg', 'Persona intentando concentrarse mientras utiliza su teléfono', '../articulos/concentracion.html', 'We Can’t Focus Anymore', 'Attention', 'Even when we want to be present, staying there feels difficult.', 'Someone struggling to concentrate while using their phone'),
(6, 'ACTUALIDAD', 'El peso de estar informado', 'Cuando las noticias dejan de informar y empiezan a agotarnos.', 'Juan Pablo Zamora Romero', '../assets/img/noticias.jpg', 'Persona preocupada mientras lee noticias en su teléfono', '../articulos/peso-de-estar-informado.html', 'The Weight of Being Informed', 'Current Affairs', 'When the news stops informing us and starts wearing us down.', 'Someone reading troubling news on their phone'),
(7, 'SALUD MENTAL', '¿Cuánto cuesta estar bien?', 'Cuidar nuestra salud mental es importante, pero también hay que pagar las cuentas.', 'Juan Pablo Zamora Romero', '../assets/img/salud-mental.jpg', 'Persona agotada por sus responsabilidades diarias', '../articulos/cuanto-cuesta-estar-bien.html', 'What Does It Cost to Be Okay?', 'Mental Health', 'Taking care of our minds matters. So does paying the bills.', 'Someone exhausted by everyday responsibilities'),
(8, 'MEMORIA', 'Esclavos de la nostalgia', 'A veces extrañamos tanto el pasado que dejamos de vivir nuestro presente.', 'Juan Pablo Zamora Romero', '../assets/img/nostalgia.jpg', 'Imagen melancólica que evoca recuerdos del pasado', '../articulos/esclavos-de-la-nostalgia.html', 'Prisoners of Nostalgia', 'Memory', 'Sometimes we miss the past so much that we stop living in the present.', 'A wistful image that brings old memories to mind'),
(9, 'SOCIEDAD', 'Capital humano', 'Cuando las ganancias importan más que las personas, incluso una vida de esfuerzo puede parecer reemplazable.', 'Juan Pablo Zamora Romero', '../assets/img/capital-humano.jpg', 'Trabajador sentado solo después de una jornada laboral', '../articulos/capital-humano.html', 'Human Capital', 'Society', 'When profit matters more than people, even a lifetime of work can seem replaceable.', 'A worker sitting alone after a long day'),
(10, 'SOCIEDAD', '¿Vale la pena ser reemplazados por la IA?', 'La tecnología avanza, pero ¿estamos construyendo un futuro mejor para las personas o solamente uno más rentable?', 'Juan Pablo Zamora Romero', '../assets/img/reemplazados-ia.jpg', 'Imagen sobre el impacto de la inteligencia artificial en el trabajo humano', '../articulos/vale-la-pena-ser-reemplazados-por-la-ia.html', 'Is It Worth Being Replaced by AI?', 'Society', 'Technology moves forward. But are we building a better future for people—or simply a more profitable one?', 'An image about artificial intelligence and human work'),
(11, 'SOCIEDAD', 'Lookism: el peso de ser visto', 'Cuando la apariencia se convierte en una medida de nuestro valor, incluso mirarnos al espejo puede volverse una comparación.', 'Juan Pablo Zamora Romero', '../assets/img/lookism.jpg', 'Persona frente al espejo, reflexionando sobre su apariencia', '../articulos/lookism.html', 'Lookism: The Weight of Being Seen', 'Society', 'When appearance becomes a measure of our worth, even looking in the mirror can turn into a comparison.', 'A person looking in the mirror, reflecting on their appearance'),
(12, 'EMOCIONES', 'La belleza de la tristeza', 'No podemos forzar lo que sentimos. Quizás la paz llega cuando aceptamos que las emociones también son efímeras.', 'Juan Pablo Zamora Romero', '../assets/img/belleza-tristeza.jpg', 'Una escena tranquila que evoca emociones y recuerdos', '../articulos/la-belleza-de-la-tristeza.html', 'The Beauty of Sadness', 'Emotions', 'We cannot force what we feel. Maybe peace comes when we accept that emotions are fleeting, too.', 'A quiet scene that evokes emotions and memories'),
(13, 'SOCIEDAD', 'Ahora todos tienen la respuesta', 'Cuando hasta sentirse mejor parece convertirse en otra obligación.', 'Juan Pablo Zamora Romero', '../assets/img/obligacion-estar-bien.jpg', 'Persona observando contenido motivacional en su teléfono', '../articulos/la-obligacion-de-estar-bien.html', 'Now everyone knows what you need to do', 'Society', 'When even feeling better starts to feel like another obligation.', 'Someone watching motivational content on their phone'),
(14, 'REFLEXIÓN', 'Escenarios imaginarios: el hubiera', 'A veces nos perdemos pensando en lo que pudo haber pasado y olvidamos vivir lo que sí pasó.', 'Juan Pablo Zamora Romero', '../assets/img/hubiera.jpg', 'Una habitación tranquila iluminada por la luz que entra por una ventana', '../articulos/escenarios-imaginarios-el-hubiera.html', 'Imaginary Scenarios: What If?', 'Reflection', 'Sometimes we get lost thinking about what could have happened and forget to live what actually did.', 'A quiet room lit by sunlight coming through a window')
ON DUPLICATE KEY UPDATE id = VALUES(id);

SELECT COUNT(*) AS total_articulos FROM articulos;
SELECT COUNT(*) AS total_propuestas FROM propuestas;
SELECT COUNT(*) AS total_administradores FROM usuarios;
