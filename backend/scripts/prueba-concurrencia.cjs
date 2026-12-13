
const BASE_URL = 'http://127.0.0.1:3000/api';
const TOKEN = process.env.TEST_JWT;

const ID_DISPONIBILIDAD = '22';
const CANTIDAD_PERSONAS = 5;

if (!TOKEN) {
    console.error('No se encontro la variable TEST_JWT.');
    process.exit(1);
}

async function crearReserva(nombre) {
    const inicio = performance.now();

    try {
        const respuesta = await fetch(`${BASE_URL}/reservas`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${TOKEN}`,
            },
            body: JSON.stringify({
                id_disponibilidad: ID_DISPONIBILIDAD,
                cantidad_personas: CANTIDAD_PERSONAS,
                observaciones: `Prueba de concurrencia - ${nombre}`,
            }),
            signal: AbortSignal.timeout(15000),
        });

        const datos = await respuesta.json();

        return {
            solicitud: nombre,
            http: respuesta.status,
            exitosa: respuesta.ok,
            tiempo_ms: Math.round(performance.now() - inicio),
            id_reserva: datos.reserva?.id_reserva ?? null,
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
    console.log('====================================');
    console.log('PRUEBA DE CONCURRENCIA DE RESERVAS');
    console.log('====================================');

    const consulta = await fetch(
        `${BASE_URL}/experiencias/11/disponibilidad`
    );

    if (!consulta.ok) {
        throw new Error('No se pudo consultar la disponibilidad.');
    }

    const datos = await consulta.json();

    const horario = datos.disponibilidad.find(
        (item) => item.id_disponibilidad === ID_DISPONIBILIDAD
    );

    if (!horario || horario.cupos_disponibles !== 8) {
        throw new Error(
            'La prueba requiere exactamente 8 cupos disponibles.'
        );
    }

    console.log('Cupos iniciales: 8');
    console.log('Solicitudes simultaneas: 2');
    console.log('Personas por solicitud: 5');
    console.log('Demanda total: 10');

    const resultados = await Promise.all([
        crearReserva('Solicitud A'),
        crearReserva('Solicitud B'),
    ]);

    console.table(resultados);

    const exitosas = resultados.filter(
        (r) => r.http === 201
    );

    const conflictos = resultados.filter(
        (r) => r.http === 409
    );

    const consultaFinal = await fetch(
        `${BASE_URL}/experiencias/11/disponibilidad`
    );

    if (!consultaFinal.ok) {
        throw new Error('No se pudo verificar la disponibilidad final.');
    }

    const datosFinales = await consultaFinal.json();

    const horarioFinal = datosFinales.disponibilidad.find(
        (item) => item.id_disponibilidad === ID_DISPONIBILIDAD
    );

    console.log('Reservas aceptadas:', exitosas.length);
    console.log('Solicitudes rechazadas:', conflictos.length);
    console.log(
        'Cupos finales:',
        horarioFinal?.cupos_disponibles
    );

    const pruebaCorrecta =
        exitosas.length === 1 &&
        conflictos.length === 1 &&
        horarioFinal?.cupos_disponibles === 3;

    if (pruebaCorrecta) {
        console.log('RESULTADO: PRUEBA SUPERADA');
        console.log(
            'ID de reserva creada:',
            exitosas[0].id_reserva
        );
    } else {
        console.error('RESULTADO: REQUIERE REVISION');
        process.exitCode = 1;
    }
}

ejecutar().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});
