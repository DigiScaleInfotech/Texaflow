import { Router } from "express";
import { ExpenseController } from "../controllers/expense.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.use(authenticate);

// Expense routes
router.get("/summary", ExpenseController.getExpenseSummary);
router.get("/", ExpenseController.getExpenses);
router.get("/:id", ExpenseController.getExpenseById);
router.post("/", ExpenseController.createExpense);
router.put("/:id", ExpenseController.updateExpense);
router.delete("/:id", ExpenseController.deleteExpense);

export default router;
