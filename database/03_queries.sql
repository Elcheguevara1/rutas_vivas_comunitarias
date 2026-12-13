-- =====================================================
-- PROYECTO: RUTAS VIVAS COMUNITARIAS
-- ARCHIVO: 03_queries.sql
-- OBJETIVO: Consultas y validacion de datos
-- MOTOR: PostgreSQL 17 + PostGIS
-- =====================================================

\pset pager off

BEGIN TRANSACTION READ ONLY;

-- =====================================================
-- CONSULTA 01: CANTIDAD DE REGISTROS POR TABLA
-- =====================================================

\echo 'CONSULTA 01: Cantidad de registros'

SELECT 'usuarios' AS tabla, COUNT(*) AS registros
FROM usuarios

UNION ALL

SELECT 'rutas', COUNT(*) FROM rutas

UNION ALL

SELECT 'puntos_interes', COUNT(*) FROM puntos_interes

UNION ALL

SELECT 'prestadores', COUNT(*) FROM prestadores

UNION ALL

SELECT 'experiencias', COUNT(*) FROM experiencias

UNION ALL

SELECT 'disponibilidad', COUNT(*) FROM disponibilidad

UNION ALL

SELECT 'reservas', COUNT(*) FROM reservas;


-- =====================================================
-- CONSULTA 02: CATALOGO DE RUTAS TURISTICAS
-- =====================================================

\echo 'CONSULTA 02: Catalogo de rutas turisticas'

SELECT
    id_ruta,
    nombre,
    distrito,
    provincia,
    categoria,
    dificultad,
    distancia_km,
    duracion_minutos
FROM rutas
WHERE activo = TRUE
ORDER BY id_ruta;


-- =====================================================
-- CONSULTA 03: PUNTOS DE INTERES POR RUTA
-- =====================================================

\echo 'CONSULTA 03: Puntos de interes'

SELECT
    r.nombre AS ruta,
    p.orden,
    p.nombre AS punto_interes,
    p.categoria,
    ST_Y(p.ubicacion::geometry) AS latitud,
    ST_X(p.ubicacion::geometry) AS longitud
FROM puntos_interes p
INNER JOIN rutas r
    ON r.id_ruta = p.id_ruta
WHERE p.activo = TRUE
  AND r.activo = TRUE
ORDER BY r.id_ruta, p.orden;


-- =====================================================
-- CONSULTA 04: CANTIDAD DE ATRACTIVOS POR RUTA
-- =====================================================

\echo 'CONSULTA 04: Atractivos por ruta'

SELECT
    r.nombre AS ruta,
    COUNT(p.id_punto) AS total_atractivos
FROM rutas r
LEFT JOIN puntos_interes p
    ON r.id_ruta = p.id_ruta
    AND p.activo = TRUE
GROUP BY r.id_ruta, r.nombre
ORDER BY r.id_ruta;


-- =====================================================
-- CONSULTA 05: BUSQUEDA GEOGRAFICA POR RADIO
-- Puntos ubicados a 5000 metros de una coordenada
-- demostrativa del centro de Ayacucho.
-- =====================================================

\echo 'CONSULTA 05: Atractivos cercanos'

WITH ubicacion_usuario AS (
    SELECT ST_SetSRID(
        ST_MakePoint(-74.2254, -13.1602),
        4326
    )::geography AS posicion
)

SELECT
    p.nombre AS atractivo,
    r.nombre AS ruta,
    ROUND(
        (
            ST_Distance(
                p.ubicacion,
                u.posicion
            ) / 1000
        )::numeric,
        2
    ) AS distancia_km
FROM puntos_interes p
JOIN rutas r
    ON r.id_ruta = p.id_ruta
CROSS JOIN ubicacion_usuario u
WHERE ST_DWithin(
    p.ubicacion,
    u.posicion,
    5000
)
AND p.activo = TRUE
AND r.activo = TRUE
ORDER BY distancia_km;


-- =====================================================
-- CONSULTA 06: TRAZADOS EN FORMATO GEOJSON
-- Util para la futura aplicacion movil.
-- =====================================================

\echo 'CONSULTA 06: Trazados GeoJSON'

SELECT
    id_ruta,
    nombre,
    ST_AsGeoJSON(trazado) AS geojson
FROM rutas
WHERE trazado IS NOT NULL
  AND activo = TRUE
ORDER BY id_ruta;


-- =====================================================
-- CONSULTA 07: DIRECTORIO DE PRESTADORES
-- =====================================================

\echo 'CONSULTA 07: Prestadores turisticos'

SELECT
    p.id_prestador,
    p.nombre_comercial,
    p.categoria,
    p.direccion,
    p.estado
FROM prestadores p
WHERE p.estado = 'aprobado'
ORDER BY p.nombre_comercial;


-- =====================================================
-- CONSULTA 08: CATALOGO DE EXPERIENCIAS
-- =====================================================

\echo 'CONSULTA 08: Experiencias turisticas'

SELECT
    p.nombre_comercial AS prestador,
    e.titulo AS experiencia,
    e.categoria,
    e.precio AS precio_soles,
    e.duracion_minutos
FROM experiencias e
JOIN prestadores p
    ON p.id_prestador = e.id_prestador
WHERE e.activo = TRUE
  AND p.estado = 'aprobado'
ORDER BY e.precio;


