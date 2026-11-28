const pool = require('../database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

class AuthController {

    // POST /api/auth/login -> Iniciar sesión
    async iniciarSesion(req, res) {
        try {
            const { correo, password } = req.body;

            if (!correo || !password) {
                return res.status(400).json({
                    mensaje: 'Debes ingresar el correo y la contraseña'
                });
            }

            const resultado = await pool.query(
                `SELECT id_cliente, nombres, apellidos, correo,
                        password, rol
                 FROM clientes
                 WHERE correo = $1`,
                [correo]
            );

            if (resultado.rows.length === 0) {
                return res.status(401).json({
                    mensaje: 'Correo o contraseña incorrectos'
                });
            }

            const usuario = resultado.rows[0];

            const passwordValida = await bcrypt.compare(
                password,
                usuario.password
            );

            if (!passwordValida) {
                return res.status(401).json({
                    mensaje: 'Correo o contraseña incorrectos'
                });
            }

            const token = jwt.sign(
                {
                    id: usuario.id_cliente,
                    correo: usuario.correo,
                    rol: usuario.rol
                },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );

            res.status(200).json({
                mensaje: 'Inicio de sesión exitoso',
                token: token,
                usuario: {
                    id: usuario.id_cliente,
                    nombres: usuario.nombres,
                    apellidos: usuario.apellidos,
                    correo: usuario.correo,
                    rol: usuario.rol
                }
            });

        } catch (error) {
            res.status(500).json({
                mensaje: 'Error al iniciar sesión',
                error: error.message
            });
        }
    }
}

module.exports = new AuthController();