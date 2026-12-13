-- =====================================================
-- PROYECTO: RUTAS VIVAS COMUNITARIAS
-- ARCHIVO: 02_seed.sql
-- OBJETIVO: Insercion de datos de prueba
-- MOTOR: PostgreSQL 17 + PostGIS
-- =====================================================

BEGIN;

-- Evitar ejecutar el script sobre tablas con datos.

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM usuarios)
       OR EXISTS (SELECT 1 FROM rutas)
       OR EXISTS (SELECT 1 FROM puntos_interes)
       OR EXISTS (SELECT 1 FROM prestadores)
       OR EXISTS (SELECT 1 FROM experiencias)
       OR EXISTS (SELECT 1 FROM disponibilidad)
       OR EXISTS (SELECT 1 FROM reservas)
    THEN
        RAISE EXCEPTION 'Las tablas deben estar vacias';
    END IF;
END $$;

-- =====================================================
-- 1. USUARIOS: 10 REGISTROS
-- =====================================================

INSERT INTO usuarios
(nombres, apellidos, correo, password_hash, rol, activo)
VALUES
('Administrador', 'Sistema',
 'admin@rutasvivas.example', 'PENDIENTE_BCRYPT',
 'administrador', FALSE),

('Carlos', 'Quispe',
 'carlos@example.com', 'PENDIENTE_BCRYPT',
 'visitante', FALSE),

('Maria', 'Huaman',
 'maria@example.com', 'PENDIENTE_BCRYPT',
 'visitante', FALSE),

('Luis', 'Garcia',
 'luis@example.com', 'PENDIENTE_BCRYPT',
 'visitante', FALSE),

('Ana', 'Flores',
 'ana@example.com', 'PENDIENTE_BCRYPT',
 'visitante', FALSE),

('Juan', 'Mendoza',
 'juan@example.com', 'PENDIENTE_BCRYPT',
 'prestador', FALSE),

('Rosa', 'Vargas',
 'rosa@example.com', 'PENDIENTE_BCRYPT',
 'prestador', FALSE),

('Pedro', 'Rojas',
 'pedro@example.com', 'PENDIENTE_BCRYPT',
 'prestador', FALSE),

('Elena', 'Torres',
 'elena@example.com', 'PENDIENTE_BCRYPT',
 'prestador', FALSE),

('Miguel', 'Castro',
 'miguel@example.com', 'PENDIENTE_BCRYPT',
 'prestador', FALSE);


-- =====================================================
-- 2. RUTAS TURISTICAS: 5 REGISTROS
-- =====================================================

INSERT INTO rutas
(nombre, descripcion, distrito, provincia,
 departamento, categoria, dificultad,
 distancia_km, duracion_minutos)
VALUES

('Centro historico de Huamanga',
 'Recorrido demostrativo por el patrimonio cultural y religioso.',
 'Ayacucho', 'Huamanga', 'Ayacucho',
 'Cultural', 'facil', 3.50, 120),

('Wari y Quinua',
 'Circuito demostrativo por atractivos arqueologicos y culturales.',
 'Quinua', 'Huamanga', 'Ayacucho',
 'Arqueologica', 'moderada', 15.00, 240),

('Aguas turquesas de Millpu',
 'Experiencia demostrativa de naturaleza y aventura.',
 'Huancaraylla', 'Victor Fajardo', 'Ayacucho',
 'Naturaleza', 'moderada', 5.00, 180),

('Pampa de Ayacucho',
 'Recorrido demostrativo por el santuario historico.',
 'Quinua', 'Huamanga', 'Ayacucho',
 'Historica', 'facil', 4.00, 120),

('Circuito artesanal de Santa Ana',
 'Recorrido por espacios dedicados a la artesania tradicional.',
 'Ayacucho', 'Huamanga', 'Ayacucho',
 'Artesanal', 'facil', 2.50, 90);


-- =====================================================
-- 3. PUNTOS DE INTERES: 15 REGISTROS
-- Coordenadas aproximadas para demostracion.
-- =====================================================

INSERT INTO puntos_interes
(id_ruta, nombre, descripcion, categoria, ubicacion, orden)

SELECT
    r.id_ruta,
    p.nombre,
    p.descripcion,
    p.categoria,
    ST_SetSRID(
        ST_MakePoint(p.longitud, p.latitud),
        4326
    )::geography,
    p.orden

