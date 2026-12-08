import { Request, Response } from "express";
import { getRepository } from "../config/database";
import { Expense, ExpenseCategory } from "../entities/expense.entity";

export class ExpenseController {
  /**
   * Helper to generate next sequential expense ID (e.g. EXP-0001)
   */
  private static async getNextExpenseId(organizationId: string): Promise<string> {
    const expenseRepo = getRepository(Expense);
    const lastExpenses = await expenseRepo.find({
      order: { createdAt: "DESC" },
      take: 20,
    });

    let maxNum = 0;
    for (const exp of lastExpenses) {
      if (exp.exp_id) {
        const match = exp.exp_id.match(/EXP-(\d+)/i) || exp.exp_id.match(/(\d+)$/);
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maxNum) maxNum = num;
        }
      }
    }
    return `EXP-${String(maxNum + 1).padStart(4, "0")}`;
  }

  /**
   * Create a new expense entry
   */
  static async createExpense(req: Request, res: Response): Promise<void> {
    try {
      const organizationId = (req as any).user?.organization?.id || (req as any).user?.organizationId;
      const userId = (req as any).user?.id;

      if (!organizationId) {
        res.status(400).json({ message: "Organization ID is missing" });
        return;
      }

      const {
        title,
        category,
        amount,
        expenseDate,
        paidTo,
        paymentMode,
        referenceNumber,
        notes,
      } = req.body;

      if (!title || !title.trim()) {
        res.status(400).json({ message: "Expense title/description is required" });
        return;
      }

      const numericAmount = parseFloat(amount);
      if (isNaN(numericAmount) || numericAmount <= 0) {
        res.status(400).json({ message: "Please enter a valid amount greater than 0" });
        return;
      }

      const exp_id = await ExpenseController.getNextExpenseId(organizationId);
      const expenseRepo = getRepository(Expense);

      const newExpense = expenseRepo.create({
        exp_id,
        title: title.trim(),
        category: category || ExpenseCategory.OTHER,
        amount: numericAmount,
        expenseDate: expenseDate ? new Date(expenseDate) : new Date(),
        paidTo: paidTo?.trim() || undefined,
        paymentMode: paymentMode || "Cash",
        referenceNumber: referenceNumber?.trim() || undefined,
        notes: notes?.trim() || undefined,
        organizationId,
        createdById: userId,
      });

      const savedExpense = await expenseRepo.save(newExpense);

      res.status(201).json({
        message: "Expense recorded successfully",
        expense: savedExpense,
      });
    } catch (error) {
      console.error("Error creating expense:", error);
      res.status(500).json({ message: "Failed to record expense", error: String(error) });
    }
  }

  /**
   * List expenses with filters and pagination (Newest first)
   */
  static async getExpenses(req: Request, res: Response): Promise<void> {
    try {
      const organizationId = (req as any).user?.organization?.id || (req as any).user?.organizationId;
      if (!organizationId) {
        res.status(400).json({ message: "Organization ID is missing" });
        return;
      }

      const {
        search,
        category,
        paymentMode,
        startDate,
        endDate,
        page = "1",
        limit = "50",
      } = req.query;

      const pageNum = parseInt(page as string, 10) || 1;
      const limitNum = parseInt(limit as string, 10) || 50;
      const skip = (pageNum - 1) * limitNum;

      const expenseRepo = getRepository(Expense);
      const qb = expenseRepo.createQueryBuilder("expense")
        .where("expense.organizationId = :organizationId", { organizationId });

      if (category) {
        qb.andWhere("expense.category = :category", { category });
      }

      if (paymentMode) {
        qb.andWhere("expense.paymentMode = :paymentMode", { paymentMode });
      }

      if (startDate) {
        qb.andWhere("expense.expenseDate >= :startDate", {
          startDate: new Date(startDate as string),
        });
      }

      if (endDate) {
        const endDateTime = new Date(endDate as string);
        endDateTime.setHours(23, 59, 59, 999);
        qb.andWhere("expense.expenseDate <= :endDate", { endDate: endDateTime });
      }

      if (search) {
        const searchTerm = `%${search}%`;
        qb.andWhere(
          "(expense.title ILIKE :search OR expense.paidTo ILIKE :search OR expense.exp_id ILIKE :search OR expense.referenceNumber ILIKE :search)",
          { search: searchTerm }
        );
      }

      // Latest / Newest transactions first
      qb.orderBy("expense.expenseDate", "DESC")
        .addOrderBy("expense.createdAt", "DESC")
        .skip(skip)
        .take(limitNum);

      const [expenses, total] = await qb.getManyAndCount();

      res.json({
        expenses,
        total,
        page: pageNum,
        totalPages: Math.ceil(total / limitNum),
      });
    } catch (error) {
      console.error("Error fetching expenses:", error);
      res.status(500).json({ message: "Failed to fetch expenses", error: String(error) });
    }
  }

  /**
   * Get KPI and category summaries for expenses
   */
  static async getExpenseSummary(req: Request, res: Response): Promise<void> {
    try {
      const organizationId = (req as any).user?.organization?.id || (req as any).user?.organizationId;
      if (!organizationId) {
        res.status(400).json({ message: "Organization ID is missing" });
        return;
      }

      const expenseRepo = getRepository(Expense);

      // Today's range
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date();
      todayEnd.setHours(23, 59, 59, 999);

      // Current Month range
      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);
      const monthEnd = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0, 23, 59, 59, 999);

      // All expenses for this org
      const allExpenses = await expenseRepo.find({
        where: { organizationId },
      });

      let totalExpense = 0;
      let todayExpense = 0;
      let thisMonthExpense = 0;
      let cashTotal = 0;
      let onlineTotal = 0;

      const categoryMap: { [cat: string]: number } = {};

      for (const exp of allExpenses) {
        const amt = Number(exp.amount) || 0;
        const expDate = new Date(exp.expenseDate);

        totalExpense += amt;

        if (expDate >= todayStart && expDate <= todayEnd) {
          todayExpense += amt;
        }

        if (expDate >= monthStart && expDate <= monthEnd) {
          thisMonthExpense += amt;
        }

        if (exp.paymentMode === "Cash") {
          cashTotal += amt;
        } else {
          onlineTotal += amt;
        }

        categoryMap[exp.category] = (categoryMap[exp.category] || 0) + amt;
      }

      // Find top category
      let topCategory = "None";
      let topCategoryAmount = 0;
      for (const [cat, amt] of Object.entries(categoryMap)) {
        if (amt > topCategoryAmount) {
          topCategoryAmount = amt;
          topCategory = cat;
        }
      }

      res.json({
        totalExpense,
        todayExpense,
        thisMonthExpense,
        topCategory,
        topCategoryAmount,
        cashTotal,
        onlineTotal,
        count: allExpenses.length,
      });
    } catch (error) {
      console.error("Error fetching expense summary:", error);
      res.status(500).json({ message: "Failed to fetch expense summary", error: String(error) });
    }
  }

  /**
   * Get single expense by ID
   */
  static async getExpenseById(req: Request, res: Response): Promise<void> {
    try {
      const organizationId = (req as any).user?.organization?.id || (req as any).user?.organizationId;
      const { id } = req.params;

      const expenseRepo = getRepository(Expense);
      const expense = await expenseRepo.findOne({
        where: { id, organizationId },
      });

      if (!expense) {
        res.status(404).json({ message: "Expense not found" });
        return;
      }

      res.json(expense);
    } catch (error) {
      console.error("Error fetching expense:", error);
      res.status(500).json({ message: "Failed to fetch expense", error: String(error) });
    }
  }

  /**
   * Update existing expense
   */
  static async updateExpense(req: Request, res: Response): Promise<void> {
    try {
      const organizationId = (req as any).user?.organization?.id || (req as any).user?.organizationId;
      const { id } = req.params;

      const expenseRepo = getRepository(Expense);
      const expense = await expenseRepo.findOne({
        where: { id, organizationId },
      });

      if (!expense) {
        res.status(404).json({ message: "Expense not found" });
        return;
      }

      const {
        title,
        category,
        amount,
        expenseDate,
        paidTo,
        paymentMode,
        referenceNumber,
        notes,
      } = req.body;

      if (title !== undefined) expense.title = title.trim();
      if (category !== undefined) expense.category = category;
      if (amount !== undefined) expense.amount = parseFloat(amount);
      if (expenseDate !== undefined) expense.expenseDate = new Date(expenseDate);
      if (paidTo !== undefined) expense.paidTo = paidTo?.trim() || null;
      if (paymentMode !== undefined) expense.paymentMode = paymentMode;
      if (referenceNumber !== undefined) expense.referenceNumber = referenceNumber?.trim() || null;
      if (notes !== undefined) expense.notes = notes?.trim() || null;

      const updated = await expenseRepo.save(expense);

      res.json({
        message: "Expense updated successfully",
        expense: updated,
      });
    } catch (error) {
      console.error("Error updating expense:", error);
      res.status(500).json({ message: "Failed to update expense", error: String(error) });
    }
  }

  /**
   * Delete an expense
   */
  static async deleteExpense(req: Request, res: Response): Promise<void> {
    try {
      const organizationId = (req as any).user?.organization?.id || (req as any).user?.organizationId;
      const { id } = req.params;

      const expenseRepo = getRepository(Expense);
      const expense = await expenseRepo.findOne({
        where: { id, organizationId },
      });

      if (!expense) {
        res.status(404).json({ message: "Expense not found" });
        return;
      }

      await expenseRepo.remove(expense);

      res.json({ message: "Expense deleted successfully" });
    } catch (error) {
      console.error("Error deleting expense:", error);
      res.status(500).json({ message: "Failed to delete expense", error: String(error) });
    }
  }
}
