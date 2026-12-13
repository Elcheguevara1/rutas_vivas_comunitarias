
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service';

import { FiltroEstadisticasDto } from './dto/filtro-estadisticas.dto';

@Injectable()
export class EstadisticasService {
  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  // Obtener la fecha actual de Peru.

  private obtenerFechaActual(): string {
    const partes = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Lima',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());

    const anio = partes.find(
      (parte) => parte.type === 'year',
    )?.value;

    const mes = partes.find(
      (parte) => parte.type === 'month',
    )?.value;

    const dia = partes.find(
      (parte) => parte.type === 'day',
    )?.value;

    return `${anio}-${mes}-${dia}`;
  }

  // Sumar o restar dias de una fecha.

  private sumarDias(
    fecha: string,
    dias: number,
  ): string {
    const resultado = new Date(
      `${fecha}T00:00:00.000Z`,
    );

    resultado.setUTCDate(
      resultado.getUTCDate() + dias,
    );

    return resultado.toISOString().slice(0, 10);
  }

  // Validar el identificador del usuario.

  private validarId(id: string): void {
    if (
      !/^[1-9]\d{0,18}$/.test(id) ||
      BigInt(id) > 9223372036854775807n
    ) {
      throw new BadRequestException(
        'Identificador de usuario invalido',
      );
    }
  }

  // Validar el periodo de consulta.

  private obtenerPeriodo(
    dto: FiltroEstadisticasDto,
  ) {
    const fechaHasta =
      dto.fecha_hasta || this.obtenerFechaActual();

    const fechaDesde =
      dto.fecha_desde ||
      this.sumarDias(fechaHasta, -29);

    const inicio = new Date(
      `${fechaDesde}T00:00:00.000Z`,
    ).getTime();

    const fin = new Date(
      `${fechaHasta}T00:00:00.000Z`,
    ).getTime();

    if (
      !Number.isFinite(inicio) ||
      !Number.isFinite(fin)
    ) {
      throw new BadRequestException(
        'El periodo contiene fechas invalidas',
      );
    }

    if (inicio > fin) {
      throw new BadRequestException(
        'La fecha inicial no puede ser posterior a la fecha final',
      );
    }

    const dias =
      Math.round(
        (fin - inicio) / 86400000,
      ) + 1;

    if (dias > 366) {
      throw new BadRequestException(
        'El periodo maximo de consulta es de 366 dias',
      );
    }

    return {
      fecha_desde: fechaDesde,
      fecha_hasta: fechaHasta,
      dias,
      zona_horaria: 'America/Lima',
    };
  }

  // Consultar estadisticas del prestador autenticado.