FROM (
    VALUES
    ('Centro historico de Huamanga',
     'Plaza Mayor', 'Plaza principal',
     'Historico', -74.2254, -13.1602, 1),

    ('Centro historico de Huamanga',
     'Catedral de Ayacucho', 'Patrimonio religioso',
     'Religioso', -74.2251, -13.1600, 2),

    ('Centro historico de Huamanga',
     'Templo de Santo Domingo', 'Arquitectura religiosa',
     'Religioso', -74.2260, -13.1588, 3),

    ('Wari y Quinua',
     'Complejo arqueologico Wari', 'Patrimonio arqueologico',
     'Arqueologico', -74.1940, -13.0550, 1),

    ('Wari y Quinua',
     'Museo de sitio Wari', 'Exposicion cultural',
     'Museo', -74.1935, -13.0545, 2),

    ('Wari y Quinua',
     'Pueblo de Quinua', 'Tradiciones locales',
     'Cultural', -74.1390, -13.0490, 3),

    ('Aguas turquesas de Millpu',
     'Acceso demostrativo Millpu', 'Inicio del recorrido',
     'Naturaleza', -74.0830, -13.7280, 1),

    ('Aguas turquesas de Millpu',
     'Mirador demostrativo Millpu', 'Paisaje natural',
     'Mirador', -74.0820, -13.7270, 2),

    ('Aguas turquesas de Millpu',
     'Pozas demostrativas Millpu', 'Atractivo natural',
     'Naturaleza', -74.0810, -13.7260, 3),

    ('Pampa de Ayacucho',
     'Santuario historico', 'Espacio historico',
     'Historico', -74.1310, -13.0420, 1),

    ('Pampa de Ayacucho',
     'Obelisco de Quinua', 'Monumento conmemorativo',
     'Monumento', -74.1305, -13.0415, 2),

    ('Pampa de Ayacucho',
     'Mirador demostrativo de la Pampa', 'Paisaje cultural',
     'Mirador', -74.1300, -13.0410, 3),

    ('Circuito artesanal de Santa Ana',
     'Barrio de Santa Ana', 'Tradicion artesanal',
     'Cultural', -74.2300, -13.1650, 1),

    ('Circuito artesanal de Santa Ana',
     'Taller textil demostrativo', 'Artesania textil',
     'Artesanal', -74.2305, -13.1655, 2),

    ('Circuito artesanal de Santa Ana',
     'Taller de retablos demostrativo', 'Arte tradicional',
     'Artesanal', -74.2310, -13.1660, 3)

) AS p(ruta, nombre, descripcion, categoria,
       longitud, latitud, orden)

JOIN rutas r ON r.nombre = p.ruta;


-- Generar trazados demostrativos de las rutas.

UPDATE rutas r
SET trazado = (
    SELECT ST_MakeLine(
        p.ubicacion::geometry ORDER BY p.orden
    )
    FROM puntos_interes p
    WHERE p.id_ruta = r.id_ruta
);


-- =====================================================
-- 4. PRESTADORES: 5 REGISTROS
-- Empresas ficticias para fines academicos.
-- =====================================================

INSERT INTO prestadores
(id_usuario, nombre_comercial, descripcion,
 categoria, direccion, ubicacion, estado)

SELECT
    u.id_usuario,
    p.nombre,
    p.descripcion,
    p.categoria,
    p.direccion,
    ST_SetSRID(
        ST_MakePoint(p.longitud, p.latitud),
        4326
    )::geography,
    'aprobado'

FROM (
    VALUES
    ('juan@example.com',
     'Huamanga Tours Demo',
     'Servicio demostrativo de visitas guiadas',
     'Agencia turistica', 'Centro de Ayacucho',
     -74.2254, -13.1602),

    ('rosa@example.com',
     'Artesanias Santa Ana Demo',
     'Elaboracion de productos artesanales',
     'Artesania', 'Barrio Santa Ana',
     -74.2300, -13.1650),

    ('pedro@example.com',
     'Millpu Adventure Demo',
     'Actividades de naturaleza',
     'Turismo de aventura', 'Huancaraylla',
     -74.0830, -13.7280),

    ('elena@example.com',
     'Quinua Cultural Demo',
     'Experiencias culturales e historicas',
     'Turismo cultural', 'Quinua',
     -74.1390, -13.0490),

    ('miguel@example.com',
     'Sabores de Ayacucho Demo',
     'Experiencias gastronomicas tradicionales',
     'Gastronomia', 'Ayacucho',
     -74.2240, -13.1610)

) AS p(correo, nombre, descripcion,
       categoria, direccion, longitud, latitud)

JOIN usuarios u ON u.correo = p.correo;


