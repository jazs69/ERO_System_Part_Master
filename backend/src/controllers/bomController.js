const { Part, AssemblyBOMItem } = require('../models');
const { sequelize } = require('../config/db');

/**
 * Get complete Bill of Materials breakdown for an assembly part
 * 
 * This endpoint retrieves both direct components and a flattened list of all
 * components (including nested assemblies) for the specified assembly part.
 * 
 * @route GET /api/bom/:assemblyPartNo
 * @param {Object} req - Express request object
 * @param {Object} req.params - URL parameters
 * @param {string} req.params.assemblyPartNo - Assembly part number to get BOM for
 * @param {Object} res - Express response object
 * @returns {Object} BOM breakdown with direct components and flattened component list
 */
exports.getBOMBreakdown = async (req, res) => {
  try {
    const { assemblyPartNo } = req.params;
    
    // Check if the assembly part exists
    const assemblyPart = await Part.findByPk(assemblyPartNo);
    if (!assemblyPart) {
      return res.status(404).json({ message: `Part with partNo ${assemblyPartNo} not found` });
    }
    
    // Check if it's an assembly part
    if (assemblyPart.partType !== 'Assembly') {
      return res.status(400).json({ message: `Part ${assemblyPartNo} is not an assembly` });
    }
    
    // Get the complete BOM breakdown
    const bomBreakdown = await getCompleteBOMBreakdown(assemblyPartNo);
    
    res.status(200).json(bomBreakdown);
  } catch (error) {
    console.error('Error getting BOM breakdown:', error);
    res.status(500).json({ message: 'Error getting BOM breakdown', error: error.message });
  }
};

/**
 * Recursive function to get complete BOM breakdown for an assembly
 * 
 * This function recursively processes assembly parts to build a complete
 * bill of materials, including both direct components and a flattened list
 * of all components with aggregated quantities.
 * 
 * @param {string} assemblyPartNo - Part number of the assembly to process
 * @returns {Object} Object containing assembly info, direct components, and flattened BOM
 * @returns {string} result.partNo - Part number of the assembly
 * @returns {string} result.description - Description of the assembly
 * @returns {string} result.partType - Part type (always 'Assembly')
 * @returns {Object[]} result.directComponents - Direct child components
 * @returns {Object[]} result.flattenedBOM - Flattened list of all components
 */
async function getCompleteBOMBreakdown(assemblyPartNo) {
  // Get the assembly part
  const assemblyPart = await Part.findByPk(assemblyPartNo);
  
  // Get direct BOM items
  const directBomItems = await AssemblyBOMItem.findAll({
    where: { parentPartNo: assemblyPartNo },
    include: [{ model: Part, as: 'child' }]
  });
  
  // Initialize result with assembly info
  const result = {
    partNo: assemblyPart.partNo,
    description: assemblyPart.description,
    partType: assemblyPart.partType,
    directComponents: [],
    flattenedBOM: []
  };
  
  // Process direct components
  for (const bomItem of directBomItems) {
    const childPart = bomItem.child;
    
    // Add to direct components
    result.directComponents.push({
      partNo: childPart.partNo,
      description: childPart.description,
      partType: childPart.partType,
      quantity: bomItem.quantity
    });
    
    // Process based on child part type
    if (childPart.partType === 'CTL') {
      // For CTL parts, add directly to flattened BOM
      result.flattenedBOM.push({
        partNo: childPart.partNo,
        description: childPart.description,
        partType: 'CTL',
        section: childPart.section,
        thickness: childPart.thickness,
        cutLengthMm: childPart.cutLengthMm,
        weight: childPart.weight,
        quantity: bomItem.quantity
      });
    } else if (childPart.partType === 'Assembly') {
      // For Assembly parts, recursively get their breakdown
      const childBreakdown = await getCompleteBOMBreakdown(childPart.partNo);
      
      // Add child's flattened BOM to this assembly's flattened BOM with adjusted quantities
      childBreakdown.flattenedBOM.forEach(item => {
        // Check if this part already exists in the flattened BOM
        const existingItem = result.flattenedBOM.find(i => i.partNo === item.partNo);
        
        if (existingItem) {
          // If exists, add quantities
          existingItem.quantity += item.quantity * bomItem.quantity;
        } else {
          // If not, add new entry with adjusted quantity
          result.flattenedBOM.push({
            ...item,
            quantity: item.quantity * bomItem.quantity
          });
        }
      });
    }
  }
  
  return result;
}