  async obtenerEstadisticasPrestador(
    idUsuario: string,
    dto: FiltroEstadisticasDto,
  ) {
    this.validarId(idUsuario);

    const periodo = this.obtenerPeriodo(dto);

    const resultado =
      await this.databaseService.query(
        `
        WITH prestador_propio AS (
          SELECT
            p.id_prestador,
            p.nombre_comercial,
            p.categoria,
            p.estado
          FROM prestadores p
          INNER JOIN usuarios u
            ON u.id_usuario = p.id_usuario
          WHERE p.id_usuario = $1
            AND p.estado = 'aprobado'
            AND u.activo = TRUE
            AND u.rol = 'prestador'
        ),

        experiencias_propias AS (
          SELECT
            e.id_experiencia,
            e.titulo,
            e.precio,
            e.activo
          FROM experiencias e
          INNER JOIN prestador_propio p
            ON p.id_prestador = e.id_prestador
        ),

        horarios_periodo AS (
          SELECT
            d.id_disponibilidad,
            d.id_experiencia,
            d.fecha,
            d.hora_inicio,
            d.hora_fin,
            d.cupos_totales,
            d.cupos_disponibles,
            d.activo
          FROM disponibilidad d
          INNER JOIN experiencias_propias e
            ON e.id_experiencia = d.id_experiencia
          WHERE d.fecha BETWEEN $2::date AND $3::date
        ),

        reservas_periodo AS (
          SELECT
            r.id_reserva,
            r.id_usuario,
            r.id_disponibilidad,
            r.cantidad_personas,
            r.monto_total,
            r.estado,
            d.id_experiencia,
            d.fecha
          FROM reservas r
          INNER JOIN horarios_periodo d
            ON d.id_disponibilidad =
               r.id_disponibilidad
        ),

        resumen_reservas AS (
          SELECT
            COUNT(*)::integer
              AS total_reservas,

            COUNT(*) FILTER (
              WHERE estado = 'pendiente'
            )::integer AS reservas_pendientes,

            COUNT(*) FILTER (
              WHERE estado = 'confirmada'
            )::integer AS reservas_confirmadas,

            COUNT(*) FILTER (
              WHERE estado = 'completada'
            )::integer AS reservas_completadas,

            COUNT(*) FILTER (
              WHERE estado = 'cancelada'
            )::integer AS reservas_canceladas,

            COUNT(*) FILTER (
              WHERE estado = 'rechazada'
            )::integer AS reservas_rechazadas,

            COALESCE(
              SUM(cantidad_personas) FILTER (
                WHERE estado IN (
                  'confirmada',
                  'completada'
                )
              ), 0
            )::bigint AS visitantes_confirmados,

            COALESCE(
              SUM(cantidad_personas) FILTER (
                WHERE estado = 'completada'
              ), 0
            )::bigint AS visitantes_completados,

            COUNT(DISTINCT id_usuario) FILTER (
              WHERE estado IN (
                'confirmada',
                'completada'
              )
            )::integer AS clientes_confirmados,

            COALESCE(
              SUM(monto_total) FILTER (
                WHERE estado = 'pendiente'
              ), 0
            ) AS importe_pendiente,

            COALESCE(
              SUM(monto_total) FILTER (
                WHERE estado IN (
                  'confirmada',
                  'completada'
                )
              ), 0
            ) AS importe_confirmado,

            COALESCE(
              SUM(monto_total) FILTER (
                WHERE estado = 'completada'
              ), 0
            ) AS importe_completado

          FROM reservas_periodo
        ),

        resumen_experiencias AS (
          SELECT
            COUNT(*)::integer
              AS experiencias_totales,

            COUNT(*) FILTER (
              WHERE activo = TRUE
            )::integer AS experiencias_activas,

            COUNT(*) FILTER (
              WHERE activo = FALSE
            )::integer AS experiencias_inactivas

          FROM experiencias_propias
        ),

        resumen_disponibilidad AS (
          SELECT
            COUNT(*)::integer
              AS horarios_totales,

            COUNT(*) FILTER (
              WHERE activo = TRUE
            )::integer AS horarios_activos,

            COUNT(*) FILTER (
              WHERE activo = FALSE
            )::integer AS horarios_inactivos,

            COALESCE(
              SUM(cupos_totales), 0
            )::bigint AS capacidad_total,

            COALESCE(
              SUM(cupos_disponibles), 0
            )::bigint AS cupos_disponibles,

            COALESCE(
              SUM(
                cupos_totales -
                cupos_disponibles
              ), 0
            )::bigint AS cupos_comprometidos

          FROM horarios_periodo
        ),

        calendario AS (
          SELECT
            generate_series(
              $2::date,
              $3::date,
              INTERVAL '1 day'
            )::date AS fecha
        ),

        reservas_diarias AS (
          SELECT
            c.fecha,

            COUNT(
              r.id_reserva
            )::integer AS reservas,

            COUNT(
              r.id_reserva
            ) FILTER (
              WHERE r.estado = 'pendiente'
            )::integer AS pendientes,

            COUNT(
              r.id_reserva
            ) FILTER (
              WHERE r.estado = 'confirmada'
            )::integer AS confirmadas,

            COUNT(
              r.id_reserva
            ) FILTER (
              WHERE r.estado = 'completada'
            )::integer AS completadas,

            COALESCE(
              SUM(r.cantidad_personas) FILTER (
                WHERE r.estado IN (
                  'confirmada',
                  'completada'
                )
              ), 0
            )::bigint AS visitantes,

            COALESCE(
              SUM(r.monto_total) FILTER (
                WHERE r.estado IN (
                  'confirmada',
                  'completada'
                )
              ), 0
            ) AS importe_confirmado

          FROM calendario c

          LEFT JOIN reservas_periodo r
            ON r.fecha = c.fecha

          GROUP BY c.fecha
        ),

        ranking_experiencias AS (
          SELECT
            e.id_experiencia::text
              AS id_experiencia,

            e.titulo,
            e.activo,

            COUNT(
              r.id_reserva
            )::integer AS reservas_totales,

            COUNT(
              r.id_reserva
            ) FILTER (
              WHERE r.estado IN (
                'confirmada',
                'completada'
              )
            )::integer AS reservas_confirmadas,

            COALESCE(
              SUM(r.cantidad_personas) FILTER (
                WHERE r.estado IN (
                  'confirmada',
                  'completada'
                )
              ), 0
            )::bigint AS visitantes,

            COALESCE(
              SUM(r.monto_total) FILTER (
                WHERE r.estado IN (
                  'confirmada',
                  'completada'
                )
              ), 0
            ) AS importe_confirmado

          FROM experiencias_propias e

          LEFT JOIN reservas_periodo r
            ON r.id_experiencia =
               e.id_experiencia

          GROUP BY
            e.id_experiencia,
            e.titulo,
            e.activo
        ),

        ocupacion_experiencias AS (
          SELECT
            e.id_experiencia::text
              AS id_experiencia,

            e.titulo,

            COALESCE(
              SUM(d.cupos_totales), 0
            )::bigint AS capacidad,

            COALESCE(
              SUM(d.cupos_disponibles), 0
            )::bigint AS disponibles,

            COALESCE(
              SUM(
                d.cupos_totales -
                d.cupos_disponibles
              ), 0
            )::bigint AS comprometidos,

            CASE
              WHEN COALESCE(
                SUM(d.cupos_totales), 0
              ) = 0 THEN 0

              ELSE ROUND(
                100.0 *
                SUM(
                  d.cupos_totales -
                  d.cupos_disponibles
                ) /
                SUM(d.cupos_totales),
                2
              )
            END AS ocupacion_porcentaje

          FROM experiencias_propias e

          LEFT JOIN horarios_periodo d
            ON d.id_experiencia =
               e.id_experiencia

          GROUP BY
            e.id_experiencia,
            e.titulo
        )

        SELECT
          jsonb_build_object(
            'id_prestador',
              p.id_prestador::text,

            'nombre_comercial',
              p.nombre_comercial,

            'categoria',
              p.categoria,

            'estado',
              p.estado
          ) AS prestador,

          (
            to_jsonb(rr) ||
            to_jsonb(re) ||
            to_jsonb(rd) ||

            jsonb_build_object(
              'ocupacion_porcentaje',

              CASE
                WHEN rd.capacidad_total = 0
                  THEN 0

                ELSE ROUND(
                  100.0 *
                  rd.cupos_comprometidos /
                  rd.capacidad_total,
                  2
                )
              END,

              'tasa_cancelacion',

              CASE
                WHEN rr.total_reservas = 0
                  THEN 0

                ELSE ROUND(
                  100.0 *
                  rr.reservas_canceladas /
                  rr.total_reservas,
                  2
                )
              END,

              'tasa_confirmacion',

              CASE
                WHEN rr.total_reservas = 0
                  THEN 0

                ELSE ROUND(
                  100.0 *
                  (
                    rr.reservas_confirmadas +
                    rr.reservas_completadas
                  ) /
                  rr.total_reservas,
                  2
                )
              END
            )
          ) AS indicadores,

          jsonb_build_array(
            jsonb_build_object(
              'estado', 'pendiente',
              'cantidad', rr.reservas_pendientes
            ),

            jsonb_build_object(
              'estado', 'confirmada',
              'cantidad', rr.reservas_confirmadas
            ),

            jsonb_build_object(
              'estado', 'completada',
              'cantidad', rr.reservas_completadas
            ),

            jsonb_build_object(
              'estado', 'cancelada',
              'cantidad', rr.reservas_canceladas
            ),

            jsonb_build_object(
              'estado', 'rechazada',
              'cantidad', rr.reservas_rechazadas
            )
          ) AS distribucion_reservas,

          COALESCE(
            (
              SELECT jsonb_agg(
                to_jsonb(s)
                ORDER BY s.fecha
              )
              FROM reservas_diarias s
            ),
            '[]'::jsonb
          ) AS evolucion_reservas,

          COALESCE(
            (
              SELECT jsonb_agg(
                to_jsonb(r)
                ORDER BY
                  r.reservas_totales DESC,
                  r.titulo
              )
              FROM ranking_experiencias r
            ),
            '[]'::jsonb
          ) AS ranking_experiencias,

          COALESCE(
            (
              SELECT jsonb_agg(
                to_jsonb(o)
                ORDER BY
                  o.ocupacion_porcentaje DESC,
                  o.titulo
              )
              FROM ocupacion_experiencias o
            ),
            '[]'::jsonb
          ) AS ocupacion_experiencias

        FROM prestador_propio p

        CROSS JOIN resumen_reservas rr
        CROSS JOIN resumen_experiencias re
        CROSS JOIN resumen_disponibilidad rd
        `,
        [
          idUsuario,
          periodo.fecha_desde,
          periodo.fecha_hasta,
        ],
      );

    if (resultado.rows.length === 0) {
      throw new NotFoundException(
        'No se encontro un emprendimiento aprobado para este usuario',
      );
    }

    return {
      periodo,
      ...resultado.rows[0],
      fecha_generacion: new Date().toISOString(),
    };
  }

