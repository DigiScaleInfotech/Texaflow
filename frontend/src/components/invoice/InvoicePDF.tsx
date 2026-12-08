import React, { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Download, Printer } from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import styles from "./invoice.module.css";

interface InvoiceProps {
  invoiceNumber?: string;
  date?: string;
  customerName?: string;
  customerAddress?: string;
  customerGST?: string;
  customerState?: string;
  broker?: string;
  items?: Array<{
    id: number;
    description: string;
    quantity: number;
    weight: number;
    cartoon: number;
    rate: number;
    amount: number;
  }>;
  bankDetails?: {
    name: string;
    accountNumber: string;
    ifsc: string;
  };
}

const InvoicePDF: React.FC<InvoiceProps> = ({
  invoiceNumber = "INV-001",
  date = new Date().toLocaleDateString(),
  customerName = "Customer Name",
  customerAddress = "Customer Address",
  customerGST = "GST12345678901234",
  customerState = "24-Gujarat",
  broker = "Direct",
  items = [
    {
      id: 1,
      description: "12 VSF",
      quantity: 198,
      weight: 0,
      cartoon: 0,
      rate: 5100.0,
      amount: 1009800.0,
    },
  ],
  bankDetails = {
    name: "State Bank of India",
    accountNumber: "12345678901234",
    ifsc: "SBIN0012345",
  },
}) => {
  const invoiceRef = useRef<HTMLDivElement>(null);

  // Calculate subtotal
  const subtotal = items.reduce((acc, item) => acc + item.amount, 0);
  // Calculate GST (18%)
  const gst = subtotal * 0.18;
  // Calculate total
  const total = subtotal + gst;

  const downloadInvoice = async () => {
    if (!invoiceRef.current) return;

    try {
      // Show loading state
      console.log("Generating PDF...");

      // Set the canvas scale for better quality
      const scale = 2;

      // Create the canvas
      const canvas = await html2canvas(invoiceRef.current, {
        scale: scale,
        useCORS: true,
        logging: false,
        allowTaint: true,
        backgroundColor: "#ffffff",
      });

      // Create PDF with A4 dimensions (210mm x 297mm)
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      // Calculate dimensions to fit the canvas to A4
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // Add the canvas as an image to the PDF
      const imgData = canvas.toDataURL("image/jpeg", 1.0);
      pdf.addImage(imgData, "JPEG", 0, 0, imgWidth, imgHeight);

      // Save the PDF
      pdf.save(`Invoice-${invoiceNumber}.pdf`);

      console.log("PDF generated successfully");
    } catch (error) {
      console.error("Error generating PDF:", error);
    }
  };

  const printInvoice = () => {
    if (!invoiceRef.current) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write("<html><head><title>Print Invoice</title>");

    // Add the same styles to the print window
    printWindow.document.write(`<style>${styles}</style>`);

    printWindow.document.write("</head><body>");
    printWindow.document.write(invoiceRef.current.outerHTML);
    printWindow.document.write("</body></html>");

    printWindow.document.close();
    printWindow.focus();

    // Wait for resources to load before printing
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 1000);
  };

  return (
    <div className="flex flex-col items-center">
      <div className="mb-4 flex gap-2">
        <Button
          onClick={downloadInvoice}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Download className="mr-2 h-4 w-4" />
          Download PDF
        </Button>
        <Button onClick={printInvoice} variant="outline">
          <Printer className="mr-2 h-4 w-4" />
          Print Invoice
        </Button>
      </div>

      {/* Invoice Template */}
      <div ref={invoiceRef} className={styles.invoice}>
        <div className={styles.invoiceContainer}>
          {/* Header */}
          <div className={styles.header}>TEXAFLOW</div>

          {/* Company Address */}
          <div className={styles.companyAddress}>
            PLOT NO. 500, 501, XYZ TEXTILE PARK, V-4, PARYA GAM, OLPAD, SURAT,
            GUJARAT
          </div>

          {/* Contact */}
          <div className={styles.contactInfo}>Mo : 9099226483</div>

          {/* Invoice Title */}
          <div className={styles.invoiceTitle}>Tax Invoice</div>

          {/* Party details */}
          <div className={styles.partyDetails}>M/s. : {customerName}</div>
          <div className={styles.customerAddress}>{customerAddress}</div>

          {/* GST */}
          <div className={styles.gstInfo}>GST No.</div>
          <div className={styles.gstValue}>{customerGST}</div>

          {/* State Code */}
          <div className={styles.stateCode}>State Code :</div>
          <div className={styles.stateValue}>{customerState}</div>

          {/* Invoice Number */}
          <div className={styles.invoiceNumber}>INV NO.</div>
          <div className={styles.invoiceNumberValue}>{invoiceNumber}</div>

          {/* Date */}
          <div className={styles.dateLabel}>Date :</div>
          <div className={styles.dateValue}>{date}</div>

          {/* Broker */}
          <div className={styles.broker}>Broker :</div>
          <div className={styles.brokerValue}>{broker}</div>

          {/* Table Header */}
          <div className={styles.tableHeader}></div>
          <div className={styles.tableCol1}>No</div>
          <div className={styles.tableCol2}>DESCRIPTION</div>
          <div className={styles.tableCol3}>Qty</div>
          <div className={styles.tableCol4}>Weight</div>
          <div className={styles.tableCol5}>Cartoon</div>
          <div className={styles.tableCol6}>Rate</div>
          <div className={styles.tableCol7}>Amount</div>

          {/* Table grid lines */}
          <div className={styles.tableLine1}></div>
          <div className={styles.tableLine2}></div>
          <div className={styles.tableLine3}></div>
          <div className={styles.tableLine4}></div>
          <div className={styles.tableLine5}></div>
          <div className={styles.tableLine6}></div>
          <div className={styles.tableLine7}></div>

          {/* Items */}
          {items.map((item, index) => (
            <React.Fragment key={item.id}>
              <div className={styles[`item${index + 1}No`]}>{item.id}</div>
              <div className={styles[`item${index + 1}Desc`]}>
                {item.description}
              </div>
              <div className={styles[`item${index + 1}Qty`]}>
                {item.quantity}
              </div>
              <div className={styles[`item${index + 1}Weight`]}>
                {item.weight}
              </div>
              <div className={styles[`item${index + 1}Cartoon`]}>
                {item.cartoon}
              </div>
              <div className={styles[`item${index + 1}Rate`]}>
                {item.rate.toFixed(2)}
              </div>
              <div className={styles[`item${index + 1}Amount`]}>
                {item.amount.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
            </React.Fragment>
          ))}

          {/* Totals */}
          <div className={styles.subtotalHeader}></div>
          <div className={styles.subtotalLabel}>Subtotal</div>
          <div className={styles.subtotalValue}>
            {subtotal.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>

          {/* GST */}
          <div className={styles.gstLabel}>GST</div>
          <div className={styles.gstRate}>18%</div>
          <div className={styles.gstValue}>
            {gst.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>

          {/* Total */}
          <div className={styles.totalHeader}></div>
          <div className={styles.totalLabel}>Total Amount :</div>
          <div className={styles.totalValue}>
            {total.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>

          {/* Bank Details */}
          <div className={styles.bankDetailsTitle}>Bank Details:</div>
          <div className={styles.bankName}>Bank Name :</div>
          <div className={styles.bankNameValue}>{bankDetails.name}</div>
          <div className={styles.bankAccount}>Bank A/c :</div>
          <div className={styles.bankAccountValue}>
            {bankDetails.accountNumber}
          </div>
          <div className={styles.bankIfsc}>Bank Ifsc :</div>
          <div className={styles.bankIfscValue}>{bankDetails.ifsc}</div>

          {/* Terms and Conditions */}
          <div className={styles.termsTitle}>Terms and Conditions :</div>
          <div className={styles.terms1}>
            The Goods are dispatched on your account and at your risk and
            responsibility.
          </div>
          <div className={styles.terms2}>
            Any complaint regarding goods should be reported in writing within
            24 hours of the receipt of the goods.
          </div>
          <div className={styles.terms3}>Goods sold will not taken back.</div>
          <div className={styles.terms4}>
            Payment will be accepted only by A/c payee's draft/cheque
          </div>
          <div className={styles.terms5}>
            Interest at 2.0% per month charged on account not paid within due
            course.
          </div>
          <div className={styles.terms6}>
            Subject to SURAT Jurisdiction. E. & O.E.
          </div>
          <div className={styles.terms7}>No Dyeing guarantee.</div>

          {/* Signature */}
          <div className={styles.forTitle}>FOR TEXAFLOW</div>
          <div className={styles.signature}>AUTHORISED SIGNATORY</div>
        </div>
      </div>
    </div>
  );
};

export default InvoicePDF;
