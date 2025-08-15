const { Part, AssemblyBOMItem } = require('../models');
const { Op } = require('sequelize');

/**
 * Get all parts with optional filtering by search term and part type
 * 
 * @route GET /api/parts
 * @param {Object} req - Express request object
 * @param {Object} req.query - Query parameters
 * @param {string} [req.query.search] - Optional search term to filter parts by part number
 * @param {string} [req.query.partType] - Optional part type filter ('CTL' or 'Assembly')
 * @param {Object} res - Express response object
 * @returns {Object[]} Array of parts matching the filter criteria
 */
exports.getAllParts = async (req, res) => {
  try {
    const { search, partType } = req.query;
    
    // Build filter conditions
    const whereConditions = {};
    
    // Add part type filter if provided
    if (partType && ['CTL', 'Assembly'].includes(partType)) {
      whereConditions.partType = partType;
    }
    
    // Add search filter if provided
    if (search) {
      whereConditions.partNo = {
        [Op.iLike]: `%${search}%`
      };
    }
    
    const parts = await Part.findAll({
      where: whereConditions,
      order: [['partNo', 'ASC']]
    });
    
    res.status(200).json(parts);
  } catch (error) {
    console.error('Error fetching parts:', error);
    res.status(500).json({ message: 'Error fetching parts', error: error.message });
  }
};

/**
 * Get a single part by its part number
 * 
 * For assembly parts, this also retrieves the associated BOM items.
 * 
 * @route GET /api/parts/:partNo
 * @param {Object} req - Express request object
 * @param {Object} req.params - URL parameters
 * @param {string} req.params.partNo - Part number to retrieve
 * @param {Object} res - Express response object
 * @returns {Object} Part details with BOM items for assemblies
 */
exports.getPartByPartNo = async (req, res) => {
  try {
    const { partNo } = req.params;
    
    const part = await Part.findByPk(partNo);
    
    if (!part) {
      return res.status(404).json({ message: `Part with partNo ${partNo} not found` });
    }
    
    // If it's an assembly, include its BOM items
    if (part.partType === 'Assembly') {
      const bomItems = await AssemblyBOMItem.findAll({
        where: { parentPartNo: partNo },
        include: [{ model: Part, as: 'child' }]
      });
      
      return res.status(200).json({
        ...part.toJSON(),
        bomItems: bomItems
      });
    }
    
    res.status(200).json(part);
  } catch (error) {
    console.error('Error fetching part:', error);
    res.status(500).json({ message: 'Error fetching part', error: error.message });
  }
};

/**
 * Create a new part with optional BOM items for assembly parts
 * 
 * @route POST /api/parts
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body containing part data
 * @param {string} req.body.partNo - Unique part number
 * @param {string} req.body.description - Part description
 * @param {string} [req.body.section] - Section specification (optional)
 * @param {number} [req.body.thickness] - Material thickness (optional)
 * @param {number} [req.body.cutLengthMm] - Cut length in mm (optional)
 * @param {string} req.body.partType - Part type ('CTL' or 'Assembly')
 * @param {number} [req.body.weight] - Part weight (optional)
 * @param {Object[]} [req.body.bomItems] - BOM items for assembly parts
 * @param {Object} res - Express response object
 * @returns {Object} Created part data
 */
exports.createPart = async (req, res) => {
  try {
    const { partNo, description, section, thickness, cutLengthMm, partType, weight, bomItems } = req.body;
    
    // Validate required fields
    if (!partNo || !description || !partType) {
      return res.status(400).json({ message: 'partNo, description, and partType are required' });
    }
    
    // Validate part type
    if (!['CTL', 'Assembly'].includes(partType)) {
      return res.status(400).json({ message: 'partType must be either "CTL" or "Assembly"' });
    }
    
    // Check if part already exists
    const existingPart = await Part.findByPk(partNo);
    if (existingPart) {
      return res.status(409).json({ message: `Part with partNo ${partNo} already exists` });
    }
    
    // Create the part
    const newPart = await Part.create({
      partNo,
      description,
      section,
      thickness,
      cutLengthMm,
      partType,
      weight
    });
    
    // If it's an assembly and BOM items are provided, create them
    if (partType === 'Assembly' && bomItems && bomItems.length > 0) {
      // Validate BOM items
      for (const item of bomItems) {
        if (!item.childPartNo || !item.quantity || item.quantity < 1) {
          return res.status(400).json({ 
            message: 'Each BOM item must have a childPartNo and a positive quantity' 
          });
        }
        
        // Check if child part exists
        const childPart = await Part.findByPk(item.childPartNo);
        if (!childPart) {
          return res.status(404).json({ 
            message: `Child part with partNo ${item.childPartNo} not found` 
          });
        }
      }
      
      // Create BOM items
      const bomItemsToCreate = bomItems.map(item => ({
        parentPartNo: partNo,
        childPartNo: item.childPartNo,
        quantity: item.quantity
      }));
      
      await AssemblyBOMItem.bulkCreate(bomItemsToCreate);
    }
    
    res.status(201).json(newPart);
  } catch (error) {
    console.error('Error creating part:', error);
    res.status(500).json({ message: 'Error creating part', error: error.message });
  }
};