-- =====================================================
-- CONSULTA 09: DISPONIBILIDAD Y CUPOS
-- =====================================================

\echo 'CONSULTA 09: Disponibilidad'

SELECT
    e.titulo AS experiencia,
    d.fecha,
    d.hora_inicio,
    d.hora_fin,
    d.cupos_totales,
    d.cupos_disponibles,
    d.cupos_totales - d.cupos_disponibles
        AS cupos_ocupados
FROM disponibilidad d
JOIN experiencias e
    ON e.id_experiencia = d.id_experiencia
WHERE d.activo = TRUE
  AND e.activo = TRUE
  AND (d.fecha + d.hora_inicio) > LOCALTIMESTAMP
ORDER BY d.fecha, d.hora_inicio, e.titulo;


-- =====================================================
-- CONSULTA 10: DETALLE DE RESERVAS
-- =====================================================

\echo 'CONSULTA 10: Detalle de reservas'

SELECT
    r.id_reserva,
    CONCAT(u.nombres, ' ', u.apellidos) AS visitante,
    e.titulo AS experiencia,
    d.fecha,
    d.hora_inicio,
    r.cantidad_personas,
    r.precio_unitario,
    r.monto_total,
    r.estado
FROM reservas r
JOIN usuarios u
    ON u.id_usuario = r.id_usuario
JOIN disponibilidad d
    ON d.id_disponibilidad = r.id_disponibilidad
JOIN experiencias e
    ON e.id_experiencia = d.id_experiencia
ORDER BY r.id_reserva;


-- =====================================================
-- CONSULTA 11: RESERVAS POR ESTADO
-- =====================================================

\echo 'CONSULTA 11: Reservas por estado'

SELECT
    estado,
    COUNT(*) AS total_reservas,
    SUM(cantidad_personas) AS total_personas,
    SUM(monto_total) AS monto_soles
FROM reservas
GROUP BY estado
ORDER BY estado;


-- =====================================================
-- CONSULTA 12: INDICADORES PARA EL DASHBOARD
-- =====================================================

\echo 'CONSULTA 12: Indicadores del dashboard'

SELECT
    (SELECT COUNT(*) FROM usuarios)
        AS usuarios_registrados,

    (SELECT COUNT(*) FROM rutas
        WHERE activo = TRUE)
        AS rutas_activas,

    (SELECT COUNT(*) FROM prestadores
        WHERE estado = 'aprobado')
        AS prestadores_aprobados,

    (SELECT COUNT(*) FROM experiencias
        WHERE activo = TRUE)
        AS experiencias_activas,

    (SELECT COUNT(*) FROM reservas)
        AS total_reservas,

    (SELECT COUNT(*) FROM reservas
        WHERE estado = 'confirmada')
        AS reservas_confirmadas,

    (SELECT COUNT(*) FROM reservas
        WHERE estado = 'pendiente')
        AS reservas_pendientes,

    (SELECT COALESCE(SUM(monto_total), 0)
        FROM reservas
        WHERE estado = 'confirmada')
        AS monto_confirmado;


-- =====================================================
-- CONSULTA 13: VALIDACION DE CUPOS
-- Verifica que los cupos coincidan con las reservas.
-- =====================================================

\echo 'CONSULTA 13: Validacion de cupos'

SELECT
    d.id_disponibilidad,
    e.titulo AS experiencia,
    d.cupos_totales,
    d.cupos_disponibles,

    COALESCE(
        SUM(r.cantidad_personas),
        0
    ) AS personas_reservadas,

    CASE
        WHEN d.cupos_disponibles =
            d.cupos_totales -
            COALESCE(SUM(r.cantidad_personas), 0)
        THEN 'CORRECTO'
        ELSE 'ERROR'
    END AS validacion

FROM disponibilidad d

JOIN experiencias e
    ON e.id_experiencia = d.id_experiencia

LEFT JOIN reservas r
    ON r.id_disponibilidad = d.id_disponibilidad
    AND r.estado IN ('pendiente', 'confirmada')

GROUP BY
    d.id_disponibilidad,
    e.titulo,
    d.cupos_totales,
    d.cupos_disponibles

ORDER BY d.id_disponibilidad;


-- =====================================================
-- CONSULTA 14: VALIDACION DE DATOS GEOGRAFICOS
-- =====================================================

\echo 'CONSULTA 14: Validacion geografica'

SELECT
    nombre,
    ST_GeometryType(trazado) AS tipo_geometria,
    ST_SRID(trazado) AS sistema_referencia,
    ST_IsValid(trazado) AS geometria_valida,
    ST_NPoints(trazado) AS cantidad_puntos
FROM rutas
ORDER BY id_ruta;


-- =====================================================
-- CONSULTA 15: VALIDACION DE SEGURIDAD INICIAL
-- =====================================================

\echo 'CONSULTA 15: Estado de usuarios'

SELECT
    rol,
    COUNT(*) AS total_usuarios,
    COUNT(*) FILTER (WHERE activo = TRUE)
        AS usuarios_activos,
    COUNT(*) FILTER (WHERE activo = FALSE)
        AS usuarios_inactivos
FROM usuarios
GROUP BY rol
ORDER BY rol;


-- =====================================================
-- FIN DE LAS CONSULTAS
-- =====================================================

COMMIT;

\echo 'CONSULTAS FINALIZADAS CORRECTAMENTE'