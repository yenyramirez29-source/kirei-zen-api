const express = require('express');
const router = express.Router();
const productoController = require('../controllers/producto.controller');

// GET /api/productos
router.get('/', productoController.obtenerProductos);

// POST /api/productos
router.post('/', productoController.crearProducto);

module.exports = router;


router.post('/', productoController.crearProducto);


// PUT /api/productos/:id
router.put('/:id', productoController.editarProducto);

// DELETE /api/productos/:id
router.delete('/:id', productoController.eliminarProducto);