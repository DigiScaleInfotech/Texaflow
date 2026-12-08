import PDFDocument from "pdfkit";
import { Bill } from "../entities/bill.entity";
import { BillItem } from "../entities/bill-item.entity";
import { Challan } from "../entities/challan.entity";
import { ChallanItem } from "../entities/challan-item.entity";
import { Response } from "express";
import { format } from "date-fns";
import path from "path";
import fs from "fs";

/**
 * PDFService generates PDF documents for bills/invoices using pdfkit.
 */
export class PDFService {
  /**
   * Format numbers in Indian format with K, Lakh, Cr abbreviations
   */
  static formatIndianCurrency(num: number): string {
    // Show as is for small amounts
    return num.toFixed(2);
  }

  /**
   * Truncate text to fit in specified width
   */
  static truncateText(text: string, maxLength: number): string {
    if (!text) return "";
    return text.length > maxLength
      ? text.substring(0, maxLength - 3) + "..."
      : text;
  }

  /**
   * Convert number to Indian words representation
   */
  static numberToIndianWords(num: number): string {
    const a = [
      "", "One ", "Two ", "Three ", "Four ", "Five ", "Six ", "Seven ", "Eight ", "Nine ",
      "Ten ", "Eleven ", "Twelve ", "Thirteen ", "Fourteen ", "Fifteen ", "Sixteen ",
      "Seventeen ", "Eighteen ", "Nineteen ",
    ];
    const b = [
      "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety",
    ];

    const n = Math.floor(Math.abs(num));
    if (n === 0) return "Zero";

    const inWords = (num: number): string => {
      let str = "";
      if (num > 99) {
        str += a[Math.floor(num / 100)] + "Hundred ";
        num %= 100;
      }
      if (num > 19) {
        str += b[Math.floor(num / 10)] + " " + a[num % 10];
      } else if (num > 0) {
        str += a[num];
      }
      return str;
    };

    let result = "";
    const crores = Math.floor(n / 10000000);
    const lakhs = Math.floor((n % 10000000) / 100000);
    const thousands = Math.floor((n % 100000) / 1000);
    const hundreds = n % 1000;

    if (crores > 0) result += inWords(crores) + "Crore ";
    if (lakhs > 0) result += inWords(lakhs) + "Lakh ";
    if (thousands > 0) result += inWords(thousands) + "Thousand ";
    if (hundreds > 0) result += inWords(hundreds);

    return result.trim();
  }