  // Estadisticas globales del administrador.

  async obtenerEstadisticasAdmin(
    dto: FiltroEstadisticasDto,
  ) {
    const periodo = this.obtenerPeriodo(dto);

    const resultado = await this.databaseService.query(
      `
      WITH resumen_usuarios AS (
        SELECT
          COUNT(*)::integer AS usuarios_totales,
          COUNT(*) FILTER (
            WHERE activo = TRUE
          )::integer AS usuarios_activos,
          COUNT(*) FILTER (
            WHERE activo = FALSE
          )::integer AS usuarios_inactivos,
          COUNT(*) FILTER (
            WHERE rol = 'visitante'
          )::integer AS usuarios_visitantes,
          COUNT(*) FILTER (
            WHERE rol = 'prestador'
          )::integer AS usuarios_prestadores,
          COUNT(*) FILTER (
            WHERE rol = 'administrador'
          )::integer AS usuarios_administradores
        FROM usuarios
      ),

      resumen_prestadores AS (
        SELECT
          COUNT(*)::integer AS prestadores_totales,
          COUNT(*) FILTER (
            WHERE estado = 'pendiente'
          )::integer AS prestadores_pendientes,
          COUNT(*) FILTER (
            WHERE estado = 'aprobado'
          )::integer AS prestadores_aprobados,
          COUNT(*) FILTER (
            WHERE estado = 'rechazado'
          )::integer AS prestadores_rechazados,
          COUNT(*) FILTER (
            WHERE estado = 'suspendido'
          )::integer AS prestadores_suspendidos
        FROM prestadores
      ),

      resumen_rutas AS (
        SELECT
          COUNT(*)::integer AS rutas_totales,
          COUNT(*) FILTER (
            WHERE activo = TRUE
          )::integer AS rutas_activas,
          COUNT(*) FILTER (
            WHERE activo = FALSE
          )::integer AS rutas_inactivas
        FROM rutas
      ),

      resumen_puntos AS (
        SELECT
          COUNT(*)::integer AS puntos_totales,
          COUNT(*) FILTER (
            WHERE activo = TRUE
          )::integer AS puntos_activos
        FROM puntos_interes
      ),

      resumen_experiencias AS (
        SELECT
          COUNT(*)::integer AS experiencias_totales,
          COUNT(*) FILTER (
            WHERE activo = TRUE
          )::integer AS experiencias_activas,
          COUNT(*) FILTER (
            WHERE activo = FALSE
          )::integer AS experiencias_inactivas
        FROM experiencias
      ),

      horarios_periodo AS (
        SELECT *
        FROM disponibilidad
        WHERE fecha BETWEEN $1::date AND $2::date
      ),

      reservas_periodo AS (
        SELECT
          r.*,
          d.fecha,
          d.id_experiencia
        FROM reservas r
        INNER JOIN horarios_periodo d
          ON d.id_disponibilidad = r.id_disponibilidad
      ),

      resumen_reservas AS (
        SELECT
          COUNT(*)::integer AS total_reservas,

          COUNT(*) FILTER (
            WHERE estado = 'pendiente'
          )::integer AS reservas_pendientes,

          COUNT(*) FILTER (
            WHERE estado = 'confirmada'
          )::integer AS reservas_confirmadas,

          COUNT(*) FILTER (
            WHERE estado = 'completada'
          )::integer AS reservas_completadas,

          COUNT(*) FILTER (
            WHERE estado = 'cancelada'
          )::integer AS reservas_canceladas,

          COUNT(*) FILTER (
            WHERE estado = 'rechazada'
          )::integer AS reservas_rechazadas,

          COALESCE(
            SUM(cantidad_personas) FILTER (
              WHERE estado IN (
                'confirmada', 'completada'
              )
            ), 0
          )::bigint AS visitantes_confirmados,

          COALESCE(
            SUM(cantidad_personas) FILTER (
              WHERE estado = 'completada'
            ), 0
          )::bigint AS visitantes_completados,

          COALESCE(
            SUM(monto_total) FILTER (
              WHERE estado = 'pendiente'
            ), 0
          ) AS importe_pendiente,

          COALESCE(
            SUM(monto_total) FILTER (
              WHERE estado IN (
                'confirmada', 'completada'
              )
            ), 0
          ) AS importe_confirmado,

          COALESCE(
            SUM(monto_total) FILTER (
              WHERE estado = 'completada'
            ), 0
          ) AS importe_completado

        FROM reservas_periodo
      ),

      resumen_disponibilidad AS (
        SELECT
          COUNT(*)::integer AS horarios_totales,

          COUNT(*) FILTER (
            WHERE activo = TRUE
          )::integer AS horarios_activos,

          COUNT(*) FILTER (
            WHERE activo = FALSE
          )::integer AS horarios_inactivos,

          COALESCE(
            SUM(cupos_totales), 0
          )::bigint AS capacidad_total,

          COALESCE(
            SUM(cupos_disponibles), 0
          )::bigint AS cupos_disponibles,

          COALESCE(
            SUM(cupos_totales - cupos_disponibles), 0
          )::bigint AS cupos_comprometidos

        FROM horarios_periodo
      ),

      calendario AS (
        SELECT generate_series(
          $1::date,
          $2::date,
          INTERVAL '1 day'
        )::date AS fecha
      ),

      evolucion AS (
        SELECT
          c.fecha,

          COUNT(r.id_reserva)::integer AS reservas,

          COUNT(r.id_reserva) FILTER (
            WHERE r.estado = 'pendiente'
          )::integer AS pendientes,

          COUNT(r.id_reserva) FILTER (
            WHERE r.estado = 'confirmada'
          )::integer AS confirmadas,

          COUNT(r.id_reserva) FILTER (
            WHERE r.estado = 'completada'
          )::integer AS completadas,

          COALESCE(
            SUM(r.cantidad_personas) FILTER (
              WHERE r.estado IN (
                'confirmada', 'completada'
              )
            ), 0
          )::bigint AS visitantes,

          COALESCE(
            SUM(r.monto_total) FILTER (
              WHERE r.estado IN (
                'confirmada', 'completada'
              )
            ), 0
          ) AS importe_confirmado

        FROM calendario c
        LEFT JOIN reservas_periodo r
          ON r.fecha = c.fecha
        GROUP BY c.fecha
      ),

      ranking AS (
        SELECT
          e.id_experiencia::text AS id_experiencia,
          e.titulo,
          e.activo,
          p.nombre_comercial,

          COUNT(r.id_reserva)::integer
            AS reservas_totales,

          COUNT(r.id_reserva) FILTER (
            WHERE r.estado IN (
              'confirmada', 'completada'
            )
          )::integer AS reservas_confirmadas,

          COALESCE(
            SUM(r.cantidad_personas) FILTER (
              WHERE r.estado IN (
                'confirmada', 'completada'
              )
            ), 0
          )::bigint AS visitantes,

          COALESCE(
            SUM(r.monto_total) FILTER (
              WHERE r.estado IN (
                'confirmada', 'completada'
              )
            ), 0
          ) AS importe_confirmado

        FROM experiencias e

        INNER JOIN prestadores p
          ON p.id_prestador = e.id_prestador

        LEFT JOIN reservas_periodo r
          ON r.id_experiencia = e.id_experiencia

        GROUP BY
          e.id_experiencia,
          e.titulo,
          e.activo,
          p.nombre_comercial

        ORDER BY
          reservas_totales DESC,
          e.titulo,
          e.id_experiencia

        LIMIT 10
      ),

      ultimas_reservas AS (
        SELECT
          r.id_reserva::text AS id_reserva,
          e.titulo AS experiencia,
          p.nombre_comercial AS prestador,
          r.cantidad_personas,
          r.monto_total,
          r.estado,
          r.fecha_reserva,
          d.fecha AS fecha_experiencia

        FROM reservas r

        INNER JOIN disponibilidad d
          ON d.id_disponibilidad = r.id_disponibilidad

        INNER JOIN experiencias e
          ON e.id_experiencia = d.id_experiencia

        INNER JOIN prestadores p
          ON p.id_prestador = e.id_prestador

        ORDER BY
          r.fecha_reserva DESC,
          r.id_reserva DESC

        LIMIT 8
      ),

      solicitudes_recientes AS (
        SELECT
          id_prestador::text AS id_prestador,
          nombre_comercial,
          categoria,
          estado,
          fecha_registro

        FROM prestadores
        WHERE estado = 'pendiente'

        ORDER BY
          fecha_registro DESC,
          id_prestador DESC

        LIMIT 8
      )

      SELECT
        (
          to_jsonb(u) ||
          to_jsonb(p) ||
          to_jsonb(rt) ||
          to_jsonb(pi) ||
          to_jsonb(e) ||
          to_jsonb(r) ||
          to_jsonb(d) ||

          jsonb_build_object(
            'reservas_historicas',
              (SELECT COUNT(*) FROM reservas),

            'horarios_historicos',
              (SELECT COUNT(*) FROM disponibilidad),

            'ocupacion_porcentaje',
              COALESCE(
                ROUND(
                  100.0 * d.cupos_comprometidos /
                  NULLIF(d.capacidad_total, 0),
                  2
                ), 0
              ),

            'tasa_confirmacion',
              COALESCE(
                ROUND(
                  100.0 * (
                    r.reservas_confirmadas +
                    r.reservas_completadas
                  ) /
                  NULLIF(r.total_reservas, 0),
                  2
                ), 0
              ),

            'tasa_cancelacion',
              COALESCE(
                ROUND(
                  100.0 * r.reservas_canceladas /
                  NULLIF(r.total_reservas, 0),
                  2
                ), 0
              )
          )
        ) AS indicadores,

        jsonb_build_array(
          jsonb_build_object(
            'rol', 'visitante',
            'cantidad', u.usuarios_visitantes
          ),
          jsonb_build_object(
            'rol', 'prestador',
            'cantidad', u.usuarios_prestadores
          ),
          jsonb_build_object(
            'rol', 'administrador',
            'cantidad', u.usuarios_administradores
          )
        ) AS distribucion_usuarios,

        jsonb_build_array(
          jsonb_build_object(
            'estado', 'pendiente',
            'cantidad', p.prestadores_pendientes
          ),
          jsonb_build_object(
            'estado', 'aprobado',
            'cantidad', p.prestadores_aprobados
          ),
          jsonb_build_object(
            'estado', 'rechazado',
            'cantidad', p.prestadores_rechazados
          ),
          jsonb_build_object(
            'estado', 'suspendido',
            'cantidad', p.prestadores_suspendidos
          )
        ) AS distribucion_prestadores,

        jsonb_build_array(
          jsonb_build_object(
            'estado', 'pendiente',
            'cantidad', r.reservas_pendientes
          ),
          jsonb_build_object(
            'estado', 'confirmada',
            'cantidad', r.reservas_confirmadas
          ),
          jsonb_build_object(
            'estado', 'completada',
            'cantidad', r.reservas_completadas
          ),
          jsonb_build_object(
            'estado', 'cancelada',
            'cantidad', r.reservas_canceladas
          ),
          jsonb_build_object(
            'estado', 'rechazada',
            'cantidad', r.reservas_rechazadas
          )
        ) AS distribucion_reservas,

        COALESCE(
          (
            SELECT jsonb_agg(
              to_jsonb(ev) ORDER BY ev.fecha
            )
            FROM evolucion ev
          ),
          '[]'::jsonb
        ) AS evolucion_reservas,

        COALESCE(
          (
            SELECT jsonb_agg(
              to_jsonb(ra)
              ORDER BY
                ra.reservas_totales DESC,
                ra.titulo,
                ra.id_experiencia
            )
            FROM ranking ra
          ),
          '[]'::jsonb
        ) AS ranking_experiencias,

        COALESCE(
          (
            SELECT jsonb_agg(
              to_jsonb(ur)
              ORDER BY
                ur.fecha_reserva DESC,
                ur.id_reserva::bigint DESC
            )
            FROM ultimas_reservas ur
          ),
          '[]'::jsonb
        ) AS ultimas_reservas,

        COALESCE(
          (
            SELECT jsonb_agg(
              to_jsonb(sr)
              ORDER BY
                sr.fecha_registro DESC,
                sr.id_prestador::bigint DESC
            )
            FROM solicitudes_recientes sr
          ),
          '[]'::jsonb
        ) AS solicitudes_recientes

      FROM resumen_usuarios u

      CROSS JOIN resumen_prestadores p
      CROSS JOIN resumen_rutas rt
      CROSS JOIN resumen_puntos pi
      CROSS JOIN resumen_experiencias e
      CROSS JOIN resumen_reservas r
      CROSS JOIN resumen_disponibilidad d
      `,
      [
        periodo.fecha_desde,
        periodo.fecha_hasta,
      ],
    );

    return {
      periodo,
      ...resultado.rows[0],
      fecha_generacion: new Date().toISOString(),
    };
  }
}
