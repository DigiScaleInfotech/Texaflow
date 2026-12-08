import { Request, Response } from "express";
import { getRepository } from "../config/database";
import { Customer } from "../entities/customer.entity";
import { Bill } from "../entities/bill.entity";
import { Challan } from "../entities/challan.entity";
import { Payment } from "../entities/payment.entity";
import { Organization } from "../entities/organization.entity";
import { BillType, PaymentStatus } from "../interface/bill";
import { OrganizationStatus } from "../interface/organization";

interface CustomRequest extends Request {
  user?: any;
}

export interface LedgerEntry {
  id: string;
  date: Date;
  voucherType: "Opening Balance" | "Sales Invoice" | "Delivery Challan" | "Payment Received" | "Purchase Invoice" | "Payment Given";
  voucherNo: string;
  particulars: string;
  debit: number;   // Sales / Goods delivered OR Payment to Supplier
  credit: number;  // Payment received OR Purchase from Supplier
  balance: number; // Running balance
  rawObject?: any;
}

export class LedgerController {
  /**
   * Helper to generate Payment number (PAY-0001, etc.)
   */
  static async generatePaymentNumber(organizationId: string): Promise<string> {
    const paymentRepo = getRepository(Payment);
    const lastPayment = await paymentRepo
      .createQueryBuilder("payment")
      .where("payment.organizationId = :organizationId", { organizationId })
      .orderBy("payment.createdAt", "DESC")
      .getOne();

    let nextNum = 1;
    if (lastPayment && lastPayment.paymentNumber) {
      const match = lastPayment.paymentNumber.match(/(\d+)$/);
      if (match) {
        nextNum = parseInt(match[1], 10) + 1;
      }
    }
    return `PAY-${String(nextNum).padStart(4, "0")}`;
  }

