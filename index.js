
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const pool = require('./database');

const app = express();
const PUERTO = process.env.PORT || 3000;

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Ruta principal
app.get('/', function (req, res) {
    res.status(200).json({
        mensaje: 'API de Kirei Zen Beauty funcionando'
    });
});

// Prueba de conexión con PostgreSQL
app.get('/api/prueba-bd', async function (req, res) {
    try {
        const resultado = await pool.query(
            `SELECT current_database() AS base_datos,
                    current_schema() AS esquema,
                    NOW() AS hora`
        );

        res.status(200).json({
            conectado: true,
            mensaje: '¡Conexión exitosa a la base de datos de Kirei Zen!',
            baseDatos: resultado.rows[0].base_datos,
            esquema: resultado.rows[0].esquema,
            tiempoActual: resultado.rows[0].hora
        });

    } catch (error) {
        res.status(500).json({
            conectado: false,
            error: error.message
        });
    }
});

// Prueba temporal para revisar las columnas de servicios
app.get('/api/prueba-servicios', async function (req, res) {
    try {
        const resultado = await pool.query(
            'SELECT * FROM public.servicios LIMIT 1'
        );

        res.status(200).json({
            conectado: true,
            columnas: resultado.fields.map(campo => campo.name),
            datos: resultado.rows
        });

    } catch (error) {
        res.status(500).json({
            conectado: false,
            error: error.message
        });
    }
});

// Rutas de productos, usuarios, autenticación y servicios
app.use('/api/productos', require('./routes/producto.routes'));
app.use('/api/usuarios', require('./routes/usuario.routes'));
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/servicios', require('./routes/servicio.routes'));

// Inicio del servidor
app.listen(PUERTO, function () {
    console.log('Servidor escuchando en http://localhost:' + PUERTO);
});