  /**
   * Generate a PDF for a delivery challan in A5 format matching textile standard
   */
  static async generateChallanPDF(
    challan: Challan,
    res: Response,
    orgData?: any
  ): Promise<void> {
    const doc = new PDFDocument({
      margin: 15,
      size: "A5",
      bufferPages: true,
    });

    const challanFilename = String(challan.ch_id || challan.id).replace(/^CHAL-/i, "CH-");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${challanFilename}.pdf`
    );

    doc.pipe(res);
    doc.font("Helvetica");
    doc.fillColor("#000000");

    const pageWidth = doc.page.width;   // ~419.53 pt
    const pageHeight = doc.page.height; // ~595.28 pt

    const startX = 15;
    const startY = 15;
    const contentWidth = pageWidth - 30; // ~389.53 pt
    const endX = startX + contentWidth;  // ~404.53 pt
    const endY = pageHeight - 15;        // ~580.28 pt

    // 1. Single unified outer border for the whole document (NO box inside box!)
    doc.lineWidth(0.75).strokeColor("#000000");
    doc.rect(startX, startY, contentWidth, endY - startY).stroke();

    // 2. Header: Company Name Banner (light gray fill, single divider)
    const bannerHeight = 22;
    doc.rect(startX, startY, contentWidth, bannerHeight).fill("#e5e7eb");
    doc.moveTo(startX, startY + bannerHeight).lineTo(endX, startY + bannerHeight).stroke();
    const sellerHeaderName = (orgData?.name || "").trim().toUpperCase();
    doc
      .fontSize(12)
      .font("Helvetica-Bold")
      .fillColor("#000000")
      .text(sellerHeaderName, startX, startY + 5.5, {
        align: "center",
        width: contentWidth,
      });

    // 3. Company Address Line (Street Address only, optional)
    let companyAddress = "";
    if (typeof orgData?.address === "string") {
      companyAddress = orgData.address.trim();
    } else if (typeof orgData?.address === "object" && orgData.address) {
      const a = orgData.address.organizationAddress || orgData.address;
      companyAddress = typeof a.street === "string" ? a.street.trim() : "";
    }

    const addressY = startY + bannerHeight; // 37
    const addressHeight = companyAddress ? 14 : 0;
    if (companyAddress) {
      doc
        .fontSize(7)
        .font("Helvetica-Bold")
        .fillColor("#111827")
        .text(companyAddress.toUpperCase(), startX, addressY + 3.5, {
          align: "center",
          width: contentWidth,
        });
    }

    // Single horizontal line below company address (when present)
    const subBarY = addressY + addressHeight;
    if (companyAddress) {
      doc.moveTo(startX, subBarY).lineTo(endX, subBarY).stroke();
    }

    // 4. Sub-bar: Challan No (Short CH-1/CH-2) | Delivery Challan | Date
    const subBarHeight = 15;
    const shortChId = String(challan.ch_id || "CH-1").replace(/^CHAL-/i, "CH-");
    doc
      .fontSize(7.5)
      .font("Helvetica-Bold")
      .fillColor("#000000")
      .text(shortChId, startX + 5, subBarY + 4, { align: "left" });

    doc
      .fontSize(8.5)
      .font("Helvetica-Bold")
      .fillColor("#000000")
      .text("DELIVERY CHALLAN", startX, subBarY + 3.5, {
        align: "center",
        width: contentWidth,
      });

    const challanDateStr = challan.challanDate
      ? format(new Date(challan.challanDate), "dd/MM/yyyy")
      : format(new Date(), "dd/MM/yyyy");

    doc
      .fontSize(7.5)
      .font("Helvetica-Bold")
      .fillColor("#000000")
      .text(`DATE : ${challanDateStr}`, endX - 110, subBarY + 4, {
        align: "right",
        width: 105,
      });

    // Single horizontal line below sub-bar
    const partyBoxY = subBarY + subBarHeight; // 66
    doc.moveTo(startX, partyBoxY).lineTo(endX, partyBoxY).stroke();

    // 5. Party Details Section: Software User / Seller (Left) and Customer (Right)
    const partyBoxHeight = 44;
    const splitX1 = startX + contentWidth / 2; // ~209.76 pt
    const leftWidth = splitX1 - startX;
    const rightWidth = endX - splitX1;

    // Single vertical divider between Seller (left) and Buyer (right)
    doc.moveTo(splitX1, partyBoxY).lineTo(splitX1, partyBoxY + partyBoxHeight).stroke();

    // Left Column: Seller (Company)
    const sellerName = orgData?.name || "";
    const sellerPhone = orgData?.phone || "";

    doc
      .fontSize(7.5)
      .font("Helvetica-Bold")
      .text(`M/s. : ${sellerName}`, startX + 5, partyBoxY + 5, { width: leftWidth - 10 });

    if (companyAddress) {
      doc
        .fontSize(6.5)
        .font("Helvetica")
        .text(companyAddress, startX + 5, partyBoxY + 16, { width: leftWidth - 10, height: 16 });
    }

    if (sellerPhone) {
      doc
        .fontSize(6.5)
        .font("Helvetica-Bold")
        .text(`Mo : ${sellerPhone}`, startX + 5, partyBoxY + 31);
    }

    // Right Column: Buyer (Customer)
    const customerName = challan.customerName || challan.customer?.name || "Customer";
    const customerCompany = challan.companyName || challan.customer?.companyName || "";
    let customerDisplayName = customerName;
    if (customerCompany && !customerName.toLowerCase().includes(customerCompany.toLowerCase())) {
      customerDisplayName = `${customerName} ( ${customerCompany} )`;
    }

    let custAddr = "";
    if (challan.deliveryAddress) {
      if (typeof challan.deliveryAddress === "string") custAddr = challan.deliveryAddress;
      else if (typeof challan.deliveryAddress === "object") {
        const a: any = challan.deliveryAddress;
        custAddr = [a.street, a.city, a.state, a.postalCode || a.zip, a.country].filter(Boolean).join(", ");
      }
    } else if (challan.customer?.address) {
      const a: any = challan.customer.address;
      if (typeof a === "string") custAddr = a;
      else if (typeof a === "object") {
        custAddr = [a.street, a.city, a.state, a.postalCode || a.zip, a.country].filter(Boolean).join(", ");
      }
    }

    const customerPhone = challan.customerPhone || challan.customer?.phone || "";
    const rightX = splitX1 + 5;
    doc
      .fontSize(7.5)
      .font("Helvetica-Bold")
      .text(`M/s. : ${customerDisplayName}`, rightX, partyBoxY + 5, { width: rightWidth - 10 });

    if (custAddr) {
      doc
        .fontSize(6.5)
        .font("Helvetica")
        .text(custAddr, rightX, partyBoxY + 16, { width: rightWidth - 10, height: 16 });
    }

    if (customerPhone) {
      doc
        .fontSize(6.5)
        .font("Helvetica-Bold")
        .text(`Mo : ${customerPhone}`, rightX, partyBoxY + 31);
    }

    // Table starts directly below Party Details (NO transport row!)
    const tableTop = partyBoxY + partyBoxHeight; // 110 pt
    doc.moveTo(startX, tableTop).lineTo(endX, tableTop).stroke();

    // 6. Dynamic Items Table Header
    const defaultCols = [
      { key: "sr", label: "SR", enabled: true, align: "center" as const, baseWidth: 16 },
      { key: "item", label: "ITEM", enabled: true, align: "left" as const, baseWidth: 110 },
      { key: "hsnCode", label: "HSN CODE", enabled: true, align: "center" as const, baseWidth: 38 },
      { key: "qty", label: "QTY", enabled: true, align: "center" as const, baseWidth: 34 },
      { key: "weight", label: "WEIGHT", enabled: true, align: "center" as const, baseWidth: 34 },
      { key: "unit", label: "UNIT", enabled: true, align: "center" as const, baseWidth: 22 },
      { key: "carton", label: "CARTOON", enabled: true, align: "center" as const, baseWidth: 38 },
      { key: "rate", label: "RATE (RS.)", enabled: true, align: "right" as const, baseWidth: 46 },
      { key: "amount", label: "AMOUNT (RS.)", enabled: true, align: "right" as const, baseWidth: 55 },
    ];

    let activeCols = defaultCols;
    const customItemCols =
      orgData?.itemColumns || orgData?.challanColumns;
    if (customItemCols && Array.isArray(customItemCols) && customItemCols.length > 0) {
      const customColsMap = new Map(customItemCols.map((c: any) => [c.key, c]));
      activeCols = defaultCols
        .map((def) => {
          const custom: any = customColsMap.get(def.key);
          if (custom) {
            return {
              ...def,
              label: custom.label || def.label,
              enabled: custom.enabled !== undefined ? custom.enabled : def.enabled,
            };
          }
          return def;
        })
        .filter((col) => col.enabled !== false);
    }

    if (activeCols.length === 0) {
      activeCols = defaultCols.filter((c) => c.key === "sr" || c.key === "item" || c.key === "qty");
    }

    const totalBaseWidth = activeCols.reduce((sum, col) => sum + col.baseWidth, 0);
    const colWidths = activeCols.map((col, idx) => {
      if (idx === activeCols.length - 1) {
        const prevSum = activeCols
          .slice(0, idx)
          .reduce((s, c) => s + Math.round((c.baseWidth / totalBaseWidth) * contentWidth), 0);
        return contentWidth - prevSum;
      }
      return Math.round((col.baseWidth / totalBaseWidth) * contentWidth);
    });

    const splitX2 = startX + Math.round(contentWidth * 0.62);

    const tableHeaderHeight = 15;
    doc.rect(startX, tableTop, contentWidth, tableHeaderHeight).fill("#f3f4f6");
    doc.moveTo(startX, tableTop + tableHeaderHeight).lineTo(endX, tableTop + tableHeaderHeight).stroke();

    let hX = startX;
    doc.font("Helvetica-Bold").fontSize(6.5).fillColor("#000000");
    for (let i = 0; i < activeCols.length; i++) {
      const col = activeCols[i];
      doc.text(col.label, hX + 1, tableTop + 4, {
        width: colWidths[i] - 2,
        align: col.align || "center",
      });
      if (i > 0) {
        doc.moveTo(hX, tableTop).lineTo(hX, tableTop + tableHeaderHeight).stroke();
      }
      hX += colWidths[i];
    }

    // Table Rows
    let yPos = tableTop + tableHeaderHeight;
    let totalQty = 0;
    let totalWeight = 0;
    let totalCarton = 0;
    let totalAmount = 0;

    const rowHeight = 16;
    const items = challan.items || [];
    items.forEach((item: any, index: number) => {
      const qty = Number(item.quantity || 0);
      const weight = Number(item.weight || 0);
      const carton = Number(item.carton || 0);
      const unitPrice = Number(item.unitPrice || 0);
      const unitNum =
        parseFloat(String(item.unit || "").replace(/[^0-9.]/g, "")) || 0;
      const multiplier = unitNum > 0 ? unitNum : qty;
      const amount = Number(
        item.total !== undefined && item.total !== null
          ? item.total
          : multiplier * unitPrice
      );

      totalQty += qty;
      totalWeight += weight;
      totalCarton += carton;
      totalAmount += amount;

      let rX = startX;
      doc.font("Helvetica").fontSize(6.5).fillColor("#000000");

      for (let i = 0; i < activeCols.length; i++) {
        const col = activeCols[i];
        const w = colWidths[i];
        const align = col.align || "center";

        if (col.key === "sr") {
          doc.text((index + 1).toString(), rX + 1, yPos + 4, { width: w - 2, align });
        } else if (col.key === "item") {
          const itemName = item.productName || item.product?.name || item.description || `Item ${index + 1}`;
          doc.font("Helvetica-Bold").text(PDFService.truncateText(itemName, 30), rX + 2, yPos + 4, { width: w - 4, align }).font("Helvetica");
        } else if (col.key === "hsnCode") {
          doc.text(item.hsnCode || "-", rX + 1, yPos + 4, { width: w - 2, align });
        } else if (col.key === "qty") {
          doc.text(qty.toFixed(3), rX + 1, yPos + 4, { width: w - 2, align });
        } else if (col.key === "weight") {
          doc.text(weight.toFixed(2), rX + 1, yPos + 4, { width: w - 2, align });
        } else if (col.key === "unit") {
          doc.text(item.unit || "", rX + 1, yPos + 4, { width: w - 2, align });
        } else if (col.key === "carton") {
          doc.text(carton ? carton.toString() : "-", rX + 1, yPos + 4, { width: w - 2, align });
        } else if (col.key === "rate") {
          doc.text(unitPrice.toFixed(2), rX + 1, yPos + 4, { width: w - 3, align });
        } else if (col.key === "amount") {
          doc.font("Helvetica-Bold").text(amount.toFixed(2), rX + 1, yPos + 4, { width: w - 3, align }).font("Helvetica");
        }

        rX += w;
      }

      // Draw INTERNAL vertical column lines only (between columns)
      let borderX = startX;
      for (let i = 0; i < colWidths.length - 1; i++) {
        borderX += colWidths[i];
        doc.moveTo(borderX, yPos).lineTo(borderX, yPos + rowHeight).stroke();
      }

      yPos += rowHeight;
    });

    // Fill table grid lines down to targetTableBottom for clean A5 balance
    const targetTableBottom = 415;
    while (yPos < targetTableBottom) {
      let borderX = startX;
      for (let i = 0; i < colWidths.length - 1; i++) {
        borderX += colWidths[i];
        doc.moveTo(borderX, yPos).lineTo(borderX, yPos + rowHeight).stroke();
      }
      yPos += rowHeight;
    }

    // Single horizontal line at bottom of items table
    doc.moveTo(startX, yPos).lineTo(endX, yPos).stroke();

    // 8. Bank Details (Left) & Summary Box (Right) - Divider at splitX2
    const summaryBoxY = yPos;
    const summaryBoxHeight = 55;

    // Divider line between bank details and summary (matches column CARTOON line!)
    doc.moveTo(splitX2, summaryBoxY).lineTo(splitX2, summaryBoxY + summaryBoxHeight).stroke();

    // Bank Details on Left
    const bankDetails = orgData?.bankDetails || {};
    const hasBankData = Boolean(
      (bankDetails.bankName && bankDetails.bankName.trim()) ||
      (bankDetails.accountNumber && bankDetails.accountNumber.trim()) ||
      (bankDetails.ifscCode && bankDetails.ifscCode.trim())
    );

    if (hasBankData) {
      doc
        .fontSize(7.5)
        .font("Helvetica-Bold")
        .text("Bank Details:", startX + 5, summaryBoxY + 5);

      doc.fontSize(6.5).font("Helvetica");
      let bY = summaryBoxY + 15;
      if (bankDetails.bankName && bankDetails.bankName.trim()) {
        doc.text(`Bank Name   :  ${bankDetails.bankName.trim()}`, startX + 5, bY);
        bY += 9;
      }
      if (bankDetails.accountNumber && bankDetails.accountNumber.trim()) {
        doc.text(`Bank A/c      :  ${bankDetails.accountNumber.trim()}`, startX + 5, bY);
        bY += 9;
      }
      if (bankDetails.ifscCode && bankDetails.ifscCode.trim()) {
        doc.text(`Bank IFSC    :  ${bankDetails.ifscCode.trim()}`, startX + 5, bY);
        bY += 9;
      }
      if (bankDetails.branchName || bankDetails.branch) {
        doc.text(`Branch         :  ${(bankDetails.branchName || bankDetails.branch).trim()}`, startX + 5, bY);
        bY += 9;
      }
      if (bankDetails.upiId && bankDetails.upiId.trim()) {
        doc.text(`UPI ID          :  ${bankDetails.upiId.trim()}`, startX + 5, bY);
      }
    }

    // Summary on Right
    const sRightLabelX = splitX2 + 5;
    const sRightValWidth = 48;
    const sRightValX = endX - 5 - sRightValWidth;

    doc.font("Helvetica-Bold").fontSize(7);
    doc.text("Sub Total", sRightLabelX, summaryBoxY + 5);
    doc.text(totalAmount.toFixed(2), sRightValX, summaryBoxY + 5, { width: sRightValWidth, align: "right" });

    doc.font("Helvetica").fontSize(6.5);
    doc.text("Total Qty", sRightLabelX, summaryBoxY + 15);
    doc.text(totalQty.toFixed(3), sRightValX, summaryBoxY + 15, { width: sRightValWidth, align: "right" });

    doc.text("Total Weight", sRightLabelX, summaryBoxY + 24);
    doc.text(`${totalWeight.toFixed(2)} KG`, sRightValX, summaryBoxY + 24, { width: sRightValWidth, align: "right" });

    doc.text("Total Cartons", sRightLabelX, summaryBoxY + 33);
    doc.text(totalCarton.toString(), sRightValX, summaryBoxY + 33, { width: sRightValWidth, align: "right" });

    doc.text("Round Off", sRightLabelX, summaryBoxY + 42);
    doc.text("0.00", sRightValX, summaryBoxY + 42, { width: sRightValWidth, align: "right" });

    // Single horizontal line below Summary Box
    const wordsY = summaryBoxY + summaryBoxHeight; // 480
    const wordsHeight = 16;
    doc.moveTo(startX, wordsY).lineTo(endX, wordsY).stroke();

    // 9. Total Amount in Words Band
    const amountInWords = PDFService.numberToIndianWords(totalAmount);
    doc
      .fontSize(7.5)
      .font("Helvetica-BoldOblique")
      .fillColor("#000000")
      .text(`${amountInWords} Only`, startX + 5, wordsY + 4.5);

    doc
      .fontSize(7.5)
      .font("Helvetica-Bold")
      .text(`Total : Rs. ${PDFService.formatIndianCurrency(totalAmount)}`, endX - 150, wordsY + 4.5, {
        align: "right",
        width: 145,
      });

    // Single horizontal line below Words Band
    const bottomY = wordsY + wordsHeight; // 496
    doc.moveTo(startX, bottomY).lineTo(endX, bottomY).stroke();

    // 10. Terms and Conditions & Signatures (fills down to endY = 580)
    // Divider between Terms (left) and Signatures (right) at splitX2
    doc.moveTo(splitX2, bottomY).lineTo(splitX2, endY).stroke();

    // Terms (Left)
    doc
      .fontSize(7)
      .font("Helvetica-Bold")
      .text("Terms and Conditions :", startX + 5, bottomY + 5);

    doc.font("Helvetica").fontSize(6);
    const challanTerms =
      orgData?.termsAndConditions && orgData.termsAndConditions.length > 0
        ? orgData.termsAndConditions
        : [
            "1. Goods once sold will not be taken back.",
            "2. Subject to local jurisdiction only.",
          ];
    let tY = bottomY + 16;
    challanTerms.forEach((term: string) => {
      if (term) {
        doc.text(term, startX + 5, tY);
        tY += 9.5;
      }
    });

    // Signatures (Right)
    const sigWidth = endX - splitX2;
    const forLabel = sellerHeaderName ? `FOR ${sellerHeaderName}` : "AUTHORISED SIGNATORY";
    doc
      .font("Helvetica-Bold")
      .fontSize(7.5)
      .text(forLabel, splitX2, bottomY + 7, {
        align: "center",
        width: sigWidth,
      });

    doc
      .font("Helvetica-Bold")
      .fontSize(7.5)
      .text("AUTHORISED SIGNATORY", splitX2, endY - 13, {
        align: "center",
        width: sigWidth,
      });

    doc.end();
  }

  /**
   * Generate a PDF for a bill and pipe it to the response.
   * @param bill The bill entity (with items)
   * @param res Express response object
   * @param organizationGstDetails Organization's GST details
   * @param customerGstDetails Customer's GST details
   */
  static async generateBillPDF(
    bill: Bill,
    res: Response,
    organizationGstDetails?: any,
    customerGstDetails?: any
  ): Promise<void> {
    // Create a new PDF document with more professional margins
    const doc = new PDFDocument({
      margin: 40,
      size: "A4",
      bufferPages: true,
    });

    console.log("organizationGstDetails", organizationGstDetails);
    // Set response headers for PDF download
    const rawInvId = String(bill.billNumber || bill.id || "").trim();
    const invNumMatch = rawInvId.match(/(\d+)$/);
    const invFilename = /^INV-/i.test(rawInvId)
      ? rawInvId.toUpperCase()
      : /^(BILL|INVOICE)[-_ ]?/i.test(rawInvId) && invNumMatch
      ? `INV-${invNumMatch[1]}`
      : `INV-${rawInvId}`;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${invFilename}.pdf`
    );

