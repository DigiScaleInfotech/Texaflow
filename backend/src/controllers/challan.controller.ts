import { Request, Response } from "express";
import { getRepository } from "../config/database";
import { Challan } from "../entities/challan.entity";
import { ChallanItem } from "../entities/challan-item.entity";
import { Customer } from "../entities/customer.entity";
import { Product } from "../entities/product.entity";
import { Bill } from "../entities/bill.entity";
import { BillItem } from "../entities/bill-item.entity";
import { Order } from "../entities/order.entity";
import { ChallanStatus } from "../interface/challan";
import { BillType, BillStatus, PaymentStatus } from "../interface/bill";
import { InvoiceSettings } from "../entities/invoice-settings.entity";
import { Organization } from "../entities/organization.entity";
import { PDFService } from "../services/pdf.service";

interface CustomRequest extends Request {
  user?: any;
}

const isUUID = (str: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    str
  );

export class ChallanController {
  /**
   * Helper to generate sequential ch_id (CH-1, CH-2, etc.)
   */
  static async generateNextChallanId(organizationId: string): Promise<string> {
    const challanRepo = getRepository(Challan);
    const lastChallans = await challanRepo
      .createQueryBuilder("challan")
      .select("challan.ch_id")
      .where("challan.organizationId = :organizationId", { organizationId })
      .getMany();

    let maxNum = 0;
    for (const c of lastChallans) {
      if (c.ch_id) {
        const match = c.ch_id.match(/CH(?:AL)?-(\d+)/i) || c.ch_id.match(/(\d+)$/);
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maxNum) maxNum = num;
        }
      }
    }
    return `CH-${maxNum + 1}`;
  }

  /**
   * Get list of challans with filters & pagination
   */
  static async getChallans(req: CustomRequest, res: Response): Promise<void> {
    try {
      const organizationId = req.user?.organization?.id;
      if (!organizationId) {
        res.status(403).json({ message: "Organization not found for this user" });
        return;
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string;
      const customerId = req.query.customerId as string;
      const status = req.query.status as string;
      const isInvoiced = req.query.isInvoiced; // "true", "false", or undefined
      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;

      const challanRepo = getRepository(Challan);
      let queryBuilder = challanRepo
        .createQueryBuilder("challan")
        .leftJoinAndSelect("challan.customer", "customer")
        .leftJoinAndSelect("challan.items", "items")
        .where("challan.organizationId = :organizationId", { organizationId });

      if (search) {
        queryBuilder = queryBuilder.andWhere(
          "(challan.ch_id ILIKE :search OR " +
            "challan.customerName ILIKE :search OR " +
            "customer.name ILIKE :search OR " +
            "challan.vehicleNumber ILIKE :search OR " +
            "challan.lrNumber ILIKE :search)",
          { search: `%${search}%` }
        );
      }

      if (customerId) {
        queryBuilder = queryBuilder.andWhere(
          "challan.customerId = :customerId",
          { customerId }
        );
      }

      if (status) {
        queryBuilder = queryBuilder.andWhere("challan.status = :status", {
          status,
        });
      }

      if (isInvoiced !== undefined) {
        const boolVal = isInvoiced === "true";
        queryBuilder = queryBuilder.andWhere(
          "challan.isInvoiced = :boolVal",
          { boolVal }
        );
      }

      if (startDate) {
        queryBuilder = queryBuilder.andWhere(
          "challan.challanDate >= :startDate",
          { startDate: new Date(startDate) }
        );
      }

      if (endDate) {
        const end = new Date(endDate);
        end.setDate(end.getDate() + 1);
        queryBuilder = queryBuilder.andWhere(
          "challan.challanDate < :endDate",
          { endDate: end }
        );
      }

      const total = await queryBuilder.getCount();

      const challans = await queryBuilder
        .orderBy("challan.createdAt", "DESC")
        .skip((page - 1) * limit)
        .take(limit)
        .getMany();

      res.json({
        challans,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      });
    } catch (error) {
      console.error("Error getting challans:", error);
      res.status(500).json({ message: "Error fetching challans", error: String(error) });
    }
  }

  /**
   * Get single challan by ID (or ch_id)
   */
  static async getChallanById(req: CustomRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const organizationId = req.user?.organization?.id;

      if (!organizationId) {
        res.status(403).json({ message: "Organization not found" });
        return;
      }

      const challanRepo = getRepository(Challan);
      let queryBuilder = challanRepo
        .createQueryBuilder("challan")
        .leftJoinAndSelect("challan.customer", "customer")
        .leftJoinAndSelect("challan.items", "items")
        .leftJoinAndSelect("items.product", "product")
        .where("challan.organizationId = :organizationId", { organizationId });

      if (isUUID(id)) {
        queryBuilder = queryBuilder.andWhere("challan.id = :id", { id });
      } else {
        queryBuilder = queryBuilder.andWhere("challan.ch_id = :id", { id });
      }

      const challan = await queryBuilder.getOne();

      if (!challan) {
        res.status(404).json({ message: "Challan not found" });
        return;
      }

      res.json(challan);
    } catch (error) {
      console.error("Error getting challan by ID:", error);
      res.status(500).json({ message: "Error fetching challan", error: String(error) });
    }
  }

  /**
   * Download challan as PDF
   */
  static async downloadChallanPDF(
    req: CustomRequest,
    res: Response
  ): Promise<void> {
    try {
      const { id } = req.params;
      const organizationId = req.user?.organization?.id;

      if (!organizationId) {
        res
          .status(403)
          .json({ message: "Organization not found for this user" });
        return;
      }

      const challanRepo = getRepository(Challan);
      let queryBuilder = challanRepo
        .createQueryBuilder("challan")
        .leftJoinAndSelect("challan.customer", "customer")
        .leftJoinAndSelect("challan.items", "items")
        .leftJoinAndSelect("items.product", "product")
        .where("challan.organizationId = :organizationId", { organizationId });

      if (isUUID(id)) {
        queryBuilder = queryBuilder.andWhere("challan.id = :id", { id });
      } else {
        queryBuilder = queryBuilder.andWhere("challan.ch_id = :id", { id });
      }

      const challan = (await queryBuilder.getOne()) as Challan | null;
      if (!challan) {
        res.status(404).json({ message: "Challan not found" });
        return;
      }

      // Get organization invoice settings
      const invoiceSettingsRepo = getRepository(InvoiceSettings);
      const invoiceSettings = await invoiceSettingsRepo.findOne({
        where: { organizationId },
      });

      // Get organization details
      const organizationRepo = getRepository(Organization);
      const organization = await organizationRepo.findOne({
        where: { id: organizationId },
        relations: ["addresses"],
      });

      const orgAddress =
        typeof invoiceSettings?.organizationAddress === "string"
          ? invoiceSettings.organizationAddress
          : invoiceSettings?.organizationAddress?.street || "";

      const orgData = {
        name: invoiceSettings?.organizationName || organization?.name || "",
        gstNumber: invoiceSettings?.gstNumber || "",
        phone: organization?.phone || "",
        email: organization?.email || "",
        address: orgAddress,
        bankDetails: invoiceSettings?.bankDetails || {},
        termsAndConditions: invoiceSettings?.termsAndConditions || [],
        challanColumns:
          invoiceSettings?.additionalFields?.itemColumns ||
          invoiceSettings?.additionalFields?.challanColumns ||
          null,
      };

      await PDFService.generateChallanPDF(challan as Challan, res, orgData);
    } catch (error: any) {
      console.error("Error generating challan PDF:", error);
      res.status(500).json({
        message: "Error generating challan PDF",
        error: error.message || String(error),
      });
    }
  }

  /**
   * Create a new Challan
   */
  static async createChallan(req: CustomRequest, res: Response): Promise<void> {
    try {
      const organizationId = req.user?.organization?.id;
      const userId = req.user?.id;

      if (!organizationId) {
        res.status(403).json({ message: "Organization not found" });
        return;
      }

      const {
        customerId,
        orderId,
        challanDate,
        deliveryDate,
        status = ChallanStatus.DELIVERED,
        deliveryAddress,
        deliveryCity,
        deliveryState,
        deliveryZip,
        vehicleNumber,
        transportName,
        lrNumber,
        notes,
        items,
      } = req.body;

      if (!customerId) {
        res.status(400).json({ message: "Customer ID is required" });
        return;
      }

      if (!items || !Array.isArray(items) || items.length === 0) {
        res.status(400).json({ message: "At least one item is required" });
        return;
      }

      const customerRepo = getRepository(Customer);
      const customer = await customerRepo.findOne({ where: { id: customerId } });
      if (!customer) {
        res.status(404).json({ message: "Customer not found" });
        return;
      }

      const ch_id = await ChallanController.generateNextChallanId(organizationId);

      let subtotal = 0;
      const validatedItems: any[] = [];

      for (const item of items) {
        const qty = Number(item.quantity) || 1;
        const unitPrice = parseFloat(item.unitPrice) || 0;
        const itemTotal = qty * unitPrice;
        subtotal += itemTotal;

        validatedItems.push({
          productId: item.productId && isUUID(item.productId) ? item.productId : null,
          productName: item.productName || item.name || "Item",
          description: item.description || "",
          hsnCode: item.hsnCode || undefined,
          quantity: qty,
          carton: Number(item.carton) || 0,
          weight: Number(item.weight) || 0,
          unit: item.unit || "KG",
          unitPrice,
          total: itemTotal,
          notes: item.notes || "",
        });
      }

      const challanRepo = getRepository(Challan);
      const challanItemRepo = getRepository(ChallanItem);

      const newChallan = challanRepo.create({
        ch_id,
        orderId: orderId && isUUID(orderId) ? orderId : undefined,
        customerId,
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        companyName: customer.companyName,
        challanDate: challanDate ? new Date(challanDate) : new Date(),
        deliveryDate: deliveryDate ? new Date(deliveryDate) : undefined,
        status: status as ChallanStatus,
        deliveryAddress: deliveryAddress || customer.address || "",
        deliveryCity: deliveryCity || customer.city || "",
        deliveryState: deliveryState || customer.state || "",
        deliveryZip: deliveryZip || customer.postalCode || "",
        vehicleNumber,
        transportName,
        lrNumber,
        subtotal,
        total: subtotal,
        notes,
        isInvoiced: false,
        organizationId,
        createdById: userId,
      });

      const savedChallan = await challanRepo.save(newChallan);

      // Save items
      const itemsToSave = validatedItems.map((item) =>
        challanItemRepo.create({
          ...item,
          challanId: savedChallan.id,
        })
      );
      await challanItemRepo.save(itemsToSave);

      // Return full challan
      const result = await challanRepo.findOne({
        where: { id: savedChallan.id },
        relations: ["items", "customer"],
      });

      res.status(201).json(result);
    } catch (error) {
      console.error("Error creating challan:", error);
      res.status(500).json({ message: "Error creating challan", error: String(error) });
    }
  }

  /**
   * Update Challan status or details
   */
  static async updateChallan(req: CustomRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const organizationId = req.user?.organization?.id;

      if (!organizationId) {
        res.status(403).json({ message: "Organization not found" });
        return;
      }

      const challanRepo = getRepository(Challan);
      const challan = await challanRepo.findOne({
        where: { id, organizationId },
        relations: ["items"],
      });

      if (!challan) {
        res.status(404).json({ message: "Challan not found" });
        return;
      }

      const {
        status,
        deliveryDate,
        vehicleNumber,
        transportName,
        lrNumber,
        notes,
      } = req.body;

      if (status) challan.status = status;
      if (deliveryDate) challan.deliveryDate = new Date(deliveryDate);
      if (vehicleNumber !== undefined) challan.vehicleNumber = vehicleNumber;
      if (transportName !== undefined) challan.transportName = transportName;
      if (lrNumber !== undefined) challan.lrNumber = lrNumber;
      if (notes !== undefined) challan.notes = notes;

      const updated = await challanRepo.save(challan);
      res.json(updated);
    } catch (error) {
      console.error("Error updating challan:", error);
      res.status(500).json({ message: "Error updating challan", error: String(error) });
    }
  }

  /**
   * Delete Challan
   */
  static async deleteChallan(req: CustomRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const organizationId = req.user?.organization?.id;

      if (!organizationId) {
        res.status(403).json({ message: "Organization not found" });
        return;
      }

      const challanRepo = getRepository(Challan);
      const challan = await challanRepo.findOne({ where: { id, organizationId } });

      if (!challan) {
        res.status(404).json({ message: "Challan not found" });
        return;
      }

      if (challan.isInvoiced) {
        res.status(400).json({
          message: "Cannot delete a challan that has already been converted to an invoice",
        });
        return;
      }

      await challanRepo.remove(challan);
      res.json({ message: "Challan deleted successfully" });
    } catch (error) {
      console.error("Error deleting challan:", error);
      res.status(500).json({ message: "Error deleting challan", error: String(error) });
    }
  }

  /**
   * Convert single or multiple Challans of a customer into an Invoice (Bill)
   * Essential for textile month-end consolidate billing!
   */
  static async convertChallansToInvoice(
    req: CustomRequest,
    res: Response
  ): Promise<void> {
    try {
      const organizationId = req.user?.organization?.id;
      const userId = req.user?.id;

      if (!organizationId) {
        res.status(403).json({ message: "Organization not found" });
        return;
      }

      const { challanIds, applyGst = false, dueDate } = req.body;

      if (!challanIds || !Array.isArray(challanIds) || challanIds.length === 0) {
        res.status(400).json({ message: "Please provide at least one challan ID" });
        return;
      }

      const challanRepo = getRepository(Challan);
      const billRepo = getRepository(Bill);
      const billItemRepo = getRepository(BillItem);
      const customerRepo = getRepository(Customer);
      const invoiceSettingsRepo = getRepository(InvoiceSettings);

      // Fetch all selected challans with their items
      const challans = await challanRepo
        .createQueryBuilder("challan")
        .leftJoinAndSelect("challan.items", "items")
        .leftJoinAndSelect("challan.customer", "customer")
        .where("challan.id IN (:...challanIds)", { challanIds })
        .andWhere("challan.organizationId = :organizationId", { organizationId })
        .getMany();

      if (challans.length === 0) {
        res.status(404).json({ message: "No valid challans found" });
        return;
      }

      // Ensure all challans belong to the same customer
      const customerId = challans[0].customerId;
      const differentCustomer = challans.some((c) => c.customerId !== customerId);
      if (differentCustomer) {
        res.status(400).json({
          message: "All selected challans must belong to the same customer to combine into one invoice.",
        });
        return;
      }

      // Check if any challan is already invoiced
      const alreadyInvoiced = challans.filter((c) => c.isInvoiced);
      if (alreadyInvoiced.length > 0) {
        res.status(400).json({
          message: `Challan ${alreadyInvoiced.map((c) => c.ch_id).join(", ")} has already been converted to an invoice.`,
        });
        return;
      }

      const customer = challans[0].customer || (await customerRepo.findOne({ where: { id: customerId } }));
      if (!customer) {
        res.status(404).json({ message: "Customer not found" });
        return;
      }

      // Get invoice settings for GST rate & sequential Bill numbering
      const orgSettings = await invoiceSettingsRepo.findOne({ where: { organizationId } });
      const gstRate = orgSettings?.gstRate || 5; // Default 5% textile GST

      // Generate Bill Number
      const lastBill = await billRepo
        .createQueryBuilder("bill")
        .where("bill.organizationId = :organizationId", { organizationId })
        .orderBy("bill.createdAt", "DESC")
        .getOne();

      let nextBillNum = 1;
      if (lastBill && lastBill.billNumber) {
        const match = lastBill.billNumber.match(/(\d+)$/);
        if (match) {
          nextBillNum = parseInt(match[1], 10) + 1;
        }
      }
      const billPrefix = orgSettings?.invoicePrefix || "INV-";
      const billNumber = `${billPrefix}${String(nextBillNum).padStart(4, "0")}`;

      // Aggregate items from all challans
      let subtotal = 0;
      const combinedItems: any[] = [];
      const chIdsList: string[] = [];

      for (const challan of challans) {
        chIdsList.push(challan.ch_id);
        if (challan.items && challan.items.length > 0) {
          for (const item of challan.items) {
            subtotal += Number(item.total) || 0;
            combinedItems.push({
              productId: item.productId,
              description: `${item.productName}${item.description ? ` - ${item.description}` : ""} (Ref: ${challan.ch_id})`,
              hsnCode: item.hsnCode || undefined,
              quantity: item.quantity,
              carton: item.carton || 0,
              weight: item.weight || 0,
              unit: item.unit || "KG",
              unitPrice: item.unitPrice,
              total: item.total,
            });
          }
        }
      }

      const tax = applyGst ? subtotal * (gstRate / 100) : 0;
      const total = subtotal + tax;

      // Create new Bill
      const newBill = billRepo.create({
        billNumber,
        invoiceId: challans[0].id, // primary ref
        customerId: customer.id,
        customerName: customer.name,
        customerEmail: customer.email || "",
        customerPhone: customer.phone,
        companyName: customer.companyName || "",
        billType: BillType.SALES,
        issueDate: new Date(),
        dueDate: dueDate ? new Date(dueDate) : new Date(Date.now() + 15 * 86400000),
        subtotal,
        tax,
        discount: 0,
        total,
        amountPaid: 0,
        amountRemaining: total,
        status: BillStatus.ACTIVE,
        paymentStatus: PaymentStatus.PENDING,
        notes: `Consolidated bill against Delivery Challan(s): ${chIdsList.join(", ")}`,
        organizationId,
        createdById: userId,
      });

      const savedBill = await billRepo.save(newBill);

      // Save bill items
      const billItemsToSave = combinedItems.map((ci) =>
        billItemRepo.create({
          ...ci,
          billId: savedBill.id,
        })
      );
      await billItemRepo.save(billItemsToSave);

      // Mark challans as invoiced
      for (const challan of challans) {
        challan.isInvoiced = true;
        challan.status = ChallanStatus.INVOICED;
        challan.invoiceId = savedBill.billNumber || savedBill.id;
        await challanRepo.save(challan);
      }

      res.status(201).json({
        message: `Successfully created Invoice ${savedBill.billNumber} from ${challans.length} challan(s)`,
        bill: savedBill,
      });
    } catch (error) {
      console.error("Error converting challans to invoice:", error);
      res.status(500).json({ message: "Error converting challans to invoice", error: String(error) });
    }
  }
}
