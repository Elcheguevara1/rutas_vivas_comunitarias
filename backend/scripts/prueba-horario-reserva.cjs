
const BASE_URL = 'http://127.0.0.1:3000/api';

const TOKEN_PRESTADOR = process.env.TEST_JWT_PRESTADOR;
const TOKEN_TURISTA = process.env.TEST_JWT_TURISTA;

const ID_DISPONIBILIDAD = process.env.TEST_ID_DISPONIBILIDAD;
const ID_EXPERIENCIA = '11';

if (!TOKEN_PRESTADOR || !TOKEN_TURISTA || !ID_DISPONIBILIDAD) {
    console.error('Faltan variables de entorno para la prueba.');
    process.exit(1);
}

async function solicitar(nombre, ruta, metodo, token, body) {
    const inicio = performance.now();

    const respuesta = await fetch(`${BASE_URL}${ruta}`, {
        method: metodo,
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(15000),
    });

    const datos = await respuesta.json();

    return {
        operacion: nombre,
        http: respuesta.status,
        exitosa: respuesta.ok,
        tiempo_ms: Math.round(performance.now() - inicio),
        id_reserva: datos.reserva?.id_reserva ?? null,
        hora_inicio: datos.disponibilidad?.hora_inicio ?? null,
        cupos_disponibles:
            datos.disponibilidad?.cupos_disponibles ?? null,
        mensaje: datos.mensaje ?? datos.message,
    };
}

async function consultarDisponibilidad() {
    const respuesta = await fetch(
        `${BASE_URL}/experiencias/${ID_EXPERIENCIA}/disponibilidad`,
        {
            signal: AbortSignal.timeout(15000),
        }
    );

    if (!respuesta.ok) {
        throw new Error(
            `Error consultando disponibilidad: HTTP ${respuesta.status}`
        );
    }

    const datos = await respuesta.json();

    return datos.disponibilidad.find(
        (item) =>
            String(item.id_disponibilidad) === ID_DISPONIBILIDAD
    );
}

async function ejecutar() {
    console.log('========================================');
    console.log('PRUEBA DE HORARIO Y RESERVA CONCURRENTE');
    console.log('========================================');

    const inicial = await consultarDisponibilidad();

    if (
        !inicial ||
        inicial.cupos_totales !== 8 ||
        inicial.cupos_disponibles !== 8 ||
        inicial.hora_inicio !== '09:00' ||
        inicial.hora_fin !== '11:30'
    ) {
        throw new Error(
            'No se cumplen las condiciones iniciales.'
        );
    }

    console.log('Disponibilidad:', ID_DISPONIBILIDAD);
    console.log('Horario inicial: 09:00 - 11:30');
    console.log('Horario solicitado: 10:00 - 12:30');
    console.log('Cupos iniciales: 8');
    console.log('Personas solicitadas: 5');

    const resultados = await Promise.all([
        solicitar(
            'Modificar horario',
            `/disponibilidad/${ID_DISPONIBILIDAD}`,
            'PATCH',
            TOKEN_PRESTADOR,
            {
                hora_inicio: '10:00',
                hora_fin: '12:30',
            }
        ),

        solicitar(
            'Registrar reserva',
            '/reservas',
            'POST',
            TOKEN_TURISTA,
            {
                id_disponibilidad: ID_DISPONIBILIDAD,
                cantidad_personas: 5,
                observaciones:
                    'Prueba 90 - Horario y reserva concurrente',
            }
        ),
    ]);

    console.table(resultados);

    const modificacion = resultados[0];
    const reserva = resultados[1];

    const final = await consultarDisponibilidad();

    if (!final) {
        throw new Error(
            'No se encontro la disponibilidad final.'
        );
    }

    const comprometidos =
        final.cupos_totales - final.cupos_disponibles;

    console.log('----------------------------------------');
    console.log('Hora inicial definitiva:', final.hora_inicio);
    console.log('Hora final definitiva:', final.hora_fin);
    console.log('Capacidad total:', final.cupos_totales);
    console.log('Cupos disponibles:', final.cupos_disponibles);
    console.log('Cupos comprometidos:', comprometidos);

    const integridadCorrecta =
        final.cupos_totales === 8 &&
        final.cupos_disponibles === 3 &&
        comprometidos === 5 &&
        reserva.http === 201 &&
        Boolean(reserva.id_reserva);

    const escenarioA =
        integridadCorrecta &&
        modificacion.http === 200 &&
        final.hora_inicio === '10:00' &&
        final.hora_fin === '12:30';

    const escenarioB =
        integridadCorrecta &&
        modificacion.http === 409 &&
        final.hora_inicio === '09:00' &&
        final.hora_fin === '11:30';

    if (escenarioA) {
        console.log('ESCENARIO A: Modificacion primero.');
        console.log('RESULTADO: PRUEBA SUPERADA');
    } else if (escenarioB) {
        console.log('ESCENARIO B: Reserva primero.');
        console.log('RESULTADO: PRUEBA SUPERADA');
    } else {
        console.error('RESULTADO: REQUIERE REVISION');
        process.exitCode = 1;
    }

    console.log('ID de reserva creada:', reserva.id_reserva);
}

ejecutar().catch((error) => {
    console.error('ERROR:', error.message);
    process.exitCode = 1;
});