    // Pipe PDF to response
    doc.pipe(res);

    // Use the built-in Helvetica font which is guaranteed to work
    doc.font("Helvetica");

    // Explicitly set text color to black for better print quality
    doc.fillColor("#000000");

    // Define page dimensions
    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;

    // Main border around the entire invoice (outer frame)
    doc.rect(30, 30, pageWidth - 60, pageHeight - 60).stroke();

    // Header section with gray background and large title
    const sellerHeaderName = (organizationGstDetails?.name || organizationGstDetails?.companyName || "").trim();
    doc.rect(30, 30, pageWidth - 60, 35).fillAndStroke("#e0e0e0", "#000000");
    if (sellerHeaderName) {
      doc
        .fontSize(20)
        .font("Helvetica-Bold")
        .fillColor("#000000")
        .text(sellerHeaderName.toUpperCase(), 30, 38, {
          align: "center",
          width: pageWidth - 60,
        });
    }

    // Company info section (Street Address only)
    let companyAddress = "";
    if (typeof organizationGstDetails?.address === "string") {
      companyAddress = organizationGstDetails.address.trim();
    } else if (typeof organizationGstDetails?.address === "object" && organizationGstDetails.address) {
      const a = organizationGstDetails.address.organizationAddress || organizationGstDetails.address;
      companyAddress = typeof a.street === "string" ? a.street.trim() : "";
    }

