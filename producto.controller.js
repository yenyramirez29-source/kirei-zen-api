const pool = require('../database');

class ProductoController {

    // GET /api/productos -> Consultar todos los productos
    async obtenerProductos(req, res) {
        try {
            const resultado = await pool.query(
                `SELECT p.id_producto, p.nombre, p.descripcion, p.marca, p.origen,
                        p.precio, p.stock, p.imagen_url, p.estado,
                        c.nombre AS categoria
                 FROM productos p
                 JOIN categorias c ON c.id_categoria = p.id_categoria
                 ORDER BY p.id_producto`
            );
            res.status(200).json(resultado.rows);
        } catch (error) {
            res.status(500).json({ status: 'Error al consultar productos', error: error.message });
        }
    }

    // POST /api/productos -> Crear un producto
    async crearProducto(req, res) {
        try {
            const { id_categoria, nombre, descripcion, marca, origen, precio, stock, imagen_url } = req.body;

            if (!id_categoria || !nombre || precio === undefined) {
                return res.status(400).json({
                    status: 'Faltan datos obligatorios: id_categoria, nombre y precio'
                });
            }

            const resultado = await pool.query(
                `INSERT INTO productos
                    (id_categoria, nombre, descripcion, marca, origen, precio, stock, imagen_url)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                 RETURNING *`,
                [id_categoria, nombre, descripcion, marca, origen, precio, stock || 0, imagen_url]
            );

            res.status(201).json({
                status: 'Producto guardado exitosamente',
                producto: resultado.rows[0]
            });
        } catch (error) {
            if (error.code === '23503') {
                return res.status(400).json({ status: 'La categoria indicada no existe' });
            }
            res.status(500).json({ status: 'Error al crear el producto', error: error.message });
        }
    }

    // PUT /api/productos/:id -> Actualizar un producto
    async editarProducto(req, res) {
        try {
            const { id } = req.params;
            const { id_categoria, nombre, descripcion, marca, origen, precio, stock, imagen_url, estado } = req.body;

            if (!id_categoria || !nombre || precio === undefined) {
                return res.status(400).json({
                    status: 'Faltan datos obligatorios: id_categoria, nombre y precio'
                });
            }

            const resultado = await pool.query(
                `UPDATE productos
                 SET id_categoria = $1, nombre = $2, descripcion = $3, marca = $4,
                     origen = $5, precio = $6, stock = $7, imagen_url = $8,
                     estado = COALESCE($9, estado)
                 WHERE id_producto = $10
                 RETURNING *`,
                [id_categoria, nombre, descripcion, marca, origen, precio, stock || 0, imagen_url, estado, id]
            );

            if (resultado.rowCount === 0) {
                return res.status(404).json({ status: 'Producto no encontrado' });
            }

            res.status(200).json({
                status: 'Producto actualizado correctamente',
                producto: resultado.rows[0]
            });
        } catch (error) {
            if (error.code === '23503') {
                return res.status(400).json({ status: 'La categoria indicada no existe' });
            }
            res.status(500).json({ status: 'Error al actualizar el producto', error: error.message });
        }
    }

    // DELETE /api/productos/:id -> Eliminar un producto
    async eliminarProducto(req, res) {
        try {
            const { id } = req.params;

            const resultado = await pool.query(
                'DELETE FROM productos WHERE id_producto = $1 RETURNING *',
                [id]
            );

            if (resultado.rowCount === 0) {
                return res.status(404).json({ status: 'Producto no encontrado' });
            }

            res.status(200).json({ status: 'Producto eliminado correctamente' });
        } catch (error) {
            if (error.code === '23503') {
                return res.status(409).json({ status: 'No se puede eliminar: el producto tiene pedidos asociados' });
            }
            res.status(500).json({ status: 'Error al eliminar el producto', error: error.message });
        }
    }
}

module.exports = new ProductoController();
