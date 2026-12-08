import { Router } from "express";
import { LedgerController } from "../controllers/ledger.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.use(authenticate);

// Get suppliers list for ledger
router.get("/suppliers", LedgerController.getSuppliers);

// Get customer ledger statement
router.get("/customer/:customerId", LedgerController.getCustomerLedger);

// Get supplier ledger statement
router.get("/supplier/:supplierId", LedgerController.getSupplierLedger);

// Record payment (Payment In from Customer or Payment Out to Vendor)
router.post("/payment", LedgerController.recordPayment);

export default router;
