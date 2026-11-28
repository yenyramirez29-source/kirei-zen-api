const pool = require('../database');
const bcrypt = require('bcryptjs');

class UsuarioController {

    // GET /api/usuarios -> Consultar todos los usuarios
    async obtenerUsuarios(req, res) {
        try {
            const resultado = await pool.query(
                `SELECT id_cliente, nombres, apellidos, correo, telefono,
                        departamento, ciudad, direccion_entrega, fecha_registro, rol
                 FROM clientes
                 ORDER BY id_cliente`
            );
            res.status(200).json(resultado.rows);
        } catch (error) {
            res.status(500).json({ status: 'Error al consultar usuarios', error: error.message });
        }
    }

    // POST /api/usuarios -> Crear un usuario
    async crearUsuario(req, res) {
        try {
            const { nombres, apellidos, correo, password, telefono, departamento, ciudad, direccion_entrega, rol } = req.body;

            if (!nombres || !apellidos || !correo || !password) {
                return res.status(400).json({
                    status: 'Faltan datos obligatorios: nombres, apellidos, correo y password'
                });
            }

            if (password.length < 6) {
                return res.status(400).json({ status: 'La password debe tener al menos 6 caracteres' });
            }

            const passwordCifrada = await bcrypt.hash(password, 10);

            const resultado = await pool.query(
                `INSERT INTO clientes
                    (nombres, apellidos, correo, password, telefono, departamento, ciudad, direccion_entrega, rol)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, COALESCE($9, 'cliente'))
                 RETURNING id_cliente, nombres, apellidos, correo, telefono,
                           departamento, ciudad, direccion_entrega, fecha_registro, rol`,
                [nombres, apellidos, correo, passwordCifrada, telefono, departamento, ciudad, direccion_entrega, rol]
            );

            res.status(201).json({
                status: 'Usuario guardado exitosamente',
                usuario: resultado.rows[0]
            });
        } catch (error) {
            if (error.code === '23505') {
                return res.status(409).json({ status: 'Ese correo ya esta registrado' });
            }
            res.status(500).json({ status: 'Error al crear el usuario', error: error.message });
        }
    }

    // PUT /api/usuarios/:id -> Actualizar un usuario
    async editarUsuario(req, res) {
        try {
            const { id } = req.params;
            const { nombres, apellidos, correo, password, telefono, departamento, ciudad, direccion_entrega, rol } = req.body;

            if (!nombres || !apellidos || !correo) {
                return res.status(400).json({
                    status: 'Faltan datos obligatorios: nombres, apellidos y correo'
                });
            }

            let passwordCifrada = null;
            if (password) {
                if (password.length < 6) {
                    return res.status(400).json({ status: 'La password debe tener al menos 6 caracteres' });
                }
                passwordCifrada = await bcrypt.hash(password, 10);
            }

            const resultado = await pool.query(
                `UPDATE clientes
                 SET nombres = $1, apellidos = $2, correo = $3, telefono = $4,
                     departamento = $5, ciudad = $6, direccion_entrega = $7,
                     rol = COALESCE($8, rol),
                     password = COALESCE($9, password)
                 WHERE id_cliente = $10
                 RETURNING id_cliente, nombres, apellidos, correo, telefono,
                           departamento, ciudad, direccion_entrega, fecha_registro, rol`,
                [nombres, apellidos, correo, telefono, departamento, ciudad, direccion_entrega, rol, passwordCifrada, id]
            );

            if (resultado.rowCount === 0) {
                return res.status(404).json({ status: 'Usuario no encontrado' });
            }

            res.status(200).json({
                status: 'Usuario actualizado correctamente',
                usuario: resultado.rows[0]
            });
        } catch (error) {
            if (error.code === '23505') {
                return res.status(409).json({ status: 'Ese correo ya esta registrado' });
            }
            res.status(500).json({ status: 'Error al actualizar el usuario', error: error.message });
        }
    }

    // DELETE /api/usuarios/:id -> Eliminar un usuario
    async eliminarUsuario(req, res) {
        try {
            const { id } = req.params;

            const resultado = await pool.query(
                'DELETE FROM clientes WHERE id_cliente = $1 RETURNING id_cliente',
                [id]
            );

            if (resultado.rowCount === 0) {
                return res.status(404).json({ status: 'Usuario no encontrado' });
            }

            res.status(200).json({ status: 'Usuario eliminado correctamente' });
        } catch (error) {
            if (error.code === '23503') {
                return res.status(409).json({ status: 'No se puede eliminar: el usuario tiene pedidos asociados' });
            }
            res.status(500).json({ status: 'Error al eliminar el usuario', error: error.message });
        }
    }
}

module.exports = new UsuarioController();
