import { Router } from "express";
import { OrganizationController } from "../controllers/organization.controller";
import { OrganizationSubscriptionController } from "../controllers/organization-subscription.controller";
import { authenticate, isAdmin } from "../middleware/auth.middleware";

const router = Router();

// Apply authenticate middleware to all organization routes
router.use(authenticate);

// Current-tenant routes (registered before /:id so static segments resolve cleanly)
router.get("/current", OrganizationController.getCurrentOrganization);
router.put("/", OrganizationController.updateOrganization);

// Subscription endpoints
router.post("/subscribe", OrganizationSubscriptionController.subscribe);
router.get(
  "/subscription",
  OrganizationSubscriptionController.getCurrentSubscription
);

// Salary & organization settings endpoints
router.get("/salary-settings", OrganizationController.getSalarySettings);
router.put("/salary-settings", OrganizationController.updateSalarySettings);
router.get("/settings", OrganizationController.getSalarySettings);

// Admin-only cross-organization management routes
router.get("/", isAdmin, OrganizationController.getAllOrganizations);
router.post("/", isAdmin, OrganizationController.createOrganization);
router.get("/stats/dashboard", isAdmin, OrganizationController.searchOrganizations);
router.delete("/:id", isAdmin, OrganizationController.deleteOrganization);

// Get organization by ID (self or admin enforced inside controller)
router.get("/:id", OrganizationController.getOrganizationById);

export default router;
