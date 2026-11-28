
const pool = require('../database');

class ServicioController {

    // GET: Consultar todos los servicios
    async obtenerServicios(req, res) {
        try {
            const resultado = await pool.query(
                `SELECT id_servicio, nombre, descripcion,
                        duracion_minutos, valor, estado
                 FROM public.servicios
                 ORDER BY id_servicio`
            );

            res.status(200).json(resultado.rows);

        } catch (error) {
            res.status(500).json({
                mensaje: 'Error al consultar los servicios',
                error: error.message
            });
        }
    }

    // POST: Registrar un servicio
    async crearServicio(req, res) {
        try {
            const {
                nombre,
                descripcion,
                duracion_minutos,
                valor,
                estado
            } = req.body;

            if (!nombre || duracion_minutos === undefined || valor === undefined) {
                return res.status(400).json({
                    mensaje: 'Faltan datos obligatorios: nombre, duracion_minutos y valor'
                });
            }

            const resultado = await pool.query(
                `INSERT INTO public.servicios
                    (nombre, descripcion, duracion_minutos, valor, estado)
                 VALUES ($1, $2, $3, $4, COALESCE($5, 'Activo'))
                 RETURNING *`,
                [nombre, descripcion, duracion_minutos, valor, estado]
            );

            res.status(201).json({
                mensaje: 'Servicio registrado correctamente',
                servicio: resultado.rows[0]
            });

        } catch (error) {
            res.status(500).json({
                mensaje: 'Error al registrar el servicio',
                error: error.message
            });
        }
    }

    // PUT: Actualizar un servicio
    async editarServicio(req, res) {
        try {
            const { id } = req.params;
            const {
                nombre,
                descripcion,
                duracion_minutos,
                valor,
                estado
            } = req.body;

            if (!nombre || duracion_minutos === undefined || valor === undefined) {
                return res.status(400).json({
                    mensaje: 'Faltan datos obligatorios: nombre, duracion_minutos y valor'
                });
            }

            const resultado = await pool.query(
                `UPDATE public.servicios
                 SET nombre = $1,
                     descripcion = $2,
                     duracion_minutos = $3,
                     valor = $4,
                     estado = COALESCE($5, estado)
                 WHERE id_servicio = $6
                 RETURNING *`,
                [nombre, descripcion, duracion_minutos, valor, estado, id]
            );

            if (resultado.rowCount === 0) {
                return res.status(404).json({
                    mensaje: 'Servicio no encontrado'
                });
            }

            res.status(200).json({
                mensaje: 'Servicio actualizado correctamente',
                servicio: resultado.rows[0]
            });

        } catch (error) {
            res.status(500).json({
                mensaje: 'Error al actualizar el servicio',
                error: error.message
            });
        }
    }

    // DELETE: Eliminar un servicio
    async eliminarServicio(req, res) {
        try {
            const { id } = req.params;

            const resultado = await pool.query(
                `DELETE FROM public.servicios
                 WHERE id_servicio = $1
                 RETURNING id_servicio`,
                [id]
            );

            if (resultado.rowCount === 0) {
                return res.status(404).json({
                    mensaje: 'Servicio no encontrado'
                });
            }

            res.status(200).json({
                mensaje: 'Servicio eliminado correctamente',
                id_servicio: resultado.rows[0].id_servicio
            });

        } catch (error) {
            if (error.code === '23503') {
                return res.status(409).json({
                    mensaje: 'No se puede eliminar el servicio porque está relacionado con otros registros'
                });
            }

            res.status(500).json({
                mensaje: 'Error al eliminar el servicio',
                error: error.message
            });
        }
    }

}

// Exportar el controlador
module.exports = new ServicioController();


