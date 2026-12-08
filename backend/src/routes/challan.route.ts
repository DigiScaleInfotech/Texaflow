import { Router } from "express";
import { ChallanController } from "../controllers/challan.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.use(authenticate);

// List challans with filters
router.get("/", ChallanController.getChallans);

// Convert one or more challans to an invoice
router.post("/convert-to-invoice", ChallanController.convertChallansToInvoice);

// Get single challan
router.get("/:id", ChallanController.getChallanById);

// Download challan PDF
router.get("/:id/pdf", ChallanController.downloadChallanPDF);

// Create new challan
router.post("/", ChallanController.createChallan);

// Update challan
router.put("/:id", ChallanController.updateChallan);

// Delete challan
router.delete("/:id", ChallanController.deleteChallan);

export default router;
