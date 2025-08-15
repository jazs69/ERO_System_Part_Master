import React, { useState } from "react";
import { bomApi } from "../services/api";

/**
 * BOMView Component
 * 
 * Displays the Bill of Materials for an assembly part with expandable/collapsible view.
 * Provides functionality to fetch and display the complete BOM breakdown including
 * nested assemblies and their components.
 * 
 * @param {Object} props - Component props
 * @param {string} props.assemblyPartNo - Part number of the assembly
 * @param {Array} props.bomItems - Direct BOM items of the assembly
 * @returns {JSX.Element} Rendered BOM view component
 */
const BOMView = ({ assemblyPartNo, bomItems }) => {
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [breakdown, setBreakdown] = useState(null);
  const [error, setError] = useState(null);

  /**
   * Toggles the expanded/collapsed state of the BOM view
   */
  const toggleExpand = () => {
    setExpanded(!expanded);
  };

  /**
   * Fetches the complete BOM breakdown from the API
   * 
   * Retrieves both direct components and a flattened list of all components
   * (including nested assemblies) for the specified assembly part.
   * Manages loading and error states during the fetch operation.
   */
  const fetchBOMBreakdown = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await bomApi.getBOMBreakdown(assemblyPartNo);
      setBreakdown(data);
      setLoading(false);
    } catch (err) {
      setError("Failed to load BOM breakdown");
      setLoading(false);
      console.error("Error fetching BOM breakdown:", err);
    }
  };

  return (
    <div className="mt-2 mb-4 bg-dark-800/30 rounded-lg p-4 border border-dark-700/30 backdrop-blur-sm">
      <div className="flex justify-between items-center mb-3">
        <h4 className="font-display text-primary-300 text-sm uppercase tracking-wider">Bill of Materials</h4>
        <div className="flex space-x-2">
          <button
            onClick={toggleExpand}
            className="btn btn-secondary text-xs py-1 px-3 flex items-center space-x-1 transition-all duration-200 hover:bg-secondary-600"
          >
            {expanded ? (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5 10a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z" clipRule="evenodd" />
                </svg>
                <span>Collapse</span>
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                <span>Expand</span>
              </>
            )}
          </button>
          <button
            onClick={fetchBOMBreakdown}
            className="btn btn-primary text-xs py-1 px-3 flex items-center space-x-1 transition-all duration-200 hover:bg-primary-600"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin"></div>
                <span>Loading...</span>
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                  <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                </svg>
                <span>View BOM Breakdown</span>
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-900/20 text-red-300 p-3 rounded-md mb-3 border border-red-800/30 flex items-center space-x-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {expanded && (
        <div className="animate-fade-in transition-all duration-300">
          {bomItems && bomItems.length > 0 ? (
            <div className="table-container dark-theme overflow-hidden rounded-lg border border-dark-700/30 bg-dark-800/30 backdrop-blur-sm">
              <table className="table w-full">
                <thead className="bg-dark-800/90 backdrop-blur-md border-b border-dark-700/50">
                  <tr>
                    <th className="table-header table-cell font-display text-xs">Part No</th>
                    <th className="table-header table-cell font-display text-xs">Description</th>
                    <th className="table-header table-cell font-display text-xs">Part Type</th>
                    <th className="table-header table-cell font-display text-xs">Quantity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-700/30">
                  {bomItems.map((item) => (
                    <tr
                      key={item.id || `${item.childPartNo}-${item.quantity}`}
                      className="table-row hover:bg-dark-700/30 transition-colors duration-150"
                    >
                      <td className="table-cell font-medium text-white">
                        {item.childPartNo || item.partNo}
                      </td>
                      <td className="table-cell text-gray-300">
                        {item.child?.description || item.description || "-"}
                      </td>
                      <td className="table-cell text-gray-300">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-dark-700/50 text-secondary-300 border border-secondary-800/30">
                          {item.child?.partType || item.partType || "-"}
                        </span>
                      </td>
                      <td className="table-cell text-gray-300">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary-900/30 text-primary-300">
                          {item.quantity}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-6 text-gray-400 bg-dark-800/20 rounded-lg border border-dark-700/30 animate-fade-in">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mx-auto mb-2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              No components found in this assembly.
            </div>
          )}
        </div>
      )}

      {breakdown && (
        <div className="mt-6 pt-4 border-t border-dark-700/30">
          <div className="flex items-center mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 text-primary-400" viewBox="0 0 20 20" fill="currentColor">
              <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
              <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9.707 5.707a1 1 0 00-1.414-1.414L9 12.586l-1.293-1.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <h4 className="font-display text-primary-300 text-sm uppercase tracking-wider">Complete BOM Breakdown</h4>
          </div>
          <div className="table-container overflow-hidden rounded-lg border border-dark-700/30 bg-dark-800/30 backdrop-blur-sm">
            <table className="table w-full">
              <thead className="bg-dark-800/90 backdrop-blur-md border-b border-dark-700/50">
                <tr>
                  <th className="table-header table-cell font-display text-xs">Part No</th>
                  <th className="table-header table-cell font-display text-xs">Description</th>
                  <th className="table-header table-cell font-display text-xs">Section</th>
                  <th className="table-header table-cell font-display text-xs">Thickness</th>
                  <th className="table-header table-cell font-display text-xs">Cut Length</th>
                  <th className="table-header table-cell font-display text-xs">Quantity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-700/30">
                {breakdown.flattenedBOM.map((item, index) => (
                  <tr
                    key={`${item.partNo}-${index}`}
                    className="table-row hover:bg-dark-700/30 transition-colors duration-150"
                  >
                    <td className="table-cell font-medium text-white">{item.partNo}</td>
                    <td className="table-cell text-gray-300">{item.description}</td>
                    <td className="table-cell text-gray-300">
                      {item.section ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-dark-700/50 text-secondary-300 border border-secondary-800/30">
                          {item.section}
                        </span>
                      ) : "-"}
                    </td>
                    <td className="table-cell text-gray-300">
                      {item.thickness ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-dark-700/50 text-blue-300 border border-blue-800/30">
                          {item.thickness} mm
                        </span>
                      ) : "-"}
                    </td>
                    <td className="table-cell text-gray-300">
                      {item.cutLengthMm ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-dark-700/50 text-green-300 border border-green-800/30">
                          {item.cutLengthMm} mm
                        </span>
                      ) : "-"}
                    </td>
                    <td className="table-cell text-gray-300">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary-900/30 text-primary-300">
                        {item.quantity}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default BOMView;
