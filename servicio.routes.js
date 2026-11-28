
const express = require('express');
const router = express.Router();

const servicioController = require('../controllers/servicio.controller');

// GET: Consultar servicios
router.get('/', servicioController.obtenerServicios);

// POST: Registrar un servicio
router.post('/', servicioController.crearServicio);

// PUT: Actualizar un servicio
router.put('/:id', servicioController.editarServicio);

// DELETE: Eliminar un servicio
router.delete('/:id', servicioController.eliminarServicio);

module.exports = router;