  /**
   * Get statement / ledger for a customer
   */
  static async getCustomerLedger(req: CustomRequest, res: Response): Promise<void> {
    try {
      const { customerId } = req.params;
      const organizationId = req.user?.organization?.id;
      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;

      if (!organizationId) {
        res.status(403).json({ message: "Organization not found" });
        return;
      }

      if (!customerId) {
        res.status(400).json({ message: "Customer ID is required" });
        return;
      }

      const customerRepo = getRepository(Customer);
      const billRepo = getRepository(Bill);
      const challanRepo = getRepository(Challan);
      const paymentRepo = getRepository(Payment);

      // Find customer
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(customerId);
      const customer = await customerRepo.findOne({
        where: isUUID
          ? [{ id: customerId, organizationId }]
          : [{ cus_id: customerId, organizationId }],
      });

      if (!customer) {
        res.status(404).json({ message: "Customer not found" });
        return;
      }

      const actualCustomerId = customer.id;

      // 1. Fetch all Bills
      const bills = await billRepo
        .createQueryBuilder("bill")
        .where("bill.customerId = :customerId", { customerId: actualCustomerId })
        .andWhere("bill.organizationId = :organizationId", { organizationId })
        .andWhere("bill.billType = :billType", { billType: BillType.SALES })
        .orderBy("bill.issueDate", "ASC")
        .getMany();

      // 2. Fetch all Uninvoiced Delivery Challans (so non-GST goods delivered are reflected)
      const uninvoicedChallans = await challanRepo
        .createQueryBuilder("challan")
        .where("challan.customerId = :customerId", { customerId: actualCustomerId })
        .andWhere("challan.organizationId = :organizationId", { organizationId })
        .andWhere("challan.isInvoiced = false")
        .orderBy("challan.challanDate", "ASC")
        .getMany();

      // 3. Fetch all Payments
      const payments = await paymentRepo
        .createQueryBuilder("payment")
        .where("payment.partyId = :partyId", { partyId: actualCustomerId })
        .andWhere("payment.organizationId = :organizationId", { organizationId })
        .andWhere("payment.type = 'Payment In'")
        .orderBy("payment.paymentDate", "ASC")
        .getMany();

      // Opening balance from customer profile
      const openingBalance = Number(customer.openingBalance) || 0;

      // Combine all events into chronologically sorted items
      const rawEvents: Array<{
        date: Date;
        createdAt: Date;
        type: "bill" | "challan" | "payment";
        data: any;
      }> = [];

      bills.forEach((b) =>
        rawEvents.push({
          date: new Date(b.issueDate),
          createdAt: b.createdAt ? new Date(b.createdAt) : new Date(b.issueDate),
          type: "bill",
          data: b,
        })
      );
      uninvoicedChallans.forEach((c) =>
        rawEvents.push({
          date: new Date(c.challanDate),
          createdAt: c.createdAt ? new Date(c.createdAt) : new Date(c.challanDate),
          type: "challan",
          data: c,
        })
      );
      payments.forEach((p) =>
        rawEvents.push({
          date: new Date(p.paymentDate),
          createdAt: p.createdAt ? new Date(p.createdAt) : new Date(p.paymentDate),
          type: "payment",
          data: p,
        })
      );

      // Sort by date ascending (chronological order to calculate running balance correctly)
      rawEvents.sort((a, b) => {
        const diff = a.date.getTime() - b.date.getTime();
        if (diff !== 0) return diff;
        return a.createdAt.getTime() - b.createdAt.getTime();
      });

      // Filter by date range if provided
      const startDateTime = startDate ? new Date(startDate).getTime() : 0;
      const endDateTime = endDate ? new Date(endDate).setHours(23, 59, 59, 999) : Infinity;

      // Calculate running balance
      let runningBalance = openingBalance;
      let totalDebit = 0;
      let totalCredit = 0;

      const entries: LedgerEntry[] = [];

      for (const event of rawEvents) {
        let debit = 0;
        let credit = 0;
        let voucherType: LedgerEntry["voucherType"] = "Sales Invoice";
        let voucherNo = "";
        let particulars = "";

        if (event.type === "bill") {
          voucherType = "Sales Invoice";
          voucherNo = event.data.billNumber || `#${event.data.id?.substring(0, 8)}`;
          debit = Number(event.data.total) || 0;
          particulars = `Sales Invoice (${event.data.tax > 0 ? "GST" : "Regular"})`;
          runningBalance += debit;
          totalDebit += debit;
        } else if (event.type === "challan") {
          voucherType = "Delivery Challan";
          voucherNo = event.data.ch_id;
          debit = Number(event.data.total) || 0;
          particulars = `Goods delivered on Challan (Unbilled)`;
          runningBalance += debit;
          totalDebit += debit;
        } else if (event.type === "payment") {
          voucherType = "Payment Received";
          voucherNo = event.data.paymentNumber;
          credit = Number(event.data.amount) || 0;
          particulars = `Payment via ${event.data.paymentMode}${event.data.referenceNumber ? ` (Ref: ${event.data.referenceNumber})` : ""}`;
          runningBalance -= credit;
          totalCredit += credit;
        }

        const eventTime = event.date.getTime();
        if (eventTime >= startDateTime && eventTime <= endDateTime) {
          entries.push({
            id: event.data.id,
            date: event.date,
            voucherType,
            voucherNo,
            particulars,
            debit,
            credit,
            balance: runningBalance,
          });
        }
      }

      const closingBalance = runningBalance;

      // Reverse entries so newest (latest transaction / entry) appears at the top
      entries.reverse();

      res.json({
        customer: {
          id: customer.id,
          cus_id: customer.cus_id,
          name: customer.name,
          displayName: customer.displayName || customer.name,
          companyName: customer.companyName,
          phone: customer.phone || customer.mobile,
          email: customer.email,
          gstNumber: customer.gstNumber,
          address: customer.address || customer.city,
        },
        summary: {
          openingBalance,
          totalDebit,
          totalCredit,
          closingBalance, // Positive = Receivable (લેવાના બાકી)
        },
        entries,
      });
    } catch (error) {
      console.error("Error fetching customer ledger:", error);
      res.status(500).json({ message: "Error fetching customer ledger", error: String(error) });
    }
  }

