const express = require('express');
const router = express.Router();
const partsController = require('../controllers/partsController');

// GET all parts with optional filtering
router.get('/', partsController.getAllParts);

// GET a single part by partNo
router.get('/:partNo', partsController.getPartByPartNo);

// POST create a new part
router.post('/', partsController.createPart);

// PUT update a part
router.put('/:partNo', partsController.updatePart);

// DELETE a part
router.delete('/:partNo', partsController.deletePart);

module.exports = router;