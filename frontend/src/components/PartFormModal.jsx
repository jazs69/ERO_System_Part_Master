import React, { useState, useEffect } from "react";
import { partsApi } from "../services/api";

/**
 * Modal component for creating and editing parts
 *
 * @param {Object} props - Component props
 * @param {boolean} props.isOpen - Whether the modal is open
 * @param {Function} props.onClose - Function to call when modal is closed
 * @param {Object} [props.part] - Part data when editing an existing part
 * @param {Function} props.onSave - Function to call when part is saved
 * @param {string} [props.mode='create'] - Modal mode ('create' or 'edit')
 * @returns {JSX.Element} The part form modal component
 */
const PartFormModal = ({ isOpen, onClose, part, onSave, mode = "create" }) => {
  const [formData, setFormData] = useState({
    partNo: "",
    description: "",
    section: "",
    thickness: "",
    cutLengthMm: "",
    partType: "CTL",
    weight: "",
    bomItems: [],
  });

  const [availableParts, setAvailableParts] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Load available parts for BOM selection
  useEffect(() => {
    if (isOpen && formData.partType === "Assembly") {
      fetchAvailableParts();
    }
  }, [isOpen, formData.partType]);

  // Initialize form data when editing
  useEffect(() => {
    if (part && mode === "edit") {
      setFormData({
        ...part,
        thickness: part.thickness || "",
        cutLengthMm: part.cutLengthMm || "",
        weight: part.weight || "",
        bomItems: part.bomItems || [],
      });
    } else {
      // Reset form for create mode
      setFormData({
        partNo: "",
        description: "",
        section: "",
        thickness: "",
        cutLengthMm: "",
        partType: "CTL",
        weight: "",
        bomItems: [],
      });
    }
    setErrors({});
  }, [part, mode, isOpen]);

  /**
   * Fetches available parts for BOM item selection
   * Excludes the current part when in edit mode
   *
   * @async
   * @returns {Promise<void>}
   */
  const fetchAvailableParts = async () => {
    try {
      setLoading(true);
      const parts = await partsApi.getAllParts();
      // Filter out the current part if in edit mode
      const filteredParts =
        mode === "edit" ? parts.filter((p) => p.partNo !== part.partNo) : parts;
      setAvailableParts(filteredParts);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching available parts:", error);
      setLoading(false);
    }
  };

  /**
   * Handles form field changes
   * Converts numeric values and clears field-specific errors
   *
   * @param {React.ChangeEvent<HTMLInputElement|HTMLSelectElement>} e - Change event
   */
  const handleChange = (e) => {
    const { name, value } = e.target;

    // Convert numeric values
    if (["thickness", "cutLengthMm", "weight"].includes(name)) {
      setFormData((prev) => ({
        ...prev,
        [name]: value === "" ? "" : parseFloat(value),
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    // Clear errors for this field
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  const handlePartTypeChange = (e) => {
    const newPartType = e.target.value;
    setFormData((prev) => ({
      ...prev,
      partType: newPartType,
      // Reset fields that are not applicable to the new part type
      ...(newPartType === "Assembly" ? { thickness: "", cutLengthMm: "" } : {}),
      // Reset BOM items when switching to CTL
      ...(newPartType === "CTL" ? { bomItems: [] } : {}),
    }));
  };

  const addBomItem = () => {
    setFormData((prev) => ({
      ...prev,
      bomItems: [...prev.bomItems, { childPartNo: "", quantity: 1 }],
    }));
  };

  const removeBomItem = (index) => {
    setFormData((prev) => ({
      ...prev,
      bomItems: prev.bomItems.filter((_, i) => i !== index),
    }));
  };

  const handleBomItemChange = (index, field, value) => {
    setFormData((prev) => {
      const updatedBomItems = [...prev.bomItems];
      updatedBomItems[index] = {
        ...updatedBomItems[index],
        [field]: field === "quantity" ? parseInt(value, 10) : value,
      };
      return {
        ...prev,
        bomItems: updatedBomItems,
      };
    });
  };

  const validateForm = () => {
    const newErrors = {};

    // Required fields
    if (!formData.partNo) newErrors.partNo = "Part number is required";
    if (!formData.description)
      newErrors.description = "Description is required";

    // CTL specific validations
    if (formData.partType === "CTL") {
      if (formData.thickness && isNaN(formData.thickness)) {
        newErrors.thickness = "Thickness must be a number";
      }
      if (formData.cutLengthMm && isNaN(formData.cutLengthMm)) {
        newErrors.cutLengthMm = "Cut length must be a number";
      }
    }

    // Assembly specific validations
    if (formData.partType === "Assembly" && formData.bomItems.length === 0) {
      newErrors.bomItems = "Assembly must have at least one component";
    }

    // Validate BOM items
    if (formData.partType === "Assembly" && formData.bomItems.length > 0) {
      formData.bomItems.forEach((item, index) => {
        if (!item.childPartNo) {
          newErrors[`bomItem${index}ChildPartNo`] =
            "Component part is required";
        }
        if (!item.quantity || item.quantity < 1) {
          newErrors[`bomItem${index}Quantity`] = "Quantity must be at least 1";
        }
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);
      await onSave(formData, mode);
      setLoading(false);
      onClose();
    } catch (error) {
      console.error("Error saving part:", error);
      setLoading(false);
      // Handle API errors
      if (error.response && error.response.data) {
        setErrors((prev) => ({
          ...prev,
          api:
            error.response.data.message ||
            "An error occurred while saving the part",
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          api: "An error occurred while saving the part",
        }));
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-dark-900/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-dark-800 rounded-xl border border-dark-700/50 shadow-card w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-display text-primary-300 tracking-wide">
              {mode === "create" ? "Create New Part" : "Edit Part"}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors duration-200 bg-dark-700/50 hover:bg-dark-700 rounded-full p-2"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {errors.api && (
            <div className="bg-red-900/20 text-red-300 p-3 rounded-md mb-4 border border-red-800/30 flex items-center space-x-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-red-400"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <span>{errors.api}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              {/* Part Type Selection */}
              <div className="col-span-1 md:col-span-2">
                <label className="block text-sm font-medium text-primary-300 mb-2">
                  Part Type
                </label>
                <div className="flex space-x-6 bg-dark-700/30 p-3 rounded-lg border border-dark-700/50">
                  <label className="inline-flex items-center">
                    <input
                      type="radio"
                      name="partType"
                      value="CTL"
                      checked={formData.partType === "CTL"}
                      onChange={handlePartTypeChange}
                      className="form-radio h-4 w-4 text-primary-500 focus:ring-primary-500 focus:ring-offset-dark-800"
                      disabled={mode === "edit"}
                    />
                    <span className="ml-2 text-white">
                      <span className="font-medium">CTL Part</span>
                      <span className="text-xs text-gray-400 block">
                        Cut-to-length material component
                      </span>
                    </span>
                  </label>
                  <label className="inline-flex items-center">
                    <input
                      type="radio"
                      name="partType"
                      value="Assembly"
                      checked={formData.partType === "Assembly"}
                      onChange={handlePartTypeChange}
                      className="form-radio h-4 w-4 text-secondary-500 focus:ring-secondary-500 focus:ring-offset-dark-800"
                      disabled={mode === "edit"}
                    />
                    <span className="ml-2 text-white">
                      <span className="font-medium">Assembly Part</span>
                      <span className="text-xs text-gray-400 block">
                        Combination of multiple components
                      </span>
                    </span>
                  </label>
                </div>
              </div>

              {/* Part Number */}
              <div>
                <label className="block text-sm font-medium text-primary-300 mb-2">
                  Part Number <span className="text-primary-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 text-gray-400"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M17.707 9.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7A.997.997 0 012 10V5a3 3 0 013-3h5c.256 0 .512.098.707.293l7 7zM5 6a1 1 0 100-2 1 1 0 000 2z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <input
                    type="text"
                    name="partNo"
                    value={formData.partNo}
                    onChange={handleChange}
                    className={`input w-full pl-10 ${
                      errors.partNo
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                        : "border-dark-700 focus:border-primary-500 focus:ring-primary-500"
                    }`}
                    disabled={mode === "edit"}
                    required
                    placeholder="Enter part number"
                  />
                </div>
                {errors.partNo && (
                  <p className="text-red-400 text-xs mt-1 flex items-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3 mr-1"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {errors.partNo}
                  </p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-primary-300 mb-2">
                  Description <span className="text-primary-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 text-gray-400"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <input
                    type="text"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className={`input w-full pl-10 ${
                      errors.description
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                        : "border-dark-700 focus:border-primary-500 focus:ring-primary-500"
                    }`}
                    required
                    placeholder="Enter part description"
                  />
                </div>
                {errors.description && (
                  <p className="text-red-400 text-xs mt-1 flex items-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3 mr-1"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {errors.description}
                  </p>
                )}
              </div>

              {/* Section */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Section
                </label>
                <input
                  type="text"
                  name="section"
                  value={formData.section}
                  onChange={handleChange}
                  className="input w-full"
                />
              </div>

              {/* Weight */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                  step="0.01"
                  min="0"
                  className="input w-full"
                />
              </div>

              {/* CTL-specific fields */}
              {formData.partType === "CTL" && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Thickness (mm)
                    </label>
                    <input
                      type="number"
                      name="thickness"
                      value={formData.thickness}
                      onChange={handleChange}
                      step="0.1"
                      min="0"
                      className={`input w-full ${
                        errors.thickness ? "border-red-500" : ""
                      }`}
                    />
                    {errors.thickness && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.thickness}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Cut Length (mm)
                    </label>
                    <input
                      type="number"
                      name="cutLengthMm"
                      value={formData.cutLengthMm}
                      onChange={handleChange}
                      step="0.1"
                      min="0"
                      className={`input w-full ${
                        errors.cutLengthMm ? "border-red-500" : ""
                      }`}
                    />
                    {errors.cutLengthMm && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.cutLengthMm}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* BOM Items for Assembly */}
            {formData.partType === "Assembly" && (
              <div className="mt-8">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 mr-2 text-primary-400"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
                    </svg>
                    <h3 className="text-lg font-display text-primary-300">
                      Bill of Materials
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={addBomItem}
                    className="btn btn-primary text-xs py-1.5 px-3 flex items-center space-x-1"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>Add Component</span>
                  </button>
                </div>

                {errors.bomItems && (
                  <p className="text-red-400 text-sm mb-3 flex items-center bg-red-900/20 p-2 rounded border border-red-800/30">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 mr-1"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {errors.bomItems}
                  </p>
                )}

                {formData.bomItems.length === 0 ? (
                  <div className="text-center py-8 bg-dark-800/50 rounded-lg border border-dark-700/50">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-12 w-12 mx-auto mb-3 text-gray-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                      />
                    </svg>
                    <p className="text-gray-400 text-sm">
                      No components added. Click "Add Component" to add parts to
                      this assembly.
                    </p>
                  </div>
                ) : (
                  <div className="table-container dark-theme overflow-hidden rounded-lg border border-dark-700/30 bg-dark-800/20 backdrop-blur-sm">
                    <table className="table w-full">
                      <thead className="bg-dark-800/90 backdrop-blur-md border-b border-dark-700/50">
                        <tr>
                          <th className="table-header table-cell font-display text-xs">
                            Part
                          </th>
                          <th className="table-header table-cell font-display text-xs">
                            Quantity
                          </th>
                          <th className="table-header table-cell font-display text-xs">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-dark-700/30">
                        {formData.bomItems.map((item, index) => (
                          <tr
                            key={index}
                            className="table-row hover:bg-dark-700/30 transition-colors duration-150"
                          >
                            <td className="table-cell">
                              <select
                                value={item.childPartNo}
                                onChange={(e) =>
                                  handleBomItemChange(
                                    index,
                                    "childPartNo",
                                    e.target.value
                                  )
                                }
                                className={`input w-full bg-dark-700/50 border-dark-600 text-white ${
                                  errors[`bomItem${index}ChildPartNo`]
                                    ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                                    : "focus:border-primary-500 focus:ring-primary-500"
                                }`}
                              >
                                <option
                                  value=""
                                  className="bg-dark-800 text-gray-300"
                                >
                                  Select a part
                                </option>
                                {availableParts.map((part) => (
                                  <option
                                    key={part.partNo}
                                    value={part.partNo}
                                    className="bg-dark-800 text-white"
                                  >
                                    {part.partNo} - {part.description} (
                                    {part.partType})
                                  </option>
                                ))}
                              </select>
                              {errors[`bomItem${index}ChildPartNo`] && (
                                <p className="text-red-400 text-xs mt-1 flex items-center">
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-3 w-3 mr-1"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                  {errors[`bomItem${index}ChildPartNo`]}
                                </p>
                              )}
                            </td>
                            <td className="table-cell">
                              <div className="relative">
                                <input
                                  type="number"
                                  value={item.quantity}
                                  onChange={(e) =>
                                    handleBomItemChange(
                                      index,
                                      "quantity",
                                      e.target.value
                                    )
                                  }
                                  min="1"
                                  className={`input w-full bg-dark-700/50 border-dark-600 text-white ${
                                    errors[`bomItem${index}Quantity`]
                                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                                      : "focus:border-primary-500 focus:ring-primary-500"
                                  }`}
                                />
                              </div>
                              {errors[`bomItem${index}Quantity`] && (
                                <p className="text-red-400 text-xs mt-1 flex items-center">
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-3 w-3 mr-1"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                  {errors[`bomItem${index}Quantity`]}
                                </p>
                              )}
                            </td>
                            <td className="table-cell">
                              <button
                                type="button"
                                onClick={() => removeBomItem(index)}
                                className="btn btn-danger text-xs py-1 px-3 flex items-center space-x-1 transition-all duration-200 hover:bg-red-700"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-3.5 w-3.5"
                                  viewBox="0 0 20 20"
                                  fill="currentColor"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                                <span>Remove</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            <div className="mt-8 flex justify-end space-x-4">
              <button
                type="button"
                onClick={onClose}
                className="btn btn-secondary px-4 py-2 flex items-center space-x-2 transition-all duration-200 hover:bg-secondary-600"
                disabled={loading}
              >
                {/* <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg> */}
                <span>Cancel</span>
              </button>
              <button
                type="submit"
                className="btn btn-primary px-4 py-2 flex items-center space-x-2 transition-all duration-200 hover:bg-primary-600"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></div>
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    {/* <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg> */}
                    <span>Save Part</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PartFormModal;
