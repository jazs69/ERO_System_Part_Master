import React, { useState, useEffect } from "react";
import SearchBar from "../components/SearchBar";
import CTLPartsTable from "../components/CTLPartsTable";
import AssemblyPartsTable from "../components/AssemblyPartsTable";
import PartFormModal from "../components/PartFormModal";
import { partsApi } from "../services/api";

/**
 * PartMasterPage Component
 * 
 * Main page for the Part Master application that manages the display and interaction
 * with parts data. Features include:
 * - Tabbed interface for switching between CTL and Assembly parts
 * - Search functionality for filtering parts
 * - CRUD operations for parts management
 * - Modal form for creating and editing parts
 * 
 * @returns {JSX.Element} The rendered PartMasterPage component
 */
const PartMasterPage = () => {
  const [activeTab, setActiveTab] = useState("CTL");
  const [searchTerm, setSearchTerm] = useState("");
  const [parts, setParts] = useState([]);
  const [filteredParts, setFilteredParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPart, setCurrentPart] = useState(null);
  const [modalMode, setModalMode] = useState("create");

  // Fetch parts on component mount
  useEffect(() => {
    fetchParts();
  }, []);

  // Filter parts when search term or active tab changes
  useEffect(() => {
    filterParts();
  }, [searchTerm, activeTab, parts]);

  /**
   * Fetches all parts from the API
   * 
   * Sets loading state during fetch, handles errors, and updates the parts state
   * with the retrieved data.
   */
  const fetchParts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await partsApi.getAllParts();
      setParts(data);
      setLoading(false);
    } catch (err) {
      setError("Failed to load parts. Please try again.");
      setLoading(false);
      console.error("Error fetching parts:", err);
    }
  };

  /**
   * Filters the parts list based on active tab and search term
   * 
   * This function applies two filters:
   * 1. Filters by part type (CTL or Assembly) based on the active tab
   * 2. Filters by part number if a search term is provided
   * 
   * The filtered results are stored in the filteredParts state.
   */
  const filterParts = () => {
    // Filter by part type
    let filtered = parts.filter((part) => part.partType === activeTab);

    // Filter by search term if provided
    if (searchTerm.trim()) {
      filtered = filtered.filter((part) =>
        part.partNo.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredParts(filtered);
  };

  /**
   * Opens the part creation modal
   * 
   * Resets current part to null and sets modal mode to "create".
   */
  const handleCreatePart = () => {
    setCurrentPart(null);
    setModalMode("create");
    setIsModalOpen(true);
  };

  /**
   * Opens the part edit modal with the selected part data
   * 
   * @param {Object} part - The part object to edit
   */
  const handleEditPart = (part) => {
    setCurrentPart(part);
    setModalMode("edit");
    setIsModalOpen(true);
  };

  /**
   * Deletes a part after confirmation
   * 
   * @param {string} partNo - The part number to delete
   */
  const handleDeletePart = async (partNo) => {
    if (!window.confirm(`Are you sure you want to delete part ${partNo}?`)) {
      return;
    }

    try {
      setLoading(true);
      await partsApi.deletePart(partNo);
      // Refresh parts list
      await fetchParts();
      setLoading(false);
    } catch (err) {
      setError(
        `Failed to delete part: ${err.response?.data?.message || err.message}`
      );
      setLoading(false);
      console.error("Error deleting part:", err);
    }
  };

  /**
   * Saves a part (create or update) and refreshes the parts list
   * 
   * @param {Object} formData - The part data to save
   * @param {string} mode - The operation mode ("create" or "edit")
   * @returns {boolean} True if save was successful
   */
  const handleSavePart = async (formData, mode) => {
    try {
      if (mode === "create") {
        await partsApi.createPart(formData);
      } else {
        await partsApi.updatePart(formData.partNo, formData);
      }
      // Refresh parts list
      await fetchParts();
      return true;
    } catch (err) {
      console.error("Error saving part:", err);
      throw err;
    }
  };

  return (
    <div className="bg-dark-800/30 backdrop-blur-sm rounded-xl shadow-card p-4 sm:p-6 border border-dark-700/30">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8 text-white font-display">
        Part <span className="text-primary-400">Master</span>
      </h1>

      {/* Tabs */}
      <div className="border-b border-dark-700/50 mb-6 sm:mb-8">
        <nav className="-mb-px flex space-x-6 sm:space-x-10">
          <button
            onClick={() => setActiveTab("CTL")}
            className={`whitespace-nowrap py-3 sm:py-4 px-3 border-b-2 font-medium text-sm transition-all duration-200 ${
              activeTab === "CTL"
                ? "border-primary-500 text-primary-400"
                : "border-transparent text-gray-400 hover:text-gray-200 hover:border-dark-600"
            }`}
          >
            <span className="flex items-center space-x-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h6a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
              </svg>
              <span>CTL Parts</span>
            </span>
          </button>
          <button
            onClick={() => setActiveTab("Assembly")}
            className={`whitespace-nowrap py-3 sm:py-4 px-3 border-b-2 font-medium text-sm transition-all duration-200 ${
              activeTab === "Assembly"
                ? "border-primary-500 text-primary-400"
                : "border-transparent text-gray-400 hover:text-gray-200 hover:border-dark-600"
            }`}
          >
            <span className="flex items-center space-x-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h4a1 1 0 010 2H4a1 1 0 01-1-1zm0 6a1 1 0 011-1h8a1 1 0 110 2H4a1 1 0 01-1-1zm0 6a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
              </svg>
              <span>Assembly Parts</span>
            </span>
          </button>
        </nav>
      </div>

      {/* Search and Actions */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="w-full sm:w-96">
          <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </div>

        <button
          onClick={handleCreatePart}
          className="btn btn-primary w-full sm:w-auto flex-shrink-0 group transition-all duration-300"
        >
          <span className="flex items-center justify-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 group-hover:scale-110 transition-transform duration-300" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            <span>Create New {activeTab} Part</span>
          </span>
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-900/20 text-red-400 p-4 sm:p-5 rounded-lg mb-6 sm:mb-8 text-sm sm:text-base flex items-center justify-between border border-red-800/50 backdrop-blur-sm">
          <span className="flex-1 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-red-500" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </span>
          <button
            onClick={() => setError(null)}
            className="ml-3 text-red-400 hover:text-red-300 flex-shrink-0 transition-colors duration-200"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="text-center py-12 sm:py-16">
          <div className="inline-block animate-spin rounded-full h-8 w-8 sm:h-10 sm:w-10 border-2 border-primary-500 border-t-transparent"></div>
          <p className="mt-4 text-primary-300 text-sm sm:text-base font-medium">
            Loading parts...
          </p>
        </div>
      ) : (
        /* Parts Tables */
        <div className="overflow-x-auto">
          {activeTab === "CTL" ? (
            <CTLPartsTable
              parts={filteredParts}
              onEdit={handleEditPart}
              onDelete={handleDeletePart}
            />
          ) : (
            <AssemblyPartsTable
              parts={filteredParts}
              onEdit={handleEditPart}
              onDelete={handleDeletePart}
            />
          )}

          {filteredParts.length === 0 && !loading && (
            <div className="text-center py-12 sm:py-16 bg-dark-800/20 rounded-lg border border-dark-700/30 backdrop-blur-sm">
              <div className="flex flex-col items-center justify-center space-y-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <p className="text-gray-400 text-sm sm:text-base px-4 max-w-md">
                  {searchTerm
                    ? `No ${activeTab} parts found matching "${searchTerm}".`
                    : `No ${activeTab} parts found. Click "Create New ${activeTab} Part" to add one.`}
                </p>
                {!searchTerm && (
                  <button
                    onClick={handleCreatePart}
                    className="mt-4 btn btn-primary py-2 px-4 text-sm"
                  >
                    <span className="flex items-center space-x-2">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                      </svg>
                      <span>Create New Part</span>
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Part Form Modal */}
      <PartFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        part={currentPart}
        onSave={handleSavePart}
        mode={modalMode}
      />
    </div>
  );
};

export default PartMasterPage;
