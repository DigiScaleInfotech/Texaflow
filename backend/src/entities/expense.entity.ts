import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

export enum ExpenseCategory {
  FACTORY = "Factory & Mill",
  OFFICE = "Office & Admin",
  TRANSPORT = "Transport & Freight",
  WAGES = "Daily Wages & Labor",
  RENT = "Rent & Utilities",
  MAINTENANCE = "Machine Repair & Maintenance",
  TEA_SNACKS = "Tea & Refreshments",
  OTHER = "Other Miscellaneous",
}

@Entity("expenses")
@Index(["organizationId", "exp_id"], { unique: true })
export class Expense {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  @Index()
  exp_id?: string; // EXP-0001, EXP-0002 scoped per organization

  @Column({ type: "varchar", length: 100, default: ExpenseCategory.OTHER })
  @Index()
  category!: string;

  @Column({ type: "varchar", length: 255, nullable: true, default: "Expense" })
  title?: string;

  @Column({ type: "numeric", precision: 12, scale: 2, default: 0 })
  amount!: number;

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  @Index()
  expenseDate!: Date;

  @Column({ type: "varchar", length: 150, nullable: true })
  paidTo?: string;

  @Column({ type: "varchar", length: 50, default: "Cash" })
  paymentMode!: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  referenceNumber?: string;

  @Column({ type: "text", nullable: true })
  notes?: string;

  @Column({ type: "uuid" })
  @Index()
  organizationId!: string;

  @Column({ type: "uuid", nullable: true })
  createdById?: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