  /**
   * Get list of all suppliers / vendors
   */
  static async getSuppliers(req: CustomRequest, res: Response): Promise<void> {
    try {
      const organizationId = req.user?.organization?.id;
      if (!organizationId) {
        res.status(403).json({ message: "Organization not found" });
        return;
      }

      const orgRepo = getRepository(Organization);
      const billRepo = getRepository(Bill);
      const paymentRepo = getRepository(Payment);

      // 1. Fetch vendor organizations
      const vendorOrgs = await orgRepo
        .createQueryBuilder("org")
        .where("org.id != :organizationId", { organizationId })
        .andWhere("org.status = :status", { status: OrganizationStatus.APPROVED })
        .getMany();

      // 2. Fetch distinct vendors from purchase bills
      const purchaseBills = await billRepo
        .createQueryBuilder("bill")
        .where("bill.organizationId = :organizationId", { organizationId })
        .andWhere("bill.billType = :billType", { billType: BillType.PURCHASE })
        .getMany();

      // 3. Fetch distinct vendors from payments
      const vendorPayments = await paymentRepo
        .createQueryBuilder("payment")
        .where("payment.organizationId = :organizationId", { organizationId })
        .andWhere("payment.partyType = 'Vendor'")
        .getMany();

      const suppliersMap = new Map<string, any>();

      // Add vendor organizations
      for (const org of vendorOrgs) {
        suppliersMap.set(org.id, {
          id: org.id,
          name: org.name,
          companyName: org.businessName || org.name,
          phone: org.phone || org.businessContactNumber || "",
          email: org.email || "",
          gstNumber: (org as any).gstNumber || "",
        });
      }

      // Add vendors from purchase bills
      for (const bill of purchaseBills) {
        const id = bill.customerId || bill.companyName || bill.customerName;
        const name = bill.customerName || bill.companyName;
        const companyName = bill.companyName || bill.customerName;
        if (id && !suppliersMap.has(id)) {
          suppliersMap.set(id, {
            id,
            name,
            companyName,
            phone: bill.customerPhone || "",
            email: bill.customerEmail || "",
            gstNumber: bill.vendorGstNumber || "",
          });
        }
      }

      // Add vendors from payments
      for (const pay of vendorPayments) {
        const id = pay.partyId || pay.partyName;
        if (id && !suppliersMap.has(id)) {
          suppliersMap.set(id, {
            id,
            name: pay.partyName,
            companyName: pay.partyName,
            phone: "",
            email: "",
            gstNumber: "",
          });
        }
      }

      const suppliers = Array.from(suppliersMap.values());
      res.json({ suppliers });
    } catch (error) {
      console.error("Error fetching suppliers:", error);
      res.status(500).json({ message: "Error fetching suppliers", error: String(error) });
    }
  }