    if (companyAddress) {
      doc
        .fontSize(9)
        .font("Helvetica")
        .fillColor("#000000")
        .text(companyAddress, 30, 68, { align: "center", width: pageWidth - 60 });
    }

    if (organizationGstDetails?.phone) {
      doc.fontSize(10).text("Mo : " + organizationGstDetails.phone, 30, 87, {
        align: "right",
        width: pageWidth - 63,
      });
    }

    // Invoice details section
    // Increase height for invoice details and buyer details
    const customerDetailsStartY = 98;
    const customerDetailsHeight = 90;
    const customerDetailsEndY = customerDetailsStartY + customerDetailsHeight;

    doc
      .rect(
        30,
        customerDetailsStartY,
        (pageWidth - 95) * 0.6,
        customerDetailsHeight + 25
      )
      .stroke();
    doc
      .rect(
        30 + (pageWidth - 95) * 0.6,
        customerDetailsStartY,
        (pageWidth - 7) * 0.4,
        customerDetailsHeight + 25
      )
      .fillAndStroke("#e0e0e0", "#000000");

    // Add organization GST number
    doc.fontSize(10).fillColor("#000000").text("GST No.", 40, 87);
    doc
      .font("Helvetica")
      .text(organizationGstDetails?.gstNumber || "Not Available", 100, 87);

