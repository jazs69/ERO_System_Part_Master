import React from "react";

/**
 * CTLPartsTable Component
 * 
 * Displays a table of Cut-to-Length (CTL) parts with their properties and action buttons.
 * Shows a message when no parts are available.
 * 
 * @param {Object} props - Component props
 * @param {Array} props.parts - Array of CTL part objects to display
 * @param {Function} props.onEdit - Callback function when edit button is clicked
 * @param {Function} props.onDelete - Callback function when delete button is clicked
 * @returns {JSX.Element} Rendered CTL parts table or empty state message
 */
const CTLPartsTable = ({ parts, onEdit, onDelete }) => {
  if (!parts || parts.length === 0) {
    return (
      <div className="bg-dark-800/20 p-8 rounded-lg border border-dark-700/30 text-center backdrop-blur-sm">
        <p className="text-gray-400">No CTL parts found.</p>
      </div>
    );
  }

  return (
    <div className="table-container dark-theme overflow-hidden rounded-lg border border-dark-700/30 bg-dark-800/20 backdrop-blur-sm">
      <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
        <table className="table w-full">
          <thead className="sticky top-0 bg-dark-800/90 backdrop-blur-md z-10 border-b border-dark-700/50">
            <tr>
              <th className="table-header table-cell font-display">Part No</th>
              <th className="table-header table-cell font-display">Description</th>
              <th className="table-header table-cell font-display">Section</th>
              <th className="table-header table-cell font-display">Thickness</th>
              <th className="table-header table-cell font-display">Cut Length (mm)</th>
              <th className="table-header table-cell font-display">Weight</th>
              <th className="table-header table-cell font-display">Actions</th>
            </tr>
          </thead>
        <tbody className="divide-y divide-dark-700/30">
          {parts.map((part) => (
            <tr key={part.partNo} className="table-row hover:bg-dark-700/30 transition-colors duration-150">
              <td className="table-cell font-medium text-white">{part.partNo}</td>
              <td className="table-cell text-gray-300">{part.description}</td>
              <td className="table-cell text-gray-300">{part.section || "-"}</td>
              <td className="table-cell text-gray-300">
                {part.thickness ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-dark-700/50 text-primary-300 border border-primary-800/30">
                    {part.thickness} mm
                  </span>
                ) : "-"}
              </td>
              <td className="table-cell text-gray-300">
                {part.cutLengthMm ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-dark-700/50 text-primary-300 border border-primary-800/30">
                    {part.cutLengthMm} mm
                  </span>
                ) : "-"}
              </td>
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
          ))}
        </tbody>
        </table>
      </div>
    </div>
  );
};

export default CTLPartsTable;
