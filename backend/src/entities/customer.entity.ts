import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
  Index,
} from "typeorm";
import { Order } from "./order.entity";
import { Bill } from "./bill.entity";
import { Organization } from "./organization.entity";
import { getMetadataArgsStorage } from "typeorm";

@Entity("customers")
@Index(["organizationId", "cus_id"], { unique: true })
export class Customer {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  @Index()
  cus_id!: string; // Sequential customer identifier scoped per organization

  @Column({ type: "varchar", length: 100, nullable: true }) // Changed to nullable: true temporarily
  name: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  email: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  phone: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  alternatePhone: string;

  @Column({ type: "text", nullable: true })
  address: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  city: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  district: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  town: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  state: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  postalCode: string;

  @Column({ type: "varchar", length: 100, nullable: true, default: "India" })
  country: string;

  @Column({ type: "varchar", length: 10, nullable: true })
  gender: string;

  @Column({ type: "text", nullable: true })
  notes: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  companyName: string;

  @Column({ type: "varchar", length: 50, default: "Customer" })
  accountType: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  salutation: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  firstName: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  lastName: string;

  @Column({ type: "varchar", length: 150, nullable: true })
  displayName: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  workPhone: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  mobile: string;

  @Column({ type: "varchar", length: 50, default: "ENGLISH" })
  partyLanguage: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  accountsPayableReceivable: string;

  @Column({ type: "varchar", length: 50, default: "INR - INDIAN RUPEE" })
  currency: string;

  @Column({ type: "varchar", length: 100, default: "Due on Receipt" })
  paymentTerms: string;

  @Column({ type: "numeric", precision: 12, scale: 2, default: 0 })
  openingBalance: number;

  @Column({ type: "numeric", precision: 12, scale: 2, default: 0 })
  creditLimit: number;

  @Column({ type: "boolean", default: false })
  isMsmeRegistered: boolean;

  @Column({ type: "varchar", length: 50, nullable: true })
  msmeType: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  msmeRegNumber: string;

  @Column({ type: "boolean", default: false })
  allowPortalAccess: boolean;

  @Column({ type: "varchar", length: 100, nullable: true })
  tds: string;

  // Billing Address
  @Column({ type: "varchar", length: 150, nullable: true })
  billingAttention: string;

  @Column({ type: "varchar", length: 100, nullable: true, default: "India" })
  billingCountry: string;

  @Column({ type: "text", nullable: true })
  billingAddress1: string;

  @Column({ type: "text", nullable: true })
  billingAddress2: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  billingCity: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  billingState: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  billingPinCode: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  billingPhone: string;

  // Shipping Address
  @Column({ type: "varchar", length: 150, nullable: true })
  shippingAttention: string;

  @Column({ type: "varchar", length: 100, nullable: true, default: "India" })
  shippingCountry: string;

  @Column({ type: "text", nullable: true })
  shippingAddress1: string;

  @Column({ type: "text", nullable: true })
  shippingAddress2: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  shippingCity: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  shippingState: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  shippingPinCode: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  shippingPhone: string;

  // Brokerage
  @Column({ type: "varchar", length: 150, nullable: true })
  brokerName: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  brokerWorkPhone: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  brokerMobile: string;

  @Column({ type: "numeric", precision: 5, scale: 2, nullable: true })
  brokeragePercentage: number;

  @Column({ type: "varchar", length: 150, nullable: true })
  brokerEmail: string;

  // Contact Persons
  @Column({ type: "jsonb", nullable: true, default: () => "'[]'" })
  contactPersons: { name: string; designation: string; phone: string }[];

  // Bank Details
  @Column({ type: "varchar", length: 150, nullable: true })
  bankAccountHolderName: string;

  @Column({ type: "varchar", length: 150, nullable: true })
  bankName: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  bankAccountNumber: string;

  @Column({ type: "varchar", length: 30, nullable: true })
  bankIfsc: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  bankUpiId: string;

  @Column({ type: "varchar", length: 50, default: "auto_upi" })
  bankQrCodeSetup: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  bankQrCodeImage: string;

  // Remarks
  @Column({ type: "text", nullable: true })
  remarks: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  gstNumber: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  gstState: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  gstType: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  pan: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  image: string;

  @Column({ type: "varchar", length: 20, default: "NEW" })
  status: string;

  @Index()
  @Column({ type: "uuid", nullable: true })
  organizationId: string;

  @ManyToOne(() => Organization)
  @JoinColumn({ name: "organizationId" })
  organization: Organization;

  @OneToMany(() => Order, (order) => order.customer)
  orders: Order[];

  @OneToMany(() => Bill, (bill) => bill.customer)
  bills: Bill[];

  @Column({ type: "boolean", default: false })
  isTemporary: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

