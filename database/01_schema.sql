
-- =====================================================
-- PROYECTO: RUTAS VIVAS COMUNITARIAS
-- Base de datos: rutas_vivas_db
-- Motor: PostgreSQL 17 + PostGIS 3.6
-- Archivo: 01_schema.sql
-- Descripcion: Estructura de la base de datos
-- =====================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS postgis;

-- =====================================================
-- 1. TABLA USUARIOS
-- =====================================================

CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    telefono VARCHAR(20),
    rol VARCHAR(20) NOT NULL DEFAULT 'visitante',
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_registro TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_usuario_rol
        CHECK (rol IN (
            'visitante',
            'prestador',
            'administrador'
        ))
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_usuario_correo
ON usuarios (LOWER(correo));


-- =====================================================
-- 2. TABLA RUTAS
-- =====================================================

CREATE TABLE IF NOT EXISTS rutas (
    id_ruta BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL,
    distrito VARCHAR(100) NOT NULL,
    provincia VARCHAR(100) NOT NULL,
    departamento VARCHAR(100) NOT NULL DEFAULT 'Ayacucho',
    categoria VARCHAR(50) NOT NULL,
    dificultad VARCHAR(20) NOT NULL,
    distancia_km NUMERIC(8,2) NOT NULL,
    duracion_minutos INTEGER NOT NULL,
    imagen_url TEXT,
    trazado GEOMETRY(LineString, 4326),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_ruta_dificultad
        CHECK (dificultad IN (
            'facil', 'moderada', 'dificil'
        )),

    CONSTRAINT chk_ruta_distancia
        CHECK (distancia_km > 0),

    CONSTRAINT chk_ruta_duracion
        CHECK (duracion_minutos > 0)
);


-- =====================================================
-- 3. TABLA PUNTOS DE INTERES
-- =====================================================

CREATE TABLE IF NOT EXISTS puntos_interes (
    id_punto BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_ruta BIGINT NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    categoria VARCHAR(50),
    ubicacion GEOGRAPHY(Point, 4326) NOT NULL,
    orden INTEGER NOT NULL DEFAULT 1,
    imagen_url TEXT,
    contenido_ra_url TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT fk_punto_ruta
        FOREIGN KEY (id_ruta)
        REFERENCES rutas(id_ruta)
        ON DELETE CASCADE,

    CONSTRAINT chk_punto_orden
        CHECK (orden > 0),

    CONSTRAINT uq_punto_orden
        UNIQUE (id_ruta, orden)
);


-- =====================================================
-- 4. TABLA PRESTADORES
-- =====================================================

CREATE TABLE IF NOT EXISTS prestadores (
    id_prestador BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_usuario BIGINT NOT NULL UNIQUE,
    nombre_comercial VARCHAR(150) NOT NULL,
    descripcion TEXT,
    categoria VARCHAR(80) NOT NULL,
    direccion VARCHAR(255),
    telefono_contacto VARCHAR(20),
    ubicacion GEOGRAPHY(Point, 4326),
    imagen_url TEXT,
    estado VARCHAR(20) NOT NULL DEFAULT 'pendiente',
    fecha_registro TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_prestador_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario)
        ON DELETE RESTRICT,

    CONSTRAINT chk_prestador_estado
        CHECK (estado IN (
            'pendiente',
            'aprobado',
            'rechazado',
            'suspendido'
        ))
);


-- =====================================================
-- 5. TABLA EXPERIENCIAS
-- =====================================================

CREATE TABLE IF NOT EXISTS experiencias (
    id_experiencia BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_prestador BIGINT NOT NULL,
    titulo VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL,
    categoria VARCHAR(80),
    precio NUMERIC(10,2) NOT NULL DEFAULT 0,
    duracion_minutos INTEGER NOT NULL,
    imagen_url TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_experiencia_prestador
        FOREIGN KEY (id_prestador)
        REFERENCES prestadores(id_prestador)
        ON DELETE RESTRICT,

    CONSTRAINT chk_experiencia_precio
        CHECK (precio >= 0),

    CONSTRAINT chk_experiencia_duracion
        CHECK (duracion_minutos > 0)
);


-- =====================================================
-- 6. TABLA DISPONIBILIDAD
-- =====================================================

