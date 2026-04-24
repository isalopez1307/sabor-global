-- =====================================
-- ROLES
-- =====================================
INSERT INTO roles (nombre) VALUES ('admin')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO roles (nombre) VALUES ('usuario')
ON CONFLICT (nombre) DO NOTHING;


-- =====================================
-- CATEGORÍAS
-- =====================================
INSERT INTO categorias (nombre) VALUES ('Entrantes')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO categorias (nombre) VALUES ('Platos principales')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO categorias (nombre) VALUES ('Postres')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO categorias (nombre) VALUES ('Bebidas')
ON CONFLICT (nombre) DO NOTHING;


-- =====================================
-- USUARIO ADMIN
-- password: secret
-- =====================================
INSERT INTO usuarios (
    tipo,
    nombre,
    apellidos,
    email,
    password,
    id_rol,
    habilitado
)
VALUES (
    'admin',
    'Admin',
    'Principal',
    'admin@sabor.com',
    '$argon2id$v=19$m=65536,t=3,p=4$wagCPXjifgvUFBzq4hqe3w$CYaIb8sB+wtD+Vu/P4uod1+Qof8h+1g7bbDlBID48Rc',
    1,
    TRUE
)
ON CONFLICT (email) DO NOTHING;


-- =====================================
-- USUARIO NORMAL (OPCIONAL)
-- password: secret
-- =====================================
INSERT INTO usuarios (
    tipo,
    nombre,
    apellidos,
    email,
    password,
    id_rol,
    habilitado
)
VALUES (
    'usuario',
    'Usuario',
    'Prueba',
    'user@sabor.com',
    '$argon2id$v=19$m=65536,t=3,p=4$wagCPXjifgvUFBzq4hqe3w$CYaIb8sB+wtD+Vu/P4uod1+Qof8h+1g7bbDlBID48Rc',
    2,
    TRUE
)
ON CONFLICT (email) DO NOTHING;


-- =====================================
-- RECETA DE PRUEBA
-- =====================================
INSERT INTO recetas (
    nombre,
    descripcion,
    tiempo_preparacion,
    disponibilidad,
    dificultad,
    id_categoria,
    ingredientes,
    pasos,
    creado_por
)
VALUES (
    'Receta de prueba',
    'Una receta simple para testear la API',
    20,
    TRUE,
    'Fácil',
    1,
    'ingrediente1, ingrediente2',
    'Paso 1, Paso 2',
    1
)
ON CONFLICT DO NOTHING;