    // Customer details section
    doc
      .font("Helvetica-Bold")
      .text("M/s :", 40, customerDetailsStartY + 30)
      .font("Helvetica");

    // Format customer address properly using available data
    const customerAddress = bill.billingAddress
      ? `${bill.customerName || ""},\n${bill.billingAddress.street || ""}\n${
          bill.billingAddress.city || ""
        }, ${bill.billingAddress.state || ""}\n${
          bill.billingAddress.zip || ""
        }, ${bill.billingAddress.country || ""}`
      : bill.customerName || "Party Name & Address";

    doc.text(customerAddress, 70, customerDetailsStartY + 30, {
      width: (pageWidth - 60) * 0.6 - 50,
      lineGap: 2,
    });

    // Invoice details on the right side
    doc
      .font("Helvetica-Bold")
      .fontSize(14) // Increase font size to 18 (adjust as needed)
      .text(
        "Tax Invoice",
        30 + (pageWidth - 60) * 0.6 + 10,
        customerDetailsStartY + 10
      );

    doc.font("Helvetica").fontSize(10);

    doc
      .font("Helvetica-Bold")
      .text(
        "INV NO.",
        30 + (pageWidth - 60) * 0.6 + 10,
        customerDetailsStartY + 30
      )
      .font("Helvetica")
      .text(
        PDFService.truncateText(bill.billNumber || bill.invoiceId || "", 15),
        30 + (pageWidth - 60) * 0.6 + 70,
        customerDetailsStartY + 30
      )
      .font("Helvetica-Bold")
      .text(
        "Date :",
        30 + (pageWidth - 60) * 0.6 + 10,
        customerDetailsStartY + 45
      )
      .font("Helvetica")
      .text(
        format(new Date(bill.issueDate), "dd/MM/yyyy"),
        30 + (pageWidth - 60) * 0.6 + 70,
        customerDetailsStartY + 45
      )
      .font("Helvetica-Bold")
      .text(
        "Due Date :",
        30 + (pageWidth - 60) * 0.6 + 10,
        customerDetailsStartY + 60
      )
      .font("Helvetica")
      .text(
        bill.dueDate ? format(new Date(bill.dueDate), "dd/MM/yyyy") : "-",
        30 + (pageWidth - 60) * 0.6 + 70,
        customerDetailsStartY + 60
      );