/**
 * Update an existing part and its BOM items (for assembly parts)
 * 
 * @route PUT /api/parts/:partNo
 * @param {Object} req - Express request object
 * @param {Object} req.params - URL parameters
 * @param {string} req.params.partNo - Part number to update
 * @param {Object} req.body - Request body with updated part data
 * @param {string} [req.body.description] - Updated part description
 * @param {string} [req.body.section] - Updated section specification
 * @param {number} [req.body.thickness] - Updated material thickness
 * @param {number} [req.body.cutLengthMm] - Updated cut length in mm
 * @param {number} [req.body.weight] - Updated part weight
 * @param {Object[]} [req.body.bomItems] - Updated BOM items for assembly parts
 * @param {Object} res - Express response object
 * @returns {Object} Updated part data with BOM items for assemblies
 */
exports.updatePart = async (req, res) => {
  try {
    const { partNo } = req.params;
    const { description, section, thickness, cutLengthMm, weight, bomItems } = req.body;
    
    // Find the part
    const part = await Part.findByPk(partNo);
    if (!part) {
      return res.status(404).json({ message: `Part with partNo ${partNo} not found` });
    }
    
    // Update part details
    await part.update({
      description: description || part.description,
      section: section !== undefined ? section : part.section,
      thickness: thickness !== undefined ? thickness : part.thickness,
      cutLengthMm: cutLengthMm !== undefined ? cutLengthMm : part.cutLengthMm,
      weight: weight !== undefined ? weight : part.weight
    });
    
    // If it's an assembly and BOM items are provided, update them
    if (part.partType === 'Assembly' && bomItems) {
      // Delete existing BOM items
      await AssemblyBOMItem.destroy({
        where: { parentPartNo: partNo }
      });
      
      // Create new BOM items if provided
      if (bomItems.length > 0) {
        // Validate BOM items
        for (const item of bomItems) {
          if (!item.childPartNo || !item.quantity || item.quantity < 1) {
            return res.status(400).json({ 
              message: 'Each BOM item must have a childPartNo and a positive quantity' 
            });
          }
          
          // Check if child part exists
          const childPart = await Part.findByPk(item.childPartNo);
          if (!childPart) {
            return res.status(404).json({ 
              message: `Child part with partNo ${item.childPartNo} not found` 
            });
          }
        }
        
        // Create BOM items
        const bomItemsToCreate = bomItems.map(item => ({
          parentPartNo: partNo,
          childPartNo: item.childPartNo,
          quantity: item.quantity
        }));
        
        await AssemblyBOMItem.bulkCreate(bomItemsToCreate);
      }
    }
    
    // Get updated part with BOM items if it's an assembly
    const updatedPart = await Part.findByPk(partNo);
    if (updatedPart.partType === 'Assembly') {
      const updatedBomItems = await AssemblyBOMItem.findAll({
        where: { parentPartNo: partNo },
        include: [{ model: Part, as: 'child' }]
      });
      
      return res.status(200).json({
        ...updatedPart.toJSON(),
        bomItems: updatedBomItems
      });
    }
    
    res.status(200).json(updatedPart);
  } catch (error) {
    console.error('Error updating part:', error);
    res.status(500).json({ message: 'Error updating part', error: error.message });
  }
};

/**
 * Delete a part if it's not used in any assemblies
 * 
 * For assembly parts, this also deletes all associated BOM items.
 * 
 * @route DELETE /api/parts/:partNo
 * @param {Object} req - Express request object
 * @param {Object} req.params - URL parameters
 * @param {string} req.params.partNo - Part number to delete
 * @param {Object} res - Express response object
 * @returns {Object} Success message
 */
exports.deletePart = async (req, res) => {
  try {
    const { partNo } = req.params;
    
    // Find the part
    const part = await Part.findByPk(partNo);
    if (!part) {
      return res.status(404).json({ message: `Part with partNo ${partNo} not found` });
    }
    
    // Check if this part is used in any assemblies
    const usedInAssemblies = await AssemblyBOMItem.findOne({
      where: { childPartNo: partNo }
    });
    
    if (usedInAssemblies) {
      return res.status(400).json({ 
        message: `Cannot delete part ${partNo} as it is used in one or more assemblies` 
      });
    }
    
    // If it's an assembly, delete its BOM items first
    if (part.partType === 'Assembly') {
      await AssemblyBOMItem.destroy({
        where: { parentPartNo: partNo }
      });
    }
    
    // Delete the part
    await part.destroy();
    
    res.status(200).json({ message: `Part ${partNo} deleted successfully` });
  } catch (error) {
    console.error('Error deleting part:', error);
    res.status(500).json({ message: 'Error deleting part', error: error.message });
  }
};