import axios from 'axios';

/**
 * API configuration
 * 
 * Uses environment variable for API URL with fallback to localhost.
 * Creates a configured axios instance for all API requests.
 */
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Parts API Service
 * 
 * Provides methods for interacting with the Parts endpoints of the backend API.
 * Includes functions for retrieving, creating, updating, and deleting parts.
 */
export const partsApi = {
  /**
   * Get all parts with optional filtering
   * 
   * @param {string} [search=''] - Optional search term to filter parts by part number
   * @param {string} [partType=''] - Optional part type filter ('CTL' or 'Assembly')
   * @returns {Promise<Array>} Promise resolving to array of parts
   * @throws {Error} If API request fails
   */
  getAllParts: async (search = '', partType = '') => {
    try {
      const params = {};
      if (search) params.search = search;
      if (partType) params.partType = partType;
      
      const response = await api.get('/parts', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching parts:', error);
      throw error;
    }
  },
  
  /**
   * Get a single part by its part number
   * 
   * @param {string} partNo - Part number to retrieve
   * @returns {Promise<Object>} Promise resolving to part data
   * @throws {Error} If API request fails or part not found
   */
  getPartByPartNo: async (partNo) => {
    try {
      const response = await api.get(`/parts/${partNo}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching part ${partNo}:`, error);
      throw error;
    }
  },
  
  /**
   * Create a new part
   * 
   * @param {Object} partData - Part data to create
   * @param {string} partData.partNo - Unique part number
   * @param {string} partData.description - Part description
   * @param {string} partData.partType - Part type ('CTL' or 'Assembly')
   * @param {Object[]} [partData.bomItems] - BOM items for assembly parts
   * @returns {Promise<Object>} Promise resolving to created part data
   * @throws {Error} If API request fails or validation errors occur
   */
  createPart: async (partData) => {
    try {
      const response = await api.post('/parts', partData);
      return response.data;
    } catch (error) {
      console.error('Error creating part:', error);
      throw error;
    }
  },
  
  /**
   * Update an existing part
   * 
   * @param {string} partNo - Part number to update
   * @param {Object} partData - Updated part data
   * @param {string} [partData.description] - Updated part description
   * @param {string} [partData.section] - Updated section specification
   * @param {number} [partData.thickness] - Updated material thickness
   * @param {number} [partData.cutLengthMm] - Updated cut length in mm
   * @param {number} [partData.weight] - Updated part weight
   * @param {Object[]} [partData.bomItems] - Updated BOM items for assembly parts
   * @returns {Promise<Object>} Promise resolving to updated part data
   * @throws {Error} If API request fails or validation errors occur
   */
  updatePart: async (partNo, partData) => {
    try {
      const response = await api.put(`/parts/${partNo}`, partData);
      return response.data;
    } catch (error) {
      console.error(`Error updating part ${partNo}:`, error);
      throw error;
    }
  },
  
  /**
   * Delete a part
   * 
   * @param {string} partNo - Part number to delete
   * @returns {Promise<Object>} Promise resolving to success message
   * @throws {Error} If API request fails or part is used in assemblies
   */
  deletePart: async (partNo) => {
    try {
      const response = await api.delete(`/parts/${partNo}`);
      return response.data;
    } catch (error) {
      console.error(`Error deleting part ${partNo}:`, error);
      throw error;
    }
  },
};

/**
 * API methods for interacting with Bill of Materials (BOM) endpoints
 */
export const bomApi = {
  /**
   * Get BOM breakdown for an assembly part
   * 
   * @param {string} assemblyPartNo - Assembly part number to retrieve BOM for
   * @returns {Promise<Object>} Promise resolving to BOM breakdown data
   * @throws {Error} If API request fails or part is not an assembly
   */
  getBOMBreakdown: async (assemblyPartNo) => {
    try {
      const response = await api.get(`/bom/${assemblyPartNo}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching BOM breakdown for ${assemblyPartNo}:`, error);
      throw error;
    }
  },
};

export default {
  partsApi,
  bomApi,
};