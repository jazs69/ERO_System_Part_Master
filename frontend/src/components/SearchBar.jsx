import React from "react";
import { FaSearch } from "react-icons/fa";

/**
 * SearchBar Component
 * 
 * A styled search input with search icon and clear button functionality.
 * Features interactive styling with focus states and transitions.
 * 
 * @param {Object} props - Component props
 * @param {string} props.searchTerm - Current search term value
 * @param {Function} props.setSearchTerm - Function to update search term
 * @returns {JSX.Element} Rendered search bar component
 */
const SearchBar = ({ searchTerm, setSearchTerm }) => {
  return (
    <div className="mb-0">
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none transition-all duration-300 group-focus-within:text-primary-400">
          <FaSearch className="text-gray-400 group-focus-within:text-primary-400 transition-colors duration-300" />
        </div>
        <input
          type="text"
          className="input pl-12 w-full bg-dark-700/50 text-white border border-dark-600/50 rounded-lg shadow-md focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all duration-300 placeholder-gray-400"
          placeholder="Search by Part Number..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        {searchTerm && (
          <button 
            onClick={() => setSearchTerm('')}
            className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-200 transition-colors duration-200"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchBar;
