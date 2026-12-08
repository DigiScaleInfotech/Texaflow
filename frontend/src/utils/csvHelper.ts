import Papa from "papaparse";

// Function to parse CSV file with improved error handling and debugging
export const parseCSV = (file: File): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    console.log(
      `Starting to parse CSV file: ${file.name}, size: ${file.size} bytes, type: ${file.type}`
    );

    // Check file size
    if (file.size === 0) {
      console.error("File is empty");
      reject(new Error("File is empty"));
      return;
    }

    // Create blob to read file
    const blob = new Blob([file], { type: file.type || "text/csv" });

    // Create a FileReader with appropriate event handlers
    const reader = new FileReader();

    reader.onload = (event: ProgressEvent<FileReader>) => {
      try {
        if (!event.target || !event.target.result) {
          console.error("FileReader result is null or undefined");
          reject(new Error("Failed to read file content"));
          return;
        }

        const csvText = event.target.result as string;
        console.log(
          `Successfully read CSV file, content length: ${csvText.length} characters`
        );

        // Use PapaParse to parse the CSV text
        Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            console.log(
              `CSV parsing complete. Rows: ${results.data.length}, Errors: ${results.errors.length}`
            );

            if (results.errors && results.errors.length > 0) {
              console.warn("CSV parsing had errors:", results.errors);
              // Only reject if the errors are critical
              if (
                results.data.length === 0 ||
                results.errors.some(
                  (e) => e.type === "Delimiter" || e.type === "Quotes"
                )
              ) {
                reject(
                  new Error(`CSV parsing error: ${results.errors[0].message}`)
                );
                return;
              }
            }

            if (results.data.length === 0) {
              console.warn(
                "CSV parsed successfully but contained no data rows"
              );
            }

            resolve(results.data);
          },
          error: (error: any) => {
            console.error("Papa parse error:", error);
            reject(error);
          },
        });
      } catch (error) {
        console.error("Error in FileReader onload handler:", error);
        reject(error);
      }
    };

    reader.onerror = () => {
      console.error("FileReader error event triggered");
      // Log additional information about the file
      console.error(
        `File details: name=${file.name}, size=${file.size}, type=${
          file.type
        }, lastModified=${new Date(file.lastModified).toISOString()}`
      );
      reject(
        new Error("Failed to read the file. Please check file permissions.")
      );
    };

    reader.onabort = () => {
      console.warn("FileReader operation was aborted");
      reject(new Error("File reading was aborted"));
    };

    // Start reading the blob as text
    try {
      console.log("Starting to read file as text");
      reader.readAsText(blob);
    } catch (error) {
      console.error("Error initiating file read:", error);
      reject(
        new Error(
          `Cannot read file: ${
            error instanceof Error ? error.message : String(error)
          }`
        )
      );
    }
  });
};

// Function to generate CSV content from data
export const generateCSV = (
  data: any[],
  headers?: { [key: string]: string }
): string => {
  // Transform data if headers mapping is provided
  const csvData = headers
    ? data.map((item) => {
        const row: { [key: string]: any } = {};
        Object.entries(headers).forEach(([csvHeader, dataKey]) => {
          row[csvHeader] = getNestedValue(item, dataKey);
        });
        return row;
      })
    : data;

  return Papa.unparse(csvData);
};

// Helper to get nested values from an object using dot notation
const getNestedValue = (obj: any, path: string): any => {
  return path
    .split(".")
    .reduce(
      (prev, curr) => (prev && prev[curr] !== undefined ? prev[curr] : ""),
      obj
    );
};

// CSV headers mapping for bill export
export const billCSVHeaders = {
  "Invoice Number": "invoiceId",
  "Bill Number": "billNumber",
  "Customer/Vendor Name": "customerName",
  "Customer/Vendor Email": "customerEmail",
  "Customer/Vendor Phone": "customerPhone",
  "Bill Type": "billType",
  "Issue Date": "issueDate",
  "Due Date": "dueDate",
  Subtotal: "subtotal",
  Tax: "tax",
  Discount: "discount",
  "Total Amount": "total",
  "Amount Paid": "amountPaid",
  "Amount Remaining": "amountRemaining",
  "Payment Status": "paymentStatus",
  "Payment Method": "paymentMethod",
  Status: "status",
  Notes: "notes",
};

/**
 * Validates bill data from CSV
 */