    // GST info row - positioned exactly at the end of customer details section
    // doc.rect(30, customerDetailsEndY, (pageWidth - 60) * 0.6, 25).stroke();
    // doc
    //   .rect(
    //     30 + (pageWidth - 95) * 0.6,
    //     customerDetailsEndY,
    //     (pageWidth - 8) * 0.4,
    //     25
    //   )
    //   .stroke();

    doc
      .font("Helvetica-Bold")
      .text("GST No.", 40, customerDetailsEndY + 10)
      .font("Helvetica")
      .text(
        customerGstDetails?.gstNumber || "Not Available",
        90,
        customerDetailsEndY + 10
      );

    // Get state code from GST number (first two digits) if available
    let stateCode = "";
    const customerGstNumber = customerGstDetails?.gstNumber || "";
    if (customerGstNumber && customerGstNumber.length >= 2) {
      stateCode = customerGstNumber.substring(0, 2);
    }

    console.log("State Code:", stateCode);

    doc
      .font("Helvetica-Bold")
      .text(
        "State Code :",
        30 + (pageWidth - 300) * 0.6 + 10,
        customerDetailsEndY + 10
      )
      .font("Helvetica")
      .text(
        stateCode || "N/A",
        30 + (pageWidth - 300) * 0.6 + 80,
        customerDetailsEndY + 10
      );

    // Table header (adjust position based on GST info row)
    const tableTop = customerDetailsEndY + 25;
    const defaultBillCols = [
      { key: "sr", label: "No", enabled: true, align: "left" as const, baseWidth: 25 },
      { key: "item", label: "DESCRIPTION", enabled: true, align: "left" as const, baseWidth: 145 },
      { key: "hsnCode", label: "HSN", enabled: true, align: "center" as const, baseWidth: 55 },
      { key: "qty", label: "Qty", enabled: true, align: "center" as const, baseWidth: 35 },
      { key: "weight", label: "Weight", enabled: true, align: "center" as const, baseWidth: 50 },
      { key: "unit", label: "Unit", enabled: false, align: "center" as const, baseWidth: 35 },
      { key: "carton", label: "Cartoon", enabled: true, align: "center" as const, baseWidth: 50 },
      { key: "rate", label: "Rate", enabled: true, align: "right" as const, baseWidth: 65 },
      { key: "amount", label: "Amount", enabled: true, align: "right" as const, baseWidth: 110 },
    ];

    let activeBillCols = defaultBillCols.filter((c) => c.enabled);
    const customItemCols =
      organizationGstDetails?.itemColumns ||
      organizationGstDetails?.challanColumns;
    if (customItemCols && Array.isArray(customItemCols) && customItemCols.length > 0) {
      const customMap = new Map(customItemCols.map((c: any) => [c.key, c]));
      activeBillCols = defaultBillCols
        .map((def) => {
          const custom: any = customMap.get(def.key);
          if (custom) {
            return {
              ...def,
              label: custom.label || def.label,
              enabled: custom.enabled !== undefined ? custom.enabled : def.enabled,
            };
          }
          return def;
        })
        .filter((col) => col.enabled !== false);
    }

    if (activeBillCols.length === 0) {
      activeBillCols = defaultBillCols.filter(
        (c) => c.key === "sr" || c.key === "item" || c.key === "amount"
      );
    }

    const tableContentWidth = pageWidth - 60;
    const totalBillBaseWidth = activeBillCols.reduce((sum, col) => sum + col.baseWidth, 0);
    const colWidths = activeBillCols.map((col, idx) => {
      if (idx === activeBillCols.length - 1) {
        const prevSum = activeBillCols
          .slice(0, idx)
          .reduce(
            (s, c) =>
              s + Math.round((c.baseWidth / totalBillBaseWidth) * tableContentWidth),
            0
          );
        return tableContentWidth - prevSum;
      }
      return Math.round((col.baseWidth / totalBillBaseWidth) * tableContentWidth);
    });

    doc
      .rect(30, tableTop, pageWidth - 60, 25)
      .fillAndStroke("#e0e0e0", "#000000");
    let x = 30;
    doc.font("Helvetica-Bold").fontSize(9).fillColor("#000000");
    for (let i = 0; i < activeBillCols.length; i++) {
      const col = activeBillCols[i];
      doc.text(col.label, x + 3, tableTop + 8, {
        width: colWidths[i] - 6,
        align: col.align || "center",
      });
      if (i > 0) {
        doc
          .moveTo(x, tableTop)
          .lineTo(x, tableTop + 25)
          .stroke();
      }
      x += colWidths[i];
    }
    doc
      .moveTo(x, tableTop)
      .lineTo(x, tableTop + 25)
      .stroke();