CREATE TABLE IF NOT EXISTS disponibilidad (
    id_disponibilidad BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_experiencia BIGINT NOT NULL,
    fecha DATE NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    cupos_totales INTEGER NOT NULL,
    cupos_disponibles INTEGER NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT fk_disponibilidad_experiencia
        FOREIGN KEY (id_experiencia)
        REFERENCES experiencias(id_experiencia)
        ON DELETE RESTRICT,

    CONSTRAINT chk_disponibilidad_horas
        CHECK (hora_fin > hora_inicio),

    CONSTRAINT chk_disponibilidad_cupos
        CHECK (
            cupos_totales > 0
            AND cupos_disponibles >= 0
            AND cupos_disponibles <= cupos_totales
        ),

    CONSTRAINT uq_disponibilidad_horario
        UNIQUE (
            id_experiencia,
            fecha,
            hora_inicio
        )
);


-- =====================================================
-- 7. TABLA RESERVAS
-- =====================================================

CREATE TABLE IF NOT EXISTS reservas (
    id_reserva BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_usuario BIGINT NOT NULL,
    id_disponibilidad BIGINT NOT NULL,
    cantidad_personas INTEGER NOT NULL DEFAULT 1,
    precio_unitario NUMERIC(10,2) NOT NULL,

    monto_total NUMERIC(14,2)
        GENERATED ALWAYS AS (
            cantidad_personas * precio_unitario
        ) STORED,

    estado VARCHAR(20) NOT NULL DEFAULT 'pendiente',
    observaciones TEXT,
    fecha_reserva TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_reserva_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario)
        ON DELETE RESTRICT,

    CONSTRAINT fk_reserva_disponibilidad
        FOREIGN KEY (id_disponibilidad)
        REFERENCES disponibilidad(id_disponibilidad)
        ON DELETE RESTRICT,

    CONSTRAINT chk_reserva_cantidad
        CHECK (cantidad_personas > 0),

    CONSTRAINT chk_reserva_precio
        CHECK (precio_unitario >= 0),

    CONSTRAINT chk_reserva_estado
        CHECK (estado IN (
            'pendiente',
            'confirmada',
            'rechazada',
            'cancelada',
            'completada'
        ))
);


-- =====================================================
-- 8. INDICES PARA OPTIMIZAR LAS CONSULTAS
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_rutas_categoria
ON rutas(categoria);

CREATE INDEX IF NOT EXISTS idx_rutas_trazado
ON rutas USING GIST(trazado);

CREATE INDEX IF NOT EXISTS idx_puntos_ruta
ON puntos_interes(id_ruta);

CREATE INDEX IF NOT EXISTS idx_puntos_ubicacion
ON puntos_interes USING GIST(ubicacion);

CREATE INDEX IF NOT EXISTS idx_prestadores_ubicacion
ON prestadores USING GIST(ubicacion);

CREATE INDEX IF NOT EXISTS idx_prestadores_estado
ON prestadores(estado);

CREATE INDEX IF NOT EXISTS idx_experiencias_prestador
ON experiencias(id_prestador);

CREATE INDEX IF NOT EXISTS idx_disponibilidad_fecha
ON disponibilidad(id_experiencia, fecha);

CREATE INDEX IF NOT EXISTS idx_reservas_usuario
ON reservas(id_usuario);

CREATE INDEX IF NOT EXISTS idx_reservas_disponibilidad
ON reservas(id_disponibilidad);

CREATE INDEX IF NOT EXISTS idx_reservas_estado
ON reservas(estado);


-- =====================================================
-- 9. ACTUALIZACION AUTOMATICA DE RESERVAS
-- =====================================================

CREATE OR REPLACE FUNCTION actualizar_fecha_reserva()
RETURNS TRIGGER AS $$
BEGIN
    NEW.fecha_actualizacion := NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_actualizar_reserva ON reservas;

CREATE TRIGGER trg_actualizar_reserva
BEFORE UPDATE ON reservas
FOR EACH ROW
EXECUTE FUNCTION actualizar_fecha_reserva();


COMMIT;

-- =====================================================
-- FIN DEL SCRIPT
-- =====================================================
