
const BASE_URL = 'http://127.0.0.1:3000/api';

const TOKEN_PRESTADOR = process.env.TEST_JWT_PRESTADOR;
const TOKEN_TURISTA = process.env.TEST_JWT_TURISTA;

const ID_DISPONIBILIDAD = '22';
const ID_EXPERIENCIA = '11';

if (!TOKEN_PRESTADOR || !TOKEN_TURISTA) {
    console.error('Faltan los tokens de autenticacion.');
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
        cupos_totales:
            datos.disponibilidad?.cupos_totales ?? null,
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
    console.log('PRUEBA DE CAPACIDAD Y RESERVA CONCURRENTE');
    console.log('========================================');

    const inicial = await consultarDisponibilidad();

    if (
        !inicial ||
        inicial.cupos_totales !== 8 ||
        inicial.cupos_disponibles !== 8
    ) {
        throw new Error(
            'La disponibilidad debe tener 8 cupos libres inicialmente.'
        );
    }

    console.log('Disponibilidad:', ID_DISPONIBILIDAD);
    console.log('Capacidad inicial:', inicial.cupos_totales);
    console.log('Cupos libres:', inicial.cupos_disponibles);
    console.log('Nueva capacidad solicitada: 3');
    console.log('Personas solicitadas en reserva: 5');

    const resultados = await Promise.all([
        solicitar(
            'Modificar capacidad',
            `/disponibilidad/${ID_DISPONIBILIDAD}`,
            'PATCH',
            TOKEN_PRESTADOR,
            {
                cupos_totales: 3,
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
                    'Prueba 89 - Capacidad y reserva concurrente',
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
    console.log('Capacidad final:', final.cupos_totales);
    console.log('Cupos disponibles:', final.cupos_disponibles);
    console.log('Cupos comprometidos:', comprometidos);

    const escenarioA =
        modificacion.http === 200 &&
        reserva.http === 409 &&
        final.cupos_totales === 3 &&
        final.cupos_disponibles === 3 &&
        comprometidos === 0;

    const escenarioB =
        modificacion.http === 409 &&
        reserva.http === 201 &&
        final.cupos_totales === 8 &&
        final.cupos_disponibles === 3 &&
        comprometidos === 5;

    if (escenarioA) {
        console.log('ESCENARIO A: Modificacion primero.');
        console.log('RESULTADO: PRUEBA SUPERADA');
    } else if (escenarioB) {
        console.log('ESCENARIO B: Reserva primero.');
        console.log('RESULTADO: PRUEBA SUPERADA');
        console.log('ID de reserva creada:', reserva.id_reserva);
    } else {
        console.error('RESULTADO: REQUIERE REVISION');
        process.exitCode = 1;
    }
}

ejecutar().catch((error) => {
    console.error('ERROR:', error.message);
    process.exitCode = 1;
});