  /**
   * Get statement / ledger for a supplier
   */
  static async getSupplierLedger(req: CustomRequest, res: Response): Promise<void> {
    try {
      const { supplierId } = req.params;
      const organizationId = req.user?.organization?.id;
      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;

      if (!organizationId) {
        res.status(403).json({ message: "Organization not found" });
        return;
      }

      if (!supplierId) {
        res.status(400).json({ message: "Supplier ID is required" });
        return;
      }

      const orgRepo = getRepository(Organization);
      const billRepo = getRepository(Bill);
      const paymentRepo = getRepository(Payment);

      // Check if supplier is an Organization
      let supplierInfo: any = null;
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(supplierId);
      if (isUUID) {
        const org = await orgRepo.findOne({ where: { id: supplierId } });
        if (org) {
          supplierInfo = {
            id: org.id,
            name: org.name,
            companyName: org.businessName || org.name,
            phone: org.phone || org.businessContactNumber || "",
            email: org.email || "",
            gstNumber: (org as any).gstNumber || "",
          };
        }
      }

      // 1. Fetch Purchase Bills for this supplier
      const billQb = billRepo
        .createQueryBuilder("bill")
        .where("bill.organizationId = :organizationId", { organizationId })
        .andWhere("bill.billType = :billType", { billType: BillType.PURCHASE });

      if (supplierInfo) {
        billQb.andWhere(
          "(bill.customerId = :suppId OR bill.companyName ILIKE :suppName OR bill.customerName ILIKE :suppName)",
          { suppId: supplierId, suppName: `%${supplierInfo.name}%` }
        );
      } else {
        billQb.andWhere(
          "(bill.customerId = :suppId OR bill.companyName = :suppId OR bill.customerName = :suppId OR bill.companyName ILIKE :suppSearch OR bill.customerName ILIKE :suppSearch)",
          { suppId: supplierId, suppSearch: `%${supplierId}%` }
        );
      }

      const purchaseBills = await billQb.orderBy("bill.issueDate", "ASC").getMany();

      // If supplierInfo not found yet, get from first bill if available
      if (!supplierInfo && purchaseBills.length > 0) {
        const b = purchaseBills[0];
        supplierInfo = {
          id: supplierId,
          name: b.customerName || b.companyName || supplierId,
          companyName: b.companyName || b.customerName || supplierId,
          phone: b.customerPhone || "",
          email: b.customerEmail || "",
          gstNumber: b.vendorGstNumber || "",
        };
      }

      // 2. Fetch Payments made to this supplier (Payment Out)
      const payQb = paymentRepo
        .createQueryBuilder("payment")
        .where("payment.organizationId = :organizationId", { organizationId })
        .andWhere("payment.partyType = 'Vendor'");

      if (supplierInfo) {
        payQb.andWhere(
          "(payment.partyId = :suppId OR payment.partyName ILIKE :suppName)",
          { suppId: supplierId, suppName: `%${supplierInfo.name}%` }
        );
      } else {
        payQb.andWhere(
          "(payment.partyId = :suppId OR payment.partyName = :suppId OR payment.partyName ILIKE :suppSearch)",
          { suppId: supplierId, suppSearch: `%${supplierId}%` }
        );
      }

      const payments = await payQb.orderBy("payment.paymentDate", "ASC").getMany();

      if (!supplierInfo) {
        if (payments.length > 0) {
          supplierInfo = {
            id: supplierId,
            name: payments[0].partyName,
            companyName: payments[0].partyName,
            phone: "",
            email: "",
            gstNumber: "",
          };
        } else {
          supplierInfo = {
            id: supplierId,
            name: supplierId,
            companyName: supplierId,
            phone: "",
            email: "",
            gstNumber: "",
          };
        }
      }

      // Combine events
      const rawEvents: Array<{
        date: Date;
        createdAt: Date;
        type: "purchase_bill" | "payment_out";
        data: any;
      }> = [];

      purchaseBills.forEach((b) =>
        rawEvents.push({
          date: new Date(b.issueDate),
          createdAt: b.createdAt ? new Date(b.createdAt) : new Date(b.issueDate),
          type: "purchase_bill",
          data: b,
        })
      );

      payments.forEach((p) =>
        rawEvents.push({
          date: new Date(p.paymentDate),
          createdAt: p.createdAt ? new Date(p.createdAt) : new Date(p.paymentDate),
          type: "payment_out",
          data: p,
        })
      );

      // Sort by date ascending (chronological order)
      rawEvents.sort((a, b) => {
        const diff = a.date.getTime() - b.date.getTime();
        if (diff !== 0) return diff;
        return a.createdAt.getTime() - b.createdAt.getTime();
      });

      const startDateTime = startDate ? new Date(startDate).getTime() : 0;
      const endDateTime = endDate ? new Date(endDate).setHours(23, 59, 59, 999) : Infinity;

      let runningBalance = 0; // Positive = Payable to supplier
      let totalPurchase = 0; // Credit
      let totalPaid = 0;     // Debit

      const entries: LedgerEntry[] = [];

      for (const event of rawEvents) {
        let debit = 0;
        let credit = 0;
        let voucherType: LedgerEntry["voucherType"] = "Purchase Invoice";
        let voucherNo = "";
        let particulars = "";

        if (event.type === "purchase_bill") {
          voucherType = "Purchase Invoice";
          voucherNo = event.data.billNumber || event.data.invoiceId || `#${event.data.id?.substring(0, 8)}`;
          credit = Number(event.data.total) || 0; // Goods purchased = Liability / We owe
          particulars = `Purchase Invoice (${event.data.tax > 0 ? "GST" : "Regular"})`;
          runningBalance += credit;
          totalPurchase += credit;
        } else if (event.type === "payment_out") {
          voucherType = "Payment Given";
          voucherNo = event.data.paymentNumber;
          debit = Number(event.data.amount) || 0; // Amount paid = Liability reduced
          particulars = `Payment via ${event.data.paymentMode}${event.data.referenceNumber ? ` (Ref: ${event.data.referenceNumber})` : ""}`;
          runningBalance -= debit;
          totalPaid += debit;
        }

        const eventTime = event.date.getTime();
        if (eventTime >= startDateTime && eventTime <= endDateTime) {
          entries.push({
            id: event.data.id,
            date: event.date,
            voucherType,
            voucherNo,
            particulars,
            debit,
            credit,
            balance: runningBalance,
          });
        }
      }

      // Reverse entries so newest transaction is at top
      entries.reverse();

      res.json({
        supplier: supplierInfo,
        summary: {
          openingBalance: 0,
          totalPurchase, // Total goods purchased
          totalPaid,     // Total payment made to supplier
          closingBalance: runningBalance, // Positive = Payable (આપવાના બાકી)
        },
        entries,
      });
    } catch (error) {
      console.error("Error fetching supplier ledger:", error);
      res.status(500).json({ message: "Error fetching supplier ledger", error: String(error) });
    }
  }

