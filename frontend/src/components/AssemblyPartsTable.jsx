import React, { useState } from "react";
import BOMView from "./BOMView";
import { partsApi } from "../services/api";

const AssemblyPartsTable = ({ parts, onEdit, onDelete }) => {
  const [expandedRows, setExpandedRows] = useState({});
  const [partsWithBom, setPartsWithBom] = useState({});
  const [loading, setLoading] = useState({});

  const toggleRowExpand = async (partNo) => {
    // If we're collapsing, just update the state
    if (expandedRows[partNo]) {
      setExpandedRows((prev) => ({
        ...prev,
        [partNo]: false,
      }));
      return;
    }

    // If we're expanding and don't have BOM data yet, fetch it
    if (!partsWithBom[partNo]) {
      try {
        setLoading((prev) => ({ ...prev, [partNo]: true }));
        const response = await partsApi.getPartByPartNo(partNo);
        setPartsWithBom((prev) => ({
          ...prev,
          [partNo]: response,
        }));
        setLoading((prev) => ({ ...prev, [partNo]: false }));
      } catch (error) {
        console.error("Error fetching BOM:", error);
        setLoading((prev) => ({ ...prev, [partNo]: false }));
        return;
      }
    }

    // Update expanded state
    setExpandedRows((prev) => ({
      ...prev,
      [partNo]: true,
    }));
  };

  if (!parts || parts.length === 0) {
    return (
      <div className="bg-dark-800/20 p-8 rounded-lg border border-dark-700/30 text-center backdrop-blur-sm">
        <p className="text-gray-400">No assembly parts found.</p>
      </div>
    );
  }

  return (
    <div className="table-container dark-theme overflow-hidden rounded-lg border border-dark-700/30 bg-dark-800/20 backdrop-blur-sm">
      <table className="table w-full">
        <thead className="sticky top-0 bg-dark-800/90 backdrop-blur-md z-10 border-b border-dark-700/50">
          <tr>
            <th className="table-header table-cell font-display">Part No</th>
            <th className="table-header table-cell font-display">Description</th>
            <th className="table-header table-cell font-display">Weight</th>
            <th className="table-header table-cell font-display">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-dark-700/30">
          {parts.map((part) => (
            <React.Fragment key={part.partNo}>
              <tr className="table-row hover:bg-dark-700/30 transition-colors duration-150">
                <td className="table-cell font-medium text-white">{part.partNo}</td>
                <td className="table-cell text-gray-300">{part.description}</td>
                <td className="table-cell text-gray-300">
                  {part.weight ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-dark-700/50 text-primary-300 border border-primary-800/30">
                      {part.weight} kg
                    </span>
                  ) : "-"}
                </td>
                <td className="table-cell">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => toggleRowExpand(part.partNo)}
                      className="btn btn-secondary text-xs py-1 px-3 flex items-center space-x-1 transition-all duration-200 hover:bg-secondary-600"
                    >
                      {expandedRows[part.partNo] ? (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M5 10a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z" clipRule="evenodd" />
                          </svg>
                          <span>Hide BOM</span>
                        </>
                      ) : (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                          </svg>
                          <span>Show BOM</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => onEdit(part)}
                      className="btn btn-secondary text-xs py-1 px-3 flex items-center space-x-1 transition-all duration-200 hover:bg-secondary-600"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                      </svg>
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => onDelete(part.partNo)}
                      className="btn btn-danger text-xs py-1 px-3 flex items-center space-x-1 transition-all duration-200 hover:bg-red-700"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      <span>Delete</span>
                    </button>
                  </div>
                </td>
              </tr>
              {expandedRows[part.partNo] && (
                <tr>
                  <td colSpan="4" className="p-0 bg-dark-700/20">
                    {loading[part.partNo] ? (
                      <div className="text-center py-6">
                        <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-primary-500 border-t-transparent"></div>
                        <p className="mt-3 text-primary-300 text-sm">
                          Loading components...
                        </p>
                      </div>
                    ) : (
                      <BOMView
                        assemblyPartNo={part.partNo}
                        bomItems={partsWithBom[part.partNo]?.bomItems || []}
                      />
                    )}
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AssemblyPartsTable;
