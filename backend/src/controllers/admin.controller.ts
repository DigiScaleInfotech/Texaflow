import { Request, Response } from "express";
import { getRepository } from "../config/database";
import { Organization } from "../entities/organization.entity";
import { OrganizationStatus } from "../interface/organization";
import { User } from "../entities/user.entity";
import { SubscriptionController } from "./subscription.controller";
import { MailService } from "../services/mail.service";
import { issueVendorPasswordSetupUrl } from "../utils/password-setup";
import { Customer } from "../entities/customer.entity";
import { Order } from "../entities/order.entity";
import { Challan } from "../entities/challan.entity";
import { Bill } from "../entities/bill.entity";
import { Expense } from "../entities/expense.entity";
import { Product } from "../entities/product.entity";
import { Category } from "../entities/category.entity";
import { Employee } from "../entities/employee.entity";
import { SubscriptionPlan } from "../entities/subscription-plan.entity";

/**
 * Generates a sanitized snapshot of core business tables (never includes password hashes or tokens).
 */
export async function buildBackupSnapshot() {
  const [
    subscriptionPlans,
    organizations,
    users,
    customers,
    orders,
    challans,
    bills,
    expenses,
    products,
    categories,
    employees,
  ] = await Promise.all([
    getRepository(SubscriptionPlan).find(),
    getRepository(Organization).find(),
    getRepository(User).find(),
    getRepository(Customer).find(),
    getRepository(Order).find({ relations: ["items"] }),
    getRepository(Challan).find({ relations: ["items"] }),
    getRepository(Bill).find({ relations: ["items"] }),
    getRepository(Expense).find(),
    getRepository(Product).find(),
    getRepository(Category).find(),
    getRepository(Employee).find(),
  ]);

  const safeOrganizations = organizations.map(({ password, ...rest }: any) => rest);
  const safeUsers = users.map(({ password, ...rest }: any) => rest);

  return {
    exportedAt: new Date().toISOString(),
    counts: {
      subscriptionPlans: subscriptionPlans.length,
      organizations: safeOrganizations.length,
      users: safeUsers.length,
      customers: customers.length,
      orders: orders.length,
      challans: challans.length,
      bills: bills.length,
      expenses: expenses.length,
      products: products.length,
      categories: categories.length,
      employees: employees.length,
    },
    data: {
      subscriptionPlans,
      organizations: safeOrganizations,
      users: safeUsers,
      customers,
      orders,
      challans,
      bills,
      expenses,
      products,
      categories,
      employees,
    },
  };
}

export class AdminController {
  /**
   * Approve an organization
   */
  static async approveOrganization(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { notes } = req.body;
      const organizationRepository = getRepository(Organization);

      const organization = await organizationRepository.findOne({
        where: { id },
        relations: ["user"],
      });

      if (!organization) {
        res.status(404).json({ message: "Organization not found" });
        return;
      }

      const previousStatus = organization.status;
      organization.status = OrganizationStatus.APPROVED;
      if (notes) {
        organization.adminNotes = notes;
      }

      await organizationRepository.save(organization);

      await SubscriptionController.ensureDefaultFreeSubscription(organization);

      if (previousStatus !== OrganizationStatus.APPROVED && organization.user) {
        try {
          const setupPasswordUrl = await issueVendorPasswordSetupUrl(
            organization.user
          );
          await MailService.sendApplicationStatusEmail(
            organization.user,
            "approved",
            organization.name,
            notes ||
              "Your application has been approved. Please set your password below to activate portal access.",
            { setupPasswordUrl }
          );
        } catch (emailErr) {
          console.error("Failed to send approval email in AdminController:", emailErr);
        }
      }

      res.json({
        message: "Organization approved successfully",
        organization,
      });
    } catch (error) {
      console.error("Error approving organization:", error);
      res.status(500).json({ message: "Error approving organization" });
    }
  }

  /**
   * Reject an organization
   */
  static async rejectOrganization(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      const organizationRepository = getRepository(Organization);

      const organization = await organizationRepository.findOne({
        where: { id },
      });

      if (!organization) {
        res.status(404).json({ message: "Organization not found" });
        return;
      }

      organization.status = OrganizationStatus.REJECTED;
      organization.adminNotes = reason || organization.adminNotes;

      await organizationRepository.save(organization);

      res.json({
        message: "Organization rejected successfully",
        organization,
      });
    } catch (error) {
      console.error("Error rejecting organization:", error);
      res.status(500).json({ message: "Error rejecting organization" });
    }
  }

  /**
   * Block an organization
   */
  static async blockOrganization(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      const organizationRepository = getRepository(Organization);

      const organization = await organizationRepository.findOne({
        where: { id },
      });

      if (!organization) {
        res.status(404).json({ message: "Organization not found" });
        return;
      }

      organization.status = OrganizationStatus.BLOCKED;
      organization.isActive = false;
      organization.adminNotes = reason || organization.adminNotes;

      await organizationRepository.save(organization);

      res.json({
        message: "Organization blocked successfully",
        organization,
      });
    } catch (error) {
      console.error("Error blocking organization:", error);
      res.status(500).json({ message: "Error blocking organization" });
    }
  }

  /**
   * Get pending organizations
   */
  static async getPendingOrganizations(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const organizationRepository = getRepository(Organization);

      const organizations = await organizationRepository.find({
        where: { status: OrganizationStatus.PENDING },
        relations: ["user"],
      });

      res.json({
        organizations,
      });
    } catch (error) {
      console.error("Error getting pending organizations:", error);
      res.status(500).json({ message: "Error getting pending organizations" });
    }
  }

  /**
   * Export a sanitized JSON snapshot of core database entities (Admin only)
   */
  static async exportBackup(req: Request, res: Response): Promise<void> {
    try {
      const snapshot = await buildBackupSnapshot();
      const dateTag = new Date().toISOString().slice(0, 10);
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="texaflow-backup-${dateTag}.json"`
      );
      res.send(JSON.stringify(snapshot, null, 2));
    } catch (error) {
      console.error("Error exporting database backup:", error);
      res.status(500).json({ message: "Error exporting database backup" });
    }
  }
}
