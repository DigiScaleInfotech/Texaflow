import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from "typeorm";
import { ChallanStatus, IChallan } from "../interface/challan";
import { Customer } from "./customer.entity";
import { Organization } from "./organization.entity";
import { User } from "./user.entity";
import { Order } from "./order.entity";
import { ChallanItem } from "./challan-item.entity";

@Entity("challans")
@Index(["status", "customerId"])
@Index(["organizationId", "ch_id"], { unique: true })
export class Challan implements IChallan {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index()
  @Column({ type: "varchar", length: 100, nullable: true })
  ch_id!: string; // Sequential ID scoped per organization like CH-1, CH-2

  @Column({ type: "uuid", nullable: true })
  @Index()
  orderId?: string;

  @ManyToOne(() => Order, { nullable: true, onDelete: "SET NULL" })
  @JoinColumn({ name: "orderId" })
  order?: Order;

  @Index()
  @Column({ name: "customerId", nullable: false })
  customerId!: string;

  @ManyToOne(() => Customer)
  @JoinColumn({ name: "customerId" })
  customer!: Customer;

  @Column({ type: "varchar", length: 255, nullable: true })
  customerName?: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  customerEmail?: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  customerPhone?: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  companyName?: string;

  @Index()
  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  challanDate!: Date;

  @Column({ type: "timestamp", nullable: true })
  deliveryDate?: Date;

  @Column({
    type: "enum",
    enum: ChallanStatus,
    default: ChallanStatus.DELIVERED,
  })
  status!: ChallanStatus;

  @Column({ nullable: true })
  deliveryAddress?: string;

  @Column({ nullable: true })
  deliveryCity?: string;

  @Column({ nullable: true })
  deliveryState?: string;

  @Column({ nullable: true })
  deliveryZip?: string;

  @Column({ nullable: true })
  vehicleNumber?: string;

  @Column({ nullable: true })
  transportName?: string;

  @Column({ nullable: true })
  lrNumber?: string;

  @Column({ type: "numeric", default: 0 })
  subtotal!: number;

  @Column({ type: "numeric", default: 0 })
  total!: number;

  @Column({ type: "text", nullable: true })
  notes?: string;

  @Column({ type: "boolean", default: false })
  isInvoiced!: boolean;

  @Column({ type: "varchar", nullable: true })
  invoiceId?: string; // Bill ID or Bill Number if invoiced

  @Column({ name: "organizationId", nullable: false })
  @Index()
  organizationId!: string;

  @ManyToOne(() => Organization)
  @JoinColumn({ name: "organizationId" })
  organization!: Organization;

  @Column({ nullable: true })
  createdById?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: "createdById" })
  createdBy?: User;

  @OneToMany(() => ChallanItem, (item) => item.challan, { cascade: true })
  items!: ChallanItem[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
