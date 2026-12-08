import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

@Entity("payments")
export class Payment {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", length: 50, unique: true })
  @Index()
  paymentNumber!: string; // PAY-0001, PAY-0002...

  @Column({ type: "varchar", length: 30, default: "Payment In" })
  @Index()
  type!: string; // "Payment In" (Receipt from Customer) or "Payment Out" (to Vendor)

  @Column({ type: "varchar", length: 30, default: "Customer" })
  partyType!: string; // "Customer" or "Vendor"

  @Column({ type: "uuid", nullable: true })
  @Index()
  partyId?: string;

  @Column({ type: "varchar", length: 150 })
  partyName!: string;

  @Column({ type: "numeric", precision: 12, scale: 2, default: 0 })
  amount!: number;

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  paymentDate!: Date;

  @Column({ type: "varchar", length: 50, default: "Cash" })
  paymentMode!: string; // Cash, Bank Transfer, UPI, Cheque

  @Column({ type: "varchar", length: 100, nullable: true })
  referenceNumber?: string; // Cheque No, UTR, UPI Txn ID

  @Column({ type: "uuid", nullable: true })
  @Index()
  billId?: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  billNumber?: string;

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