-- =====================================================
-- 5. EXPERIENCIAS: 10 REGISTROS
-- Precios referenciales ficticios en soles.
-- =====================================================

INSERT INTO experiencias
(id_prestador, titulo, descripcion,
 categoria, precio, duracion_minutos)

SELECT
    p.id_prestador,
    e.titulo,
    e.descripcion,
    e.categoria,
    e.precio,
    e.duracion

FROM (
    VALUES
    ('Huamanga Tours Demo',
     'Tour centro historico',
     'Visita guiada por Huamanga',
     'Cultural', 35.00, 120),

    ('Huamanga Tours Demo',
     'Tour de iglesias',
     'Recorrido por templos tradicionales',
     'Religioso', 40.00, 150),

    ('Artesanias Santa Ana Demo',
     'Taller de retablos',
     'Introduccion a la elaboracion de retablos',
     'Artesanal', 50.00, 120),

    ('Artesanias Santa Ana Demo',
     'Taller de tejidos',
     'Demostracion de tecnicas textiles',
     'Artesanal', 45.00, 90),

    ('Millpu Adventure Demo',
     'Caminata de naturaleza',
     'Recorrido demostrativo de aventura',
     'Aventura', 80.00, 240),

    ('Millpu Adventure Demo',
     'Experiencia fotografica',
     'Actividad de fotografia de paisajes',
     'Naturaleza', 60.00, 180),

    ('Quinua Cultural Demo',
     'Visita historica a Quinua',
     'Recorrido por espacios historicos',
     'Historica', 40.00, 120),

    ('Quinua Cultural Demo',
     'Taller de ceramica',
     'Elaboracion demostrativa de ceramica',
     'Artesanal', 55.00, 120),

    ('Sabores de Ayacucho Demo',
     'Degustacion gastronomica',
     'Degustacion de platos tradicionales',
     'Gastronomia', 65.00, 90),

    ('Sabores de Ayacucho Demo',
     'Taller de cocina tradicional',
     'Preparacion de platos regionales',
     'Gastronomia', 75.00, 150)

) AS e(prestador, titulo, descripcion,
       categoria, precio, duracion)

JOIN prestadores p
    ON p.nombre_comercial = e.prestador;


-- =====================================================
-- 6. DISPONIBILIDAD: 20 REGISTROS
-- Dos horarios futuros por cada experiencia.
-- =====================================================

INSERT INTO disponibilidad
(id_experiencia, fecha, hora_inicio, hora_fin,
 cupos_totales, cupos_disponibles)

SELECT
    e.id_experiencia,
    CURRENT_DATE + h.dias,
    h.hora_inicio,
    (h.hora_inicio +
        make_interval(mins => e.duracion_minutos))::time,
    10,
    10

FROM experiencias e

CROSS JOIN (
    VALUES
    (1, TIME '09:00'),
    (2, TIME '14:00')
) AS h(dias, hora_inicio);


-- =====================================================
-- 7. RESERVAS: 10 REGISTROS
-- Una reserva por cada experiencia.
-- =====================================================

WITH visitantes AS (
    SELECT
        id_usuario,
        ROW_NUMBER() OVER (ORDER BY id_usuario) AS numero
    FROM usuarios
    WHERE rol = 'visitante'
),
horarios AS (
    SELECT
        d.id_disponibilidad,
        e.precio,
        ROW_NUMBER() OVER (
            ORDER BY e.id_experiencia
        ) AS numero
    FROM disponibilidad d
    JOIN experiencias e
        ON e.id_experiencia = d.id_experiencia
    WHERE d.fecha = CURRENT_DATE + 1
)
INSERT INTO reservas
(id_usuario, id_disponibilidad,
 cantidad_personas, precio_unitario,
 estado, observaciones)

SELECT
    v.id_usuario,
    h.id_disponibilidad,
    2,
    h.precio,
    CASE
        WHEN h.numero <= 5 THEN 'confirmada'
        ELSE 'pendiente'
    END,
    'Reserva de prueba academica'

FROM horarios h
JOIN visitantes v
    ON v.numero = ((h.numero - 1) % 4) + 1;


-- Actualizar los cupos de acuerdo con las reservas.

UPDATE disponibilidad d
SET cupos_disponibles = d.cupos_totales - (
    SELECT COALESCE(SUM(r.cantidad_personas), 0)
    FROM reservas r
    WHERE r.id_disponibilidad = d.id_disponibilidad
      AND r.estado IN ('pendiente', 'confirmada')
);


-- =====================================================
-- FINALIZACION
-- =====================================================

COMMIT;