const express = require('express');
const router = express.Router();
const bomController = require('../controllers/bomController');

// GET BOM breakdown for an assembly part
router.get('/:assemblyPartNo', bomController.getBOMBreakdown);

module.exports = router;