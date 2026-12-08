/**
 * Formats a number as currency with ₹ symbol
 */
export const formatCurrency = (
  amount: number | string | null | undefined
): string => {
  if (amount === null || amount === undefined) return "₹0";
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num);
};

/**
 * Formats a number as Indian currency with K, Lakh, Cr abbreviations
 */
export const formatIndianCurrency = (
  amount: number | string | null | undefined
): string => {
  if (amount === null || amount === undefined) return "₹0";

  const num = typeof amount === "string" ? parseFloat(amount) : amount;

  // Handle negative numbers
  const isNegative = num < 0;
  const absValue = Math.abs(num);

  let result = "";

  if (absValue >= 10000000) {
    // Convert to crores (≥ 1 Cr)
    result = `₹${(absValue / 10000000).toFixed(2)} Cr`;
  } else if (absValue >= 100000) {
    // Convert to lakhs (≥ 1 Lakh)
    result = `₹${(absValue / 100000).toFixed(2)} Lakh`;
  } else if (absValue >= 1000) {
    // Convert to thousands (≥ 1K)
    result = `₹${(absValue / 1000).toFixed(2)} K`;
  } else {
    // Show as is for small amounts
    result = `₹${absValue.toFixed(0)}`;
  }

  // Add negative sign if needed
  return isNegative ? `-${result}` : result;
};

/**
 * Format file size into human readable format (KB, MB, GB)
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

/**
 * Format a date string to a more readable format
 */
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

/**
 * Format a phone number
 */
export const formatPhoneNumber = (phone: string): string => {
  if (!phone) return "";

  // Remove all non-digit characters
  const digits = phone.replace(/\D/g, "");

  // Format as Indian phone number (10 digits) or return as is
  if (digits.length === 10) {
    return `+91 ${digits.substring(0, 5)} ${digits.substring(5)}`;
  }

  return phone;
};

/**
 * Format a number with thousand separators
 */
export const formatNumber = (
  value: number | string,
  locale = "en-IN"
): string => {
  let numValue: number;

  if (typeof value === "string") {
    numValue = parseFloat(value) || 0;
  } else {
    numValue = value || 0;
  }

  return new Intl.NumberFormat(locale).format(numValue);
};

/**
 * Format percentage
 */
export const formatPercentage = (
  value: number | string,
  decimalPlaces = 2
): string => {
  let numValue: number;

  if (typeof value === "string") {
    numValue = parseFloat(value) || 0;
  } else {
    numValue = value || 0;
  }

  return `${numValue.toFixed(decimalPlaces)}%`;
};
