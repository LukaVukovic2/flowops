/**
 * String Utility Functions
 * Common string manipulation functions
 */

/**
 * Capitalize first letter of a string
 * @param {string} str - String to capitalize
 * @returns {string} String with first letter capitalized
 */
export const capitalizeFirstLetter = (str) => {
  if (!str || typeof str !== 'string') return str;
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Format name: trim and capitalize first letter
 * @param {string} name - Name to format
 * @returns {string} Formatted name
 */
export const formatName = (name) => {
  if (!name || typeof name !== 'string') return name;
  const trimmed = name.trim();
  return capitalizeFirstLetter(trimmed);
};

export default {
  capitalizeFirstLetter,
  formatName
};