export function validateBillData(data: any[]): {
  valid: boolean;
  errors: string[];
  validData: any[];
} {
  const errors: string[] = [];
  const validData: any[] = [];

  // Early validation for empty data
  if (!data || data.length === 0) {
    errors.push("No data found in CSV");
    return { valid: false, errors, validData };
  }

  data.forEach((row, index) => {
    const rowErrors: string[] = [];
    const rowNumber = index + 1;

    // Required fields check
    const requiredFields = ["customerName", "billType", "total"];
    requiredFields.forEach((field) => {
      if (!row[field]) {
        rowErrors.push(`Row ${rowNumber}: Missing required field "${field}"`);
      }
    });

    // Type validation for numeric fields
    const numericFields = [
      "subtotal",
      "tax",
      "discount",
      "total",
      "amountPaid",
      "amountRemaining",
    ];
    numericFields.forEach((field) => {
      if (row[field] && isNaN(Number(row[field]))) {
        rowErrors.push(`Row ${rowNumber}: Field "${field}" must be a number`);
      }
    });

    // Bill type validation
    if (
      row.billType &&
      !["sales", "purchase", "expense"].includes(row.billType.toLowerCase())
    ) {
      rowErrors.push(
        `Row ${rowNumber}: Invalid bill type "${row.billType}". Must be "sales", "purchase", or "expense"`
      );
    }

    // Date validation
    const dateFields = ["issueDate", "dueDate"];
    dateFields.forEach((field) => {
      if (row[field] && isNaN(Date.parse(row[field]))) {
        rowErrors.push(`Row ${rowNumber}: Invalid date format for ${field}`);
      }
    });

    // If no errors, add to valid data
    if (rowErrors.length === 0) {
      // Process the row data
      validData.push({
        ...row,
        // Ensure numeric fields are numbers
        subtotal: row.subtotal ? Number(row.subtotal) : 0,
        tax: row.tax ? Number(row.tax) : 0,
        discount: row.discount ? Number(row.discount) : 0,
        total: row.total ? Number(row.total) : 0,
        amountPaid: row.amountPaid ? Number(row.amountPaid) : 0,
        amountRemaining: row.amountRemaining ? Number(row.amountRemaining) : 0,
        // Handle items if present
        items: row.items
          ? typeof row.items === "string"
            ? JSON.parse(row.items)
            : row.items
          : [],
      });
    } else {
      // Add errors to the main errors array
      errors.push(...rowErrors);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
    validData,
  };
}

/**
 * Generate a CSV template for bill import
 */
export function generateBillCSVTemplate(): string {
  // Create comprehensive CSV header with ALL fields that might be imported
  const header = [
    "customerName",
    "customerEmail",
    "customerPhone",
    "companyName",
    "customerId",
    "invoiceId",
    "billingStreet",
    "billingCity",
    "billingState",
    "billingZip",
    "billingCountry",
    "billingDistrict",
    "billingTown",
    "issueDate",
    "dueDate",
    "billType",
    "paymentMethod",
    "paymentStatus",
    "subtotal",
    "tax",
    "discount",
    "total",
    "amountPaid",
    "amountRemaining",
    "notes",
    "status",
    "gstNumber",
    "panNumber",
    "items",
  ];

  // Create example row matching all header fields
  const exampleRow = [
    "John Doe",
    "john@example.com",
    "9876543210",
    "ABC Company",
    "", // customerId (leave blank for new customer)
    "", // invoiceId (leave blank for auto-generation)
    "123 Main St",
    "Mumbai",
    "Maharashtra",
    "400001",
    "India",
    "South Mumbai", // billingDistrict
    "Colaba", // billingTown
    new Date().toISOString().split("T")[0],
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    "sales",
    "cash",
    "unpaid", // paymentStatus
    "1000",
    "180",
    "0",
    "1180",
    "0",
    "1180",
    "Sample invoice",
    "draft", // status
    "22AAAAA0000A1Z5", // gstNumber
    "AAAAA0000A", // panNumber
    '[{"description":"Product 1","quantity":1,"unitPrice":1000},{"description":"Product 2","quantity":1,"unitPrice":180}]', // items as JSON string
  ];

  // Create the CSV content
  return [header.join(","), exampleRow.join(",")].join("\n");
}

/**
 * Convert bills to CSV format for export
 */
export function convertBillsToCSV(bills: any[]): string {
  if (!bills || bills.length === 0) {
    return generateBillCSVTemplate();
  }

  // Use the same header as the template for consistency
  const header = [
    "customerName",
    "customerEmail",
    "customerPhone",
    "companyName",
    "customerId",
    "invoiceId",
    "billingStreet",
    "billingCity",
    "billingState",
    "billingZip",
    "billingCountry",
    "billingDistrict",
    "billingTown",
    "issueDate",
    "dueDate",
    "billType",
    "paymentMethod",
    "paymentStatus",
    "subtotal",
    "tax",
    "discount",
    "total",
    "amountPaid",
    "amountRemaining",
    "notes",
    "status",
    "gstNumber",
    "panNumber",
    "items",
  ];

  // Convert bills to rows
  const rows = bills.map((bill) => {
    // Extract billing address components from the complex object
    const billingAddress = bill.billingAddress || {};

    // Format items as JSON string
    const itemsJson = JSON.stringify(bill.items || []);

    return [
      bill.customerName || "",
      bill.customerEmail || "",
      bill.customerPhone || "",
      bill.companyName || "",
      bill.customerId || "",
      bill.invoiceId || "",
      billingAddress.street || "",
      billingAddress.city || "",
      billingAddress.state || "",
      billingAddress.zip || billingAddress.postalCode || "",
      billingAddress.country || "India",
      billingAddress.district || "",
      billingAddress.town || "",
      bill.issueDate
        ? new Date(bill.issueDate).toISOString().split("T")[0]
        : "",
      bill.dueDate ? new Date(bill.dueDate).toISOString().split("T")[0] : "",
      bill.billType || "sales",
      bill.paymentMethod || "",
      bill.paymentStatus || "unpaid",
      bill.subtotal || 0,
      bill.tax || 0,
      bill.discount || 0,
      bill.total || 0,
      bill.amountPaid || 0,
      bill.amountRemaining || 0,
      bill.notes || "",
      bill.status || "draft",
      bill.gstNumber || "",
      bill.panNumber || "",
      itemsJson,
    ]
      .map((value) =>
        // Escape quotes in strings and wrap text fields in quotes
        typeof value === "string" ? `"${value.replace(/"/g, '""')}"` : value
      )
      .join(",");
  });

  // Combine header and rows
  return [header.join(","), ...rows].join("\n");
}
