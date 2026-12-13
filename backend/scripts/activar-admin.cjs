const { Client } = require('pg');

let hash = '';

process.stdin.setEncoding('utf8');

process.stdin.on('data', (fragmento) => {
    hash += fragmento;
});

process.stdin.on('end', async () => {

    hash = hash.trim();

    // Validar el formato bcrypt
    const formatoValido =
        /^\$2[ab]\$12\$[./A-Za-z0-9]{53}$/.test(hash);

    if (!formatoValido) {
        console.error('ERROR: Hash bcrypt incorrecto.');
        process.exitCode = 1;
        return;
    }

    // Conexion con PostgreSQL
    const client = new Client({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD
    });

    try {

        await client.connect();

        console.log('Conexion con PostgreSQL: OK');

        const resultado = await client.query(
            `UPDATE usuarios
             SET password_hash = $1,
                 activo = TRUE
             WHERE id_usuario = 1
             AND rol = $2
             AND correo = $3
             RETURNING
                 id_usuario,
                 correo,
                 rol,
                 activo,
                 LENGTH(password_hash) AS longitud_hash`,
            [
                hash,
                'administrador',
                'admin@rutasvivas.example'
            ]
        );

        if (resultado.rowCount !== 1) {
            throw new Error(
                'No se encontro la cuenta administrativa.'
            );
        }

        console.table(resultado.rows);

        console.log('Registros actualizados:', resultado.rowCount);
        console.log('Administrador activado correctamente.');

    } catch (error) {

        console.error('ERROR:', error.message);
        process.exitCode = 1;

    } finally {

        await client.end();

    }
});