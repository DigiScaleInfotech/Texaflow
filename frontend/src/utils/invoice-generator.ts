import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { toast } from "./toast";

interface InvoiceGeneratorOptions {
  filename?: string;
  orientation?: "portrait" | "landscape";
  format?: string | number[];
  unit?: "em" | "mm" | "pt" | "px" | "in" | "cm" | "ex" | "pc";
}

export const generateInvoicePDF = async (
  elementRef: React.RefObject<HTMLElement>,
  options: InvoiceGeneratorOptions = {}
): Promise<Blob | null> => {
  const {
    filename = "invoice.pdf",
    orientation = "portrait",
    format = "a4",
    unit = "mm",
  } = options;

  if (!elementRef.current) {
    toast.error("Error generating invoice: Element not found");
    return null;
  }

  try {
    // Show loading toast
    const loadingToast = toast.info("Generating invoice...");

    // Set scale for better quality
    const scale = 2;

    // Create the canvas
    const canvas = await html2canvas(elementRef.current, {
      scale: scale,
      useCORS: true,
      logging: false,
      allowTaint: true,
      backgroundColor: "#ffffff",
    });

    // Create PDF with A4 dimensions
    const pdf = new jsPDF({
      orientation,
      unit,
      format,
    });

    // Calculate dimensions to fit the canvas to PDF
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    // Calculate the ratio to fit content properly
    const ratio = Math.min(pdfWidth / canvasWidth, pdfHeight / canvasHeight);

    // Calculate dimensions for the image in the PDF
    const imgWidth = canvasWidth * ratio;
    const imgHeight = canvasHeight * ratio;

    // Center the image on the page
    const x = (pdfWidth - imgWidth) / 2;
    const y = (pdfHeight - imgHeight) / 2;

    // Add the canvas as an image to the PDF
    const imgData = canvas.toDataURL("image/jpeg", 1.0);
    pdf.addImage(imgData, "JPEG", x, y, imgWidth, imgHeight);

    // Generate PDF blob
    const pdfBlob = pdf.output("blob");

   
    toast.success("Invoice generated successfully");

    return pdfBlob;
  } catch (error) {
    console.error("Error generating invoice PDF:", error);
    toast.error("Failed to generate invoice");
    return null;
  }
};

export const downloadInvoicePDF = async (
  elementRef: React.RefObject<HTMLElement>,
  billNumber: string | number = "invoice",
  options: InvoiceGeneratorOptions = {}
): Promise<void> => {
  try {
    const filename = options.filename || `Invoice-${billNumber}.pdf`;
    const pdfBlob = await generateInvoicePDF(elementRef, {
      ...options,
      filename,
    });

    if (pdfBlob) {
      // Method 1: Using download attribute (modern browsers)
      const downloadLink = document.createElement("a");
      const blobUrl = URL.createObjectURL(pdfBlob);
      downloadLink.href = blobUrl;
      downloadLink.download = filename;
      downloadLink.style.display = "none";

      // Append to body, click, and clean up
      document.body.appendChild(downloadLink);
      downloadLink.click();

      // Short delay before cleanup to ensure download starts
      setTimeout(() => {
        document.body.removeChild(downloadLink);
        URL.revokeObjectURL(blobUrl);
      }, 100);

      // Method 2: Alternative approach for some browsers
      // For browsers that might have issues with the above method
      setTimeout(() => {
        // Create an iframe and force download (backup method)
        try {
          const blob = new Blob([pdfBlob], { type: "application/pdf" });
          const fileURL = window.URL.createObjectURL(blob);
          const fileLink = document.createElement("a");
          fileLink.href = fileURL;
          fileLink.setAttribute("download", filename);
          document.body.appendChild(fileLink);
          fileLink.click();
          document.body.removeChild(fileLink);
        } catch (backupError) {
          console.error("Backup download method failed:", backupError);
        }
      }, 200);

      toast.success("Invoice downloaded successfully");
    }
  } catch (error) {
    console.error("Error downloading invoice:", error);
    toast.error("Failed to download invoice. Please try again.");

    // Try direct browser download as last resort
    try {
      if (elementRef.current) {
        const pdf = new jsPDF({
          orientation: options.orientation || "portrait",
          unit: options.unit || "mm",
          format: options.format || "a4",
        });

        pdf.html(elementRef.current, {
          callback: function (doc) {
            doc.save(options.filename || `Invoice-${billNumber}.pdf`);
          },
          x: 10,
          y: 10,
        });
      }
    } catch (fallbackError) {
      console.error("Fallback download method failed:", fallbackError);
      toast.error("All download methods failed. Please try again later.");
    }
  }
};
