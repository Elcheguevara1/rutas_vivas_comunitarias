
const BASE_URL = 'http://127.0.0.1:3000/api';
const TOKEN = process.env.TEST_JWT;

const ID_RESERVA = '15';
const ID_DISPONIBILIDAD = '22';
const ID_EXPERIENCIA = '11';

if (!TOKEN) {
    console.error('No se encontro la variable TEST_JWT.');
    process.exit(1);
}

async function consultarReserva() {
    const respuesta = await fetch(
        `${BASE_URL}/reservas/${ID_RESERVA}`,
        {
            headers: {
                Authorization: `Bearer ${TOKEN}`,
            },
            signal: AbortSignal.timeout(15000),
        }
    );

    if (!respuesta.ok) {
        throw new Error(
            `No se pudo consultar la reserva: HTTP ${respuesta.status}`
        );
    }

    const datos = await respuesta.json();

    return datos.reserva ?? datos;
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
            'No se pudo consultar la disponibilidad.'
        );
    }

    const datos = await respuesta.json();

    return datos.disponibilidad.find(
        (item) => item.id_disponibilidad === ID_DISPONIBILIDAD
    );
}

async function cancelarReserva(nombre) {
    const inicio = performance.now();

    try {
        const respuesta = await fetch(
            `${BASE_URL}/reservas/${ID_RESERVA}/cancelar`,
            {
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${TOKEN}`,
                },
                signal: AbortSignal.timeout(15000),
            }
        );

        const datos = await respuesta.json();

        return {
            solicitud: nombre,
            http: respuesta.status,
            exitosa: respuesta.ok,
            tiempo_ms: Math.round(performance.now() - inicio),
            estado: datos.reserva?.estado ?? null,
            cupos_disponibles:
                datos.disponibilidad?.cupos_disponibles ?? null,
            mensaje: datos.mensaje ?? datos.message,
        };
    } catch (error) {
        return {
            solicitud: nombre,
            http: null,
            exitosa: false,
            mensaje: error.message,
        };
    }
}

async function ejecutar() {
    console.log('========================================');
    console.log('PRUEBA DE CANCELACION CONCURRENTE');
    console.log('========================================');

    const reservaInicial = await consultarReserva();
    const horarioInicial = await consultarDisponibilidad();

    if (
        reservaInicial.estado !== 'pendiente' ||
        String(reservaInicial.id_disponibilidad) !== ID_DISPONIBILIDAD ||
        Number(reservaInicial.cantidad_personas) !== 5 ||
        horarioInicial?.cupos_totales !== 8 ||
        horarioInicial?.cupos_disponibles !== 3
    ) {
        throw new Error(
            'No se cumplen las condiciones iniciales de la prueba.'
        );
    }

    console.log('ID de reserva:', ID_RESERVA);
    console.log('Estado inicial:', reservaInicial.estado);
    console.log('Cupos iniciales:', horarioInicial.cupos_disponibles);
    console.log('Personas reservadas:', reservaInicial.cantidad_personas);

    const resultados = await Promise.all([
        cancelarReserva('Cancelacion A'),
        cancelarReserva('Cancelacion B'),
    ]);

    console.table(resultados);

    const exitosas = resultados.filter(
        (item) => item.http === 200
    );

    const conflictos = resultados.filter(
        (item) => item.http === 409
    );

    const reservaFinal = await consultarReserva();
    const horarioFinal = await consultarDisponibilidad();

    console.log('Cancelaciones exitosas:', exitosas.length);
    console.log('Solicitudes rechazadas:', conflictos.length);
    console.log('Estado final:', reservaFinal.estado);
    console.log('Cupos finales:', horarioFinal?.cupos_disponibles);

    const pruebaCorrecta =
        exitosas.length === 1 &&
        conflictos.length === 1 &&
        reservaFinal.estado === 'cancelada' &&
        horarioFinal?.cupos_disponibles === 8;

    if (pruebaCorrecta) {
        console.log('RESULTADO: PRUEBA SUPERADA');
        console.log('Los cupos se restituyeron una sola vez.');
    } else {
        console.error('RESULTADO: REQUIERE REVISION');
        process.exitCode = 1;
    }
}

ejecutar().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});
