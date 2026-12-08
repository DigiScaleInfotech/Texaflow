import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { Challan } from "@/types/challan";

export function generateChallanPdf(challan: Challan, companyDetails?: any) {
  try {
    const doc = new jsPDF();

    const companyName = companyDetails?.organizationName || "";
    const rawAddr = companyDetails?.organizationAddress;
    const companyAddress =
      typeof rawAddr === "string" ? rawAddr.trim() : (rawAddr?.street || "").trim();
    const companyPhone = companyDetails?.phoneNumber || "";
    const companyGst = companyDetails?.gstNumber || "";

    const customerName = challan.customerName || challan.customer?.name || "Customer";
    const customerCompany = challan.companyName || challan.customer?.companyName || "";
    const customerPhone = challan.customerPhone || challan.customer?.phone || "";
    const customerGst = challan.customer?.gstNumber || (challan as any).customerGst || "";

    let customerAddress = "";
    if (challan.deliveryAddress) {
      if (typeof challan.deliveryAddress === "string") {
        customerAddress = challan.deliveryAddress;
      } else if (typeof challan.deliveryAddress === "object") {
        const a: any = challan.deliveryAddress;
        customerAddress = [a.street, a.city, a.state, a.postalCode || a.zip, a.country].filter(Boolean).join(", ");
      }
    } else if (challan.customer?.address) {
      const a: any = challan.customer.address;
      if (typeof a === "string") {
        customerAddress = a;
      } else if (typeof a === "object") {
        customerAddress = [a.street, a.city, a.state, a.postalCode || a.zip, a.country].filter(Boolean).join(", ");
      }
    }

    const challanDate = new Date(challan.challanDate || new Date()).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const deliveryDate = challan.deliveryDate
      ? new Date(challan.deliveryDate).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "Immediate";

    // Document Properties
    doc.setProperties({
      title: `Challan ${challan.ch_id}`,
      subject: "Delivery Challan",
      author: companyName,
      creator: "TexaLive Textile ERP",
    });

    // Top Banner
    doc.setFillColor(243, 244, 246);
    doc.rect(14, 12, 182, 14, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(17, 24, 39);
    doc.text(companyName.toUpperCase(), 105, 21, { align: "center" });

    // Subheader
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(75, 85, 99);
    doc.text(companyAddress, 105, 31, { align: "center" });

    // Info Bar
    doc.setDrawColor(209, 213, 219);
    doc.line(14, 35, 196, 35);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(31, 41, 55);
    const shortChId = String(challan.ch_id || "CH-1").replace(/^CHAL-/i, "CH-");
    doc.text(shortChId, 14, 41);
    doc.setTextColor(37, 99, 235);
    doc.text("DELIVERY CHALLAN", 105, 41, { align: "center" });
    doc.setTextColor(31, 41, 55);
    doc.text(`DATE: ${challanDate}`, 196, 41, { align: "right" });

    doc.line(14, 45, 196, 45);

    // Deliver To Box (Left)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(107, 114, 128);
    doc.text("DELIVER TO:", 14, 52);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(17, 24, 39);
    doc.text(customerName, 14, 57);

    let y = 57;
    if (customerCompany && customerCompany !== customerName) {
      y += 5;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(55, 65, 81);
      doc.text(customerCompany, 14, y);
    }

    if (customerAddress) {
      y += 5;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(75, 85, 99);
      const splitAddr = doc.splitTextToSize(customerAddress, 85);
      doc.text(splitAddr, 14, y);
      y += (splitAddr.length - 1) * 4;
    }

    if (customerPhone) {
      y += 5;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(75, 85, 99);
      doc.text(`Mo: ${customerPhone}`, 14, y);
    }

    if (customerGst) {
      y += 5;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(75, 85, 99);
      doc.text(`GST No: ${customerGst}`, 14, y);
    }

    // Transport Details Box (Right)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(107, 114, 128);
    doc.text("TRANSPORT DETAILS:", 115, 52);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(55, 65, 81);
    doc.text(`Vehicle No: ${challan.vehicleNumber || "Direct / Self"}`, 115, 58);
    doc.text(`Transport: ${challan.transportName || "N/A"}`, 115, 64);
    doc.text(`LR / Bilty No: ${challan.lrNumber || "N/A"}`, 115, 70);
    doc.text(`Delivery Date: ${deliveryDate}`, 115, 76);

    // Table Data
    const tableStartY = Math.max(y + 8, 82);

    const tableRows = (challan.items || []).map((item, idx) => {
      const prodName =
        item.productName ||
        (item as any).product?.name ||
        item.description ||
        `Item ${idx + 1}`;
      const desc = item.description && item.description !== prodName ? `\n${item.description}` : "";

      return [
        (idx + 1).toString(),
        prodName + desc,
        item.hsnCode || "-",
        Number(item.quantity || 0).toString(),
        item.weight !== undefined && item.weight !== null ? Number(item.weight).toFixed(2) : "-",
        item.unit || "KG",
        item.carton !== undefined && item.carton !== null ? item.carton.toString() : "-",
        `₹${Number(item.unitPrice || 0).toFixed(2)}`,
        `₹${Number(item.total || 0).toFixed(2)}`,
      ];
    });

    const tableOptions: any = {
      startY: tableStartY,
      head: [["SR", "Description", "HSN", "Qty", "Weight", "Unit", "Cartoon", "Rate", "Amount"]],
      body: tableRows,
      theme: "grid",
      headStyles: {
        fillColor: [31, 41, 55],
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 8.5,
        halign: "center",
      },
      styles: {
        font: "helvetica",
        fontSize: 8.5,
        cellPadding: 2.5,
        textColor: [17, 24, 39],
      },
      columnStyles: {
        0: { halign: "center", cellWidth: 10 },
        1: { halign: "left" },
        2: { halign: "center", cellWidth: 18 },
        3: { halign: "right", cellWidth: 16 },
        4: { halign: "right", cellWidth: 18 },
        5: { halign: "center", cellWidth: 14 },
        6: { halign: "right", cellWidth: 16 },
        7: { halign: "right", cellWidth: 22 },
        8: { halign: "right", cellWidth: 25 },
      },
    };

    // Safely execute autoTable regardless of plugin registration method
    if (typeof (doc as any).autoTable === "function") {
      (doc as any).autoTable(tableOptions);
    } else if (typeof autoTable === "function") {
      autoTable(doc, tableOptions);
    } else if (typeof (autoTable as any)?.default === "function") {
      (autoTable as any).default(doc, tableOptions);
    }

    const finalY =
      (doc as any).lastAutoTable?.finalY ??
      tableStartY + tableRows.length * 9 + 20;

    // Totals Section
    const totalQty = (challan.items || []).reduce(
      (sum, item) => sum + (Number(item.quantity) || 0),
      0
    );
    const totalWeight = (challan.items || []).reduce(
      (sum, item) => sum + (Number(item.weight) || 0),
      0
    );
    const totalCarton = (challan.items || []).reduce(
      (sum, item) => sum + (Number(item.carton) || 0),
      0
    );
    const totalAmount = Number(challan.total || 0);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(31, 41, 55);
    doc.text(
      `Total Qty: ${totalQty} pcs  |  Total Weight: ${totalWeight.toFixed(2)} KG  |  Cartons: ${totalCarton}`,
      14,
      finalY + 6
    );

    doc.setFontSize(11);
    doc.setTextColor(17, 24, 39);
    doc.text(
      `Total: ₹${totalAmount.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
      })}`,
      196,
      finalY + 6,
      { align: "right" }
    );

    // Notes
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(107, 114, 128);
    doc.text(
      challan.notes ||
        "Goods received in good condition. Subject to local jurisdiction.",
      14,
      finalY + 16
    );

    // Signatures
    const pageHeight = doc.internal.pageSize.height;
    const signY = Math.min(finalY + 38, pageHeight - 20);

    doc.setDrawColor(156, 163, 175);
    doc.line(14, signY, 60, signY);
    doc.text("Receiver's Signature", 14, signY + 5);

    doc.line(150, signY, 196, signY);
    doc.text("Authorized Signatory", 150, signY + 5);

    // Save the PDF
    const shortChName = String(challan.ch_id || challan.id).replace(/^CHAL-/i, "CH-");
    doc.save(`${shortChName}.pdf`);
    return true;
  } catch (error) {
    console.error("Error generating challan PDF:", error);
    throw error;
  }
}