    // Table rows
    let yPos = tableTop + 25;
    let totalAmount = 0;
    let totalWeight = 0;
    (bill.items as BillItem[]).forEach((item, index) => {
      const unitPrice =
        typeof item.unitPrice === "number"
          ? item.unitPrice
          : Number(item.unitPrice);
      const quantity = item.quantity || 0;
      const unitNum =
        parseFloat(String((item as any).unit || "").replace(/[^0-9.]/g, "")) || 0;
      const multiplier = unitNum > 0 ? unitNum : quantity;
      const itemTotal = Number(
        item.total !== undefined && item.total !== null
          ? item.total
          : multiplier * unitPrice
      );
      const weight = Number((item as any).weight || 0);
      const hsnCode = (item as any).hsnCode || "-";
      totalAmount += itemTotal;
      totalWeight += weight;

      let xPos = 30;
      doc.font("Helvetica").fontSize(9).fillColor("#000000");

      for (let i = 0; i < activeBillCols.length; i++) {
        const col = activeBillCols[i];
        const w = colWidths[i];
        const align = col.align || "center";

        if (col.key === "sr") {
          doc.text((index + 1).toString(), xPos + 3, yPos + 7, {
            width: w - 6,
            align,
          });
        } else if (col.key === "item") {
          doc.text(
            PDFService.truncateText(item.description || "", 24),
            xPos + 3,
            yPos + 7,
            { width: w - 6, align }
          );
        } else if (col.key === "hsnCode") {
          doc.text(hsnCode, xPos + 3, yPos + 7, { width: w - 6, align });
        } else if (col.key === "qty") {
          doc.text(quantity.toString(), xPos + 3, yPos + 7, { width: w - 6, align });
        } else if (col.key === "weight") {
          doc.text(weight.toFixed(2), xPos + 3, yPos + 7, { width: w - 6, align });
        } else if (col.key === "unit") {
          doc.text((item as any).unit || "", xPos + 3, yPos + 7, { width: w - 6, align });
        } else if (col.key === "carton") {
          doc.text(
            item.carton !== undefined && item.carton !== null
              ? item.carton.toString()
              : "0",
            xPos + 3,
            yPos + 7,
            { width: w - 6, align }
          );
        } else if (col.key === "rate") {
          doc.text(PDFService.formatIndianCurrency(unitPrice), xPos + 3, yPos + 7, {
            width: w - 6,
            align,
          });
        } else if (col.key === "amount") {
          doc.text(PDFService.formatIndianCurrency(itemTotal), xPos + 3, yPos + 7, {
            width: w - 8,
            align,
          });
        }
        xPos += w;
      }

      // Row borders
      let borderX = 30;
      for (let i = 0; i <= colWidths.length; i++) {
        doc
          .moveTo(borderX, yPos)
          .lineTo(borderX, yPos + 25)
          .stroke();
        if (i < colWidths.length) borderX += colWidths[i];
      }
      yPos += 25;
    });

    // Ensure the product list section is at least 60% of the page height
    const minProductListHeight = Math.floor(pageHeight * 0.6);
    if (yPos < minProductListHeight) {
      // Draw empty rows to fill up to 60% of the page
      while (yPos < minProductListHeight) {
        let borderX = 30;
        for (let i = 0; i < colWidths.length; i++) {
          doc
            .moveTo(borderX, yPos)
            .lineTo(borderX, yPos + 25)
            .stroke();
          borderX += colWidths[i];
        }
        yPos += 25;
      }
    }

    // Draw a horizontal line at the bottom of the product list section
    doc
      .moveTo(30, yPos)
      .lineTo(pageWidth - 30, yPos)
      .stroke();