  /**
   * Record a payment (જમા કે ઉધાર રકમ એન્ટ્રી)
   */
  static async recordPayment(req: CustomRequest, res: Response): Promise<void> {
    try {
      const organizationId = req.user?.organization?.id;
      const userId = req.user?.id;

      if (!organizationId) {
        res.status(403).json({ message: "Organization not found" });
        return;
      }

      const {
        partyId,
        partyType = "Customer",
        amount,
        paymentDate = new Date(),
        paymentMode = "Cash",
        referenceNumber,
        notes,
      } = req.body;

      if (!partyId) {
        res.status(400).json({ message: "Party is required" });
        return;
      }

      const numAmount = parseFloat(amount);
      if (isNaN(numAmount) || numAmount <= 0) {
        res.status(400).json({ message: "Valid payment amount is required" });
        return;
      }

      let resolvedPartyName = req.body.partyName || "";

      if (partyType === "Customer") {
        const customerRepo = getRepository(Customer);
        const customer = await customerRepo.findOne({
          where: { id: partyId, organizationId },
        });

        if (customer) {
          resolvedPartyName = customer.displayName || customer.name;
        } else {
          resolvedPartyName = req.body.partyName || "Customer";
        }
      } else {
        // Vendor / Supplier
        resolvedPartyName = req.body.partyName || "Supplier";
      }

      const paymentRepo = getRepository(Payment);
      const paymentNumber = await LedgerController.generatePaymentNumber(organizationId);

      const newPayment = paymentRepo.create({
        paymentNumber,
        type: partyType === "Vendor" ? "Payment Out" : "Payment In",
        partyType,
        partyId,
        partyName: resolvedPartyName,
        amount: numAmount,
        paymentDate: new Date(paymentDate),
        paymentMode,
        referenceNumber,
        notes,
        organizationId,
        createdById: userId,
      });

      const savedPayment = await paymentRepo.save(newPayment);

      res.status(201).json({
        message: `Payment of ₹${numAmount} recorded successfully against ${paymentNumber}`,
        payment: savedPayment,
      });
    } catch (error) {
      console.error("Error recording payment:", error);
      res.status(500).json({ message: "Error recording payment", error: String(error) });
    }
  }
}
