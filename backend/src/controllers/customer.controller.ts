import type { Request } from "express";
import { Response } from "express";
import { getRepository } from "../config/database";
import { Customer } from "../entities/customer.entity";
import { Organization } from "../entities/organization.entity";
import { CustomerStatus } from "../interface/customer";
import { Not } from "typeorm";
import { MediaService } from "../services/media.service";
import { Order } from "../entities/order.entity";
import { OrderItem } from "../entities/order-item.entity";
import { Bill } from "../entities/bill.entity";
import { BillItem } from "../entities/bill-item.entity";
import type { CustomRequest } from "../middleware/auth.middleware";
import { v4 as uuidv4 } from "uuid";

// Define a custom request interface with the user property
// interface CustomRequest extends Request {
//   user?: any; // Using 'any' type to match the auth middleware
// }

export class CustomerController {
  /**
   * Get all customers with pagination and filtering
   */
  static async getCustomers(req: CustomRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const organizationId = req.user?.organization?.id;

      if (!organizationId) {
        res
          .status(403)
          .json({ message: "Organization not found for this user" });
        return;
      }

      // Extract query parameters
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string;
      const gender = req.query.gender as string;
      const state = req.query.state as string;
      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;
      const status = req.query.status as CustomerStatus;

      const customerRepository = getRepository(Customer);

      // Build query for organization's customers
      let queryBuilder = customerRepository
        .createQueryBuilder("customer")
        .where("customer.organizationId = :organizationId", { organizationId })
        .leftJoinAndSelect("customer.organization", "organization");

      // Apply filters if provided
      if (search) {
        queryBuilder = queryBuilder.andWhere(
          "(customer.name ILIKE :search OR " +
            "customer.cus_id ILIKE :search OR " +
            "customer.displayName ILIKE :search OR " +
            "customer.companyName ILIKE :search OR " +
            "customer.phone ILIKE :search OR " +
            "customer.mobile ILIKE :search OR " +
            "customer.email ILIKE :search OR " +
            "customer.gstNumber ILIKE :search)",
          { search: `%${search}%` }
        );
      }

      if (gender) {
        queryBuilder = queryBuilder.andWhere("customer.gender = :gender", {
          gender,
        });
      }

      if (state) {
        queryBuilder = queryBuilder.andWhere("customer.state ILIKE :state", {
          state: `%${state}%`,
        });
      }

      if (status) {
        queryBuilder = queryBuilder.andWhere("customer.status = :status", {
          status,
        });
      }

      if (startDate) {
        queryBuilder = queryBuilder.andWhere(
          "customer.createdAt >= :startDate",
          {
            startDate: new Date(startDate),
          }
        );
      }

      if (endDate) {
        // Add one day to include the end date fully
        const endDatePlusOne = new Date(endDate);
        endDatePlusOne.setDate(endDatePlusOne.getDate() + 1);

        queryBuilder = queryBuilder.andWhere("customer.createdAt < :endDate", {
          endDate: endDatePlusOne,
        });
      }

      // Get total count
      const total = await queryBuilder.getCount();

      // Apply pagination
      const customers = await queryBuilder
        .orderBy("customer.createdAt", "DESC")
        .skip((page - 1) * limit)
        .take(limit)
        .getMany();

      res.json({
        customers,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      });
    } catch (error) {
      console.error("Error fetching customers:", error);
      res.status(500).json({ message: "Error fetching customers" });
    }
  }

  /**
   * Get customer by ID
   */
  static async getCustomerById(
    req: CustomRequest,
    res: Response
  ): Promise<void> {
    try {
      const userId = req.user!.id;
      const organizationId = req.user?.organization?.id;
      const { id } = req.params;

      if (!organizationId) {
        res
          .status(403)
          .json({ message: "Organization not found for this user" });
        return;
      }

      const customerRepository = getRepository(Customer);
      const orderRepository = getRepository(Order);

      // Check if id is a valid UUID
      const isUUID =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          id
        );

      // Find customer by ID (uuid) or cus_id (sequential ID like CUST-1)
      const customer = await customerRepository.findOne({
        where: isUUID
          ? [{ id, organizationId }, { cus_id: id, organizationId }]
          : { cus_id: id, organizationId },
        relations: ["organization"],
      });

      if (!customer) {
        res.status(404).json({ message: "Customer not found" });
        return;
      }

      const customerDbId = customer.id;

      // Get customer's orders with product details
      const orders = await orderRepository.find({
        where: { customerId: customerDbId, organizationId },
        relations: ["items", "items.product"], // Include product details
        order: { orderDate: "DESC" },
        take: 10, // Limit to recent 10 orders
      });

      // Calculate order statistics
      const totalOrders = await orderRepository.count({
        where: { customerId: customerDbId, organizationId },
      });

      const totalSpent = await orderRepository
        .createQueryBuilder("order")
        .select("SUM(order.total)", "sum")
        .where("order.customerId = :customerId", { customerId: customerDbId })
        .andWhere("order.organizationId = :organizationId", { organizationId })
        .getRawOne()
        .then((result) => parseFloat(result?.sum || "0"));

      // Last order date
      const lastOrder = await orderRepository.findOne({
        where: { customerId: customerDbId, organizationId },
        order: { orderDate: "DESC" },
      });

      // Get recent products purchased
      const allOrderItems = orders.flatMap((order) => order.items || []);

      // Create a map to track unique products and their purchase frequency
      const productMap = new Map();

      allOrderItems.forEach((item) => {
        if (item.productId) {
          if (!productMap.has(item.productId)) {
            productMap.set(item.productId, {
              productId: item.productId,
              productName:
                item.productName || item.product?.name || "Unknown Product",
              count: parseInt(item.quantity.toString()),
              totalSpent: parseFloat(
                (item.quantity * item.unitPrice).toString()
              ),
              lastPurchased: item.order?.orderDate || new Date(),
              image: item.product?.imageUrl || item.productImageUrl || null,
            });
          } else {
            const existingProduct = productMap.get(item.productId);
            existingProduct.count += parseInt(item.quantity.toString());
            existingProduct.totalSpent += parseFloat(
              (item.quantity * item.unitPrice).toString()
            );

            // Update last purchased date if this order is more recent
            if (
              item.order?.orderDate &&
              existingProduct.lastPurchased < item.order.orderDate
            ) {
              existingProduct.lastPurchased = item.order.orderDate;
            }
          }
        }
      });

      // Convert map to array and sort by count (most purchased first)
      const recentProducts = Array.from(productMap.values())
        .sort((a, b) => b.count - a.count)
        .slice(0, 5); // Limit to top 5 products

      // Add some computed values for the frontend
      const enhancedCustomer = {
        ...customer,
        totalOrders: totalOrders || 0,
        totalSpent: totalSpent || 0,
        lastOrderDate: lastOrder?.orderDate || null,
        // Add default values for fields that might be null
        status: customer.status || CustomerStatus.ACTIVE,
        creditLimit: customer.creditLimit || 0,
        paymentTerms: customer.paymentTerms || "Net 30",
        // Include detailed recent orders data with item details
        recentOrders: orders.map((order) => ({
          id: order.id,
          or_id: order.or_id,
          orderDate: order.orderDate,
          status: order.status,
          paymentStatus: order.paymentStatus,
          total: order.total,
          items:
            order.items?.map((item: any) => ({
              id: item.id,
              productId: item.productId,
              productName:
                item.productName || item.product?.name || "Unknown Product",
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              total: item.total,
              productImage: item.product?.imageUrl || null,
            })) || [],
          itemCount: order.items?.length || 0,
        })),
        // Add recently purchased products summary
        recentProducts,
      };

      res.json(enhancedCustomer);
    } catch (error) {
      console.error("Error fetching customer:", error);
      res.status(500).json({ message: "Error fetching customer" });
    }
  }

  /**
   * Create a new customer with optional image upload
   */
  static async createCustomer(
    req: CustomRequest,
    res: Response
  ): Promise<void> {
    try {
      const organizationId = req.user?.organization?.id;
      const customerData = { ...req.body };

      // Handle mediaUrl from middleware
      if ((req as any).mediaUrl) {
        customerData.image = (req as any).mediaUrl;
      }

      // Handle fallback values for name and phone
      if (!customerData.name) {
        customerData.name =
          customerData.displayName ||
          `${customerData.firstName || ""} ${customerData.lastName || ""}`.trim() ||
          customerData.companyName ||
          "";
      }

      if (!customerData.phone) {
        customerData.phone =
          customerData.mobile || customerData.workPhone || "";
      }

      // Remove UI-only fields
      delete customerData.bankReAccountNumber;

      // Parse contactPersons if sent as JSON string
      if (typeof customerData.contactPersons === "string") {
        try {
          customerData.contactPersons = JSON.parse(customerData.contactPersons);
        } catch (e) {
          customerData.contactPersons = [];
        }
      }
      if (!Array.isArray(customerData.contactPersons)) {
        customerData.contactPersons = [];
      }

      // Convert boolean fields
      customerData.isMsmeRegistered =
        customerData.isMsmeRegistered === true ||
        customerData.isMsmeRegistered === "true";
      customerData.allowPortalAccess =
        customerData.allowPortalAccess === true ||
        customerData.allowPortalAccess === "true";

      // Sanitize numeric fields (must not be empty string "")
      customerData.openingBalance =
        customerData.openingBalance !== undefined &&
        customerData.openingBalance !== "" &&
        customerData.openingBalance !== null
          ? parseFloat(customerData.openingBalance) || 0
          : 0;

      customerData.creditLimit =
        customerData.creditLimit !== undefined &&
        customerData.creditLimit !== "" &&
        customerData.creditLimit !== null
          ? parseFloat(customerData.creditLimit) || 0
          : 0;

      if (
        customerData.brokeragePercentage !== undefined &&
        customerData.brokeragePercentage !== "" &&
        customerData.brokeragePercentage !== null
      ) {
        const parsed = parseFloat(customerData.brokeragePercentage);
        customerData.brokeragePercentage = isNaN(parsed) ? null : parsed;
      } else {
        customerData.brokeragePercentage = null;
      }

      // Clean empty strings for optional nullable text fields
      Object.keys(customerData).forEach((key) => {
        if (customerData[key] === "") {
          customerData[key] = null;
        }
      });

      // Validate required fields
      if (!customerData.name || !customerData.name.trim()) {
        res.status(400).json({ message: "Display Name or Customer Name is required" });
        return;
      }
      if (!customerData.phone || !customerData.phone.trim()) {
        res.status(400).json({ message: "Mobile number is required" });
        return;
      }

      // Restore defaults if null
      customerData.name = customerData.name.trim();
      customerData.phone = customerData.phone.trim();
      customerData.accountType = customerData.accountType || "Customer";
      customerData.partyLanguage = customerData.partyLanguage || "ENGLISH";
      customerData.currency = customerData.currency || "INR - INDIAN RUPEE";
      customerData.paymentTerms = customerData.paymentTerms || "Due on Receipt";
      customerData.status = customerData.status || CustomerStatus.NEW;

      // Sequential short customer ID starting from 1: 1, 2, 3...
      const customerRepository = getRepository(Customer);
      const allCustomers = await customerRepository.find({
        select: ["cus_id"],
      });

      let maxNum = 0;
      allCustomers.forEach((c) => {
        if (c.cus_id) {
          const match = c.cus_id.match(/(\d+)$/);
          if (match) {
            const num = parseInt(match[1], 10);
            if (!isNaN(num) && num > maxNum) {
              maxNum = num;
            }
          }
        }
      });

      const nextNum = maxNum + 1;
      const cus_id = `CUST-${nextNum}`;

      // Create new customer
      const customer = customerRepository.create({
        ...customerData,
        cus_id,
        organizationId: organizationId || null,
      });

      await customerRepository.save(customer);

      res.status(201).json({
        message: "Customer created successfully",
        customer,
      });
    } catch (error: any) {
      console.error("Error creating customer:", error);
      res.status(500).json({
        message: error?.message || "Error creating customer",
        detail: error?.detail,
      });
    }
  }

  /**
   * Update customer with optional image upload
   */
  static async updateCustomer(
    req: CustomRequest,
    res: Response
  ): Promise<void> {
    try {
      const customerRepository = getRepository(Customer);
      const { id } = req.params;
      const updates = { ...req.body };

      // Find the customer
      const customer = await customerRepository.findOne({ where: { id } });
      if (!customer) {
        res.status(404).json({ message: "Customer not found" });
        return;
      }

      // Use mediaUrl from middleware if present
      if ((req as any).mediaUrl) {
        updates.image = (req as any).mediaUrl;
      }

      delete updates.bankReAccountNumber;

      if (typeof updates.contactPersons === "string") {
        try {
          updates.contactPersons = JSON.parse(updates.contactPersons);
        } catch (e) {
          updates.contactPersons = [];
        }
      }

      if (typeof updates.isMsmeRegistered !== "undefined") {
        updates.isMsmeRegistered =
          updates.isMsmeRegistered === true || updates.isMsmeRegistered === "true";
      }
      if (typeof updates.allowPortalAccess !== "undefined") {
        updates.allowPortalAccess =
          updates.allowPortalAccess === true || updates.allowPortalAccess === "true";
      }

      if (updates.openingBalance !== undefined) {
        updates.openingBalance =
          updates.openingBalance !== "" && updates.openingBalance !== null
            ? parseFloat(updates.openingBalance) || 0
            : 0;
      }
      if (updates.creditLimit !== undefined) {
        updates.creditLimit =
          updates.creditLimit !== "" && updates.creditLimit !== null
            ? parseFloat(updates.creditLimit) || 0
            : 0;
      }
      if (updates.brokeragePercentage !== undefined) {
        if (updates.brokeragePercentage !== "" && updates.brokeragePercentage !== null) {
          const parsed = parseFloat(updates.brokeragePercentage);
          updates.brokeragePercentage = isNaN(parsed) ? null : parsed;
        } else {
          updates.brokeragePercentage = null;
        }
      }

      Object.keys(updates).forEach((key) => {
        if (updates[key] === "") {
          updates[key] = null;
        }
      });

      // Update customer fields
      Object.assign(customer, updates);

      await customerRepository.save(customer);

      res.json({ customer });
    } catch (error: any) {
      console.error("Error updating customer:", error);
      res.status(500).json({
        message: error?.message || "Error updating customer",
        detail: error?.detail,
      });
    }
  }

  /**
   * Delete customer
   */
  static async deleteCustomer(
    req: CustomRequest,
    res: Response
  ): Promise<void> {
    try {
      const userId = req.user!.id;
      const organizationId = req.user?.organization?.id;
      const { id } = req.params;

      if (!organizationId) {
        res
          .status(403)
          .json({ message: "Organization not found for this user" });
        return;
      }

      // Find customer by ID and ensure it belongs to the user's organization
      const customerRepository = getRepository(Customer);
      const customer = await customerRepository.findOne({
        where: { id, organizationId },
      });

      if (!customer) {
        res.status(404).json({ message: "Customer not found" });
        return;
      }

      // Check for existing orders referencing this customer
      const orderRepository = getRepository(
        require("../entities/order.entity").Order
      );
      const orderCount = await orderRepository.count({
        where: { customerId: id },
      });
      if (orderCount > 0) {
        res.status(409).json({
          message:
            "Cannot delete customer: There are existing orders linked to this customer.",
        });
        return;
      }

      // Delete customer
      await customerRepository.remove(customer);

      res.json({ message: "Customer deleted successfully" });
    } catch (error) {
      console.error("Error deleting customer:", error);
      res.status(500).json({ message: "Error deleting customer" });
    }
  }

  /**
   * Delete customer and all their orders (and order items) in a transaction
   */
  static async forceDeleteCustomerWithOrders(
    req: CustomRequest,
    res: Response
  ): Promise<void> {
    try {
      const userId = req.user!.id;
      const organizationId = req.user?.organization?.id;
      const { id } = req.params;

      if (!organizationId) {
        res
          .status(403)
          .json({ message: "Organization not found for this user" });
        return;
      }

      const customerRepository = getRepository(Customer);
      const orderRepository = getRepository(Order);
      const orderItemRepository = getRepository(OrderItem);
      const billRepository = getRepository(Bill);
      const billItemRepository = getRepository(BillItem);

      // Find customer
      const customer = await customerRepository.findOne({
        where: { id, organizationId },
      });

      if (!customer) {
        res.status(404).json({ message: "Customer not found" });
        return;
      }

      // Get all orders for this customer
      const orders = await orderRepository.find({
        where: { customerId: id, organizationId },
      });

      // Get all bills for this customer
      const bills = await billRepository.find({
        where: { customerId: id, organizationId },
      });

      // Start transaction
      const connection = orderRepository.manager.connection;
      const queryRunner = connection.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();

      try {
        // Delete all order items for each order
        for (const order of orders) {
          await queryRunner.manager.delete(OrderItem, { orderId: order.id });
        }
        // Delete all orders for this customer
        await queryRunner.manager.delete(Order, {
          customerId: id,
          organizationId,
        });

        // Delete all bill items for each bill
        for (const bill of bills) {
          await queryRunner.manager.delete(BillItem, { billId: bill.id });
        }
        // Delete all bills for this customer
        await queryRunner.manager.delete(Bill, {
          customerId: id,
          organizationId,
        });

        // Delete the customer
        await queryRunner.manager.delete(Customer, { id, organizationId });

        await queryRunner.commitTransaction();
        res.json({
          message: "Customer, their orders, and bills deleted successfully",
        });
      } catch (err) {
        await queryRunner.rollbackTransaction();
        res
          .status(500)
          .json({
            message: "Error deleting customer and related data",
            error: err instanceof Error ? err.message : String(err),
          });
      } finally {
        await queryRunner.release();
      }
    } catch (error) {
      console.error("Error force deleting customer and related data:", error);
      res
        .status(500)
        .json({ message: "Error force deleting customer and related data" });
    }
  }

  /**
   * Get customer statistics
   */
  static async getCustomerStats(
    req: CustomRequest,
    res: Response
  ): Promise<void> {
    try {
      const userId = req.user!.id;
      const organizationId = req.user?.organization?.id;

      if (!organizationId) {
        res
          .status(403)
          .json({ message: "Organization not found for this user" });
        return;
      }

      const customerRepository = getRepository(Customer);

      // Get total count
      const totalCustomers = await customerRepository.count({
        where: { organizationId },
      });

      // Get counts by status
      const activeCustomers = await customerRepository.count({
        where: { organizationId, status: CustomerStatus.ACTIVE },
      });

      const newCustomers = await customerRepository.count({
        where: { organizationId, status: CustomerStatus.NEW },
      });

      const inactiveCustomers = await customerRepository.count({
        where: { organizationId, status: CustomerStatus.INACTIVE },
      });

      // Get customers by state
      const customersByState = await customerRepository
        .createQueryBuilder("customer")
        .select("customer.state", "state")
        .addSelect("COUNT(customer.id)", "count")
        .where("customer.organizationId = :organizationId", { organizationId })
        .andWhere("customer.state IS NOT NULL")
        .groupBy("customer.state")
        .getRawMany();

      // Get top customers by spend
      const topCustomers = await customerRepository.find({
        where: { organizationId },
        order: { totalSpent: "DESC" },
        take: 5,
      });

      res.json({
        totalCustomers,
        activeCustomers,
        newCustomers,
        inactiveCustomers,
        customersByState,
        topCustomers,
      });
    } catch (error) {
      console.error("Error fetching customer stats:", error);
      res.status(500).json({ message: "Error fetching customer statistics" });
    }
  }
}