    // Totals row
    let xPos = 30 + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3];
    doc
      .font("Helvetica-Bold")
      .text(totalWeight.toFixed(2), xPos + 3, yPos + 7, {
        width: colWidths[4] - 6,
        align: "center",
      });
    xPos = 30 + colWidths.slice(0, 7).reduce((a, b) => a + b, 0);
    doc
      .font("Helvetica-Bold")
      .text(PDFService.formatIndianCurrency(totalAmount), xPos + 3, yPos + 7, {
        width: colWidths[7] - 8,
        align: "right",
      });
    doc
      .moveTo(30, yPos + 25)
      .lineTo(pageWidth - 30, yPos + 25)
      .stroke();
    yPos += 25;

    // Positioning after total
    const bankDetailsY = doc.y + 20; // Add space after last line (total/subtotal)
    const bDetails =
      organizationGstDetails?.bankDetails ||
      organizationGstDetails?.address?.bankDetails ||
      {};
    const hasBillBank = Boolean(
      (bDetails.bankName && bDetails.bankName.trim()) ||
      (bDetails.accountNumber && bDetails.accountNumber.trim()) ||
      (bDetails.ifscCode && bDetails.ifscCode.trim())
    );

    if (hasBillBank) {
      doc
        .font("Helvetica-Bold")
        .fontSize(10)
        .text("Bank Details", 35, bankDetailsY);

      doc.font("Helvetica").fontSize(9);
      let bY = bankDetailsY + 20;
      if (bDetails.bankName && bDetails.bankName.trim()) {
        doc.text(`Bank Name: ${bDetails.bankName.trim()}`, 35, bY);
        bY += 10;
      }
      if (bDetails.accountNumber && bDetails.accountNumber.trim()) {
        doc.text(`A/C Number: ${bDetails.accountNumber.trim()}`, 35, bY);
        bY += 10;
      }
      if (bDetails.ifscCode && bDetails.ifscCode.trim()) {
        doc.text(`IFSC Code: ${bDetails.ifscCode.trim()}`, 35, bY);
        bY += 10;
      }
      if (bDetails.branchName || bDetails.branch) {
        doc.text(
          `Branch: ${(bDetails.branchName || bDetails.branch).trim()}`,
          35,
          bY
        );
      }
    }

    // Bank & totals section
    const bankBoxTop = yPos;
    const bankBoxHeight = 80;
    doc.rect(30, bankBoxTop, pageWidth - 60, bankBoxHeight).stroke();
    doc
      .moveTo(30 + (pageWidth - 60) - 250, bankBoxTop)
      .lineTo(30 + (pageWidth - 60) - 250, bankBoxTop + bankBoxHeight)
      .stroke();

    // Calculate positions for alignment
    const labelX = pageWidth - 250 + 10; // Add padding from the divider
    const valueX = pageWidth - 90; // Fixed position for right-aligned values
    const labelWidth = 100; // Width for labels
    const valueWidth = 75; // Width for values

    // Subtotal
    doc.font("Helvetica-Bold").text("Subtotal", labelX, bankBoxTop + 10, {
      width: labelWidth,
      align: "left",
    });

    doc
      .font("Helvetica")
      .text(
        PDFService.formatIndianCurrency(totalAmount),
        valueX,
        bankBoxTop + 10,
        { width: 50, align: "right" }
      );

    function calculateTaxRate(subtotal: number, tax: number): number {
      if (subtotal <= 0) {
        return 0; // Avoid division by zero
      }
      if (tax <= 0) {
        return 0; // Avoid division by zero
      }
      const taxRate = (tax / subtotal) * 100;
      return Number(taxRate.toFixed(2)); // returns rate rounded to 2 decimal places as a number
    }

    const gstRate = calculateTaxRate(bill.subtotal, bill.tax); // Default GST rate is 18%
    const gstAmount = totalAmount * (gstRate / 100);
    if (gstRate > 0) {
      // GST

      doc.font("Helvetica-Bold").text("GST", labelX, bankBoxTop + 30, {
        width: 50,
        align: "left",
      });

      doc
        .font("Helvetica")
        .text(
          `18% (${PDFService.formatIndianCurrency(gstAmount)})`,
          valueX,
          bankBoxTop + 30,
          { width: 50, align: "right" }
        );

      console.log("GST Amount", bill);
    }

    // Total Amount row (placed below the box)
    const totalRowY = bankBoxTop + bankBoxHeight + 10;

    // Define box dimensions
    const boxX = 30 + (pageWidth - 60) - 250;
    const boxY = bankBoxTop + 50;
    const boxWidth = pageWidth - 30 - boxX;
    const boxHeight = 30;
    doc
      .save() // Save current graphics state
      .rect(boxX, boxY, boxWidth, boxHeight)
      .fillColor("#f0f0f0")
      .fill();

    // Draw black border
    doc
      .restore() // Restore previous state (resets fill color to default)
      .lineWidth(1)
      .strokeColor("black")
      .rect(boxX, boxY, boxWidth, boxHeight)
      .stroke();

    doc
      .fillColor("black")
      .font("Helvetica-Bold")
      .text("Total Amount :", boxX + 10, boxY + 7, {
        width: boxWidth - 20,
        align: "left",
      });

    doc
      .font("Helvetica-Bold")
      .text(
        PDFService.formatIndianCurrency(totalAmount + gstAmount),
        valueX,
        bankBoxTop + 60,
        { width: 50, align: "right" }
      );

    // Terms and signature
    yPos += bankBoxHeight;
    doc.font("Helvetica-Bold").text("Terms and Conditions :", 40, yPos + 10);
    doc.font("Helvetica").fontSize(9);
    const terms = (organizationGstDetails?.termsAndConditions && organizationGstDetails.termsAndConditions.length > 0)
      ? organizationGstDetails.termsAndConditions
      : [];
    let termYPos = yPos + 30;
    terms.forEach((term: string) => {
      if (term) {
        doc.text(term, 40, termYPos);
        termYPos += 15;
      }
    });
    // Signature section
    const forText = sellerHeaderName ? `FOR ${sellerHeaderName.toUpperCase()}` : "AUTHORISED SIGNATORY";
    doc
      .font("Helvetica-Bold")
      .fontSize(11)
      .text(forText, pageWidth - 250, termYPos + 30, {
        align: "center",
        width: 210,
      });
    doc
      .font("Helvetica")
      .fontSize(11)
      .text("AUTHORISED SIGNATORY", pageWidth - 250, termYPos + 80, {
        align: "center",
        width: 210,
      });

    // Finalize the PDF and end the stream
    doc.end();
  }

  /**
   * Save PDF to file, ensuring directory exists
   */
  static async saveInvoicePDFToFile(
    bill: any,
    filename: string
  ): Promise<string> {
    // Ensure the invoices directory exists
    const invoicesDir = path.join(process.cwd(), "invoices");
    if (!fs.existsSync(invoicesDir)) {
      fs.mkdirSync(invoicesDir, { recursive: true });
    }

    const filePath = path.join(invoicesDir, filename);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const stream = fs.createWriteStream(filePath);

      doc.pipe(stream);

      // ...generate PDF content as per your existing layout...
      // Example:
      // this.generatePDFContent(doc, bill);

      doc.end();

      stream.on("finish", () => resolve(filePath));
      stream.on("error", (err) => reject(err));
    });
  }
}
