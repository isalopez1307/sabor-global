CREATE TABLE IF NOT EXISTS roles (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(20) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS usuarios (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tipo VARCHAR(50) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    apellidos VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    fecha_alta TIMESTAMP DEFAULT NOW(),
    fecha_modificacion TIMESTAMP DEFAULT NOW(),
    habilitado BOOLEAN DEFAULT TRUE,
    id_rol INT REFERENCES roles(id)
);

CREATE TABLE IF NOT EXISTS categorias (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS recetas (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL UNIQUE,
    descripcion TEXT NOT NULL,
    pais VARCHAR(100),
    imagen VARCHAR(255),
    tiempo_preparacion INT NOT NULL,
    disponibilidad BOOLEAN DEFAULT TRUE,
    dificultad VARCHAR(50) NOT NULL,
    id_categoria INT REFERENCES categorias(id),
    ingredientes TEXT NOT NULL,
    pasos TEXT NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT NOW(),
    fecha_modificacion TIMESTAMP DEFAULT NOW(),
    creado_por INT REFERENCES usuarios(id)
);

CREATE TABLE IF NOT EXISTS recetas_favoritas (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_usuario INT REFERENCES usuarios(id),
    id_receta INT REFERENCES recetas(id),
    fecha_guardado TIMESTAMP DEFAULT NOW(),
    estado VARCHAR(50) DEFAULT 'activo',
    UNIQUE(id_usuario, id_receta)
);