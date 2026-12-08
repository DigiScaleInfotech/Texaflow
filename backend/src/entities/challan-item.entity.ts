import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from "typeorm";
import { IChallanItem } from "../interface/challan";
import { Challan } from "./challan.entity";
import { Product } from "./product.entity";

@Entity("challan_items")
export class ChallanItem implements IChallanItem {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index()
  @Column({ type: "uuid" })
  challanId!: string;

  @ManyToOne(() => Challan, (challan) => challan.items, { onDelete: "CASCADE" })
  @JoinColumn({ name: "challanId", referencedColumnName: "id" })
  challan!: Challan;

  @Index()
  @Column({ type: "uuid", nullable: true })
  productId?: string;

  @ManyToOne(() => Product, { nullable: true, onDelete: "SET NULL" })
  @JoinColumn({ name: "productId" })
  product?: Product;

  @Column({ type: "varchar", length: 255 })
  productName!: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  hsnCode?: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  description?: string;

  @Column({ type: "int" })
  quantity!: number;

  @Column({ type: "int", nullable: true, default: 0 })
  carton?: number;

  @Column({ type: "numeric", nullable: true, default: 0 })
  weight?: number;

  @Column({ type: "varchar", length: 50, nullable: true, default: "KG" })
  unit?: string;

  @Column({
    type: "decimal",
    precision: 10,
    scale: 2,
    default: 0,
  })
  unitPrice!: number;

  @Column({
    type: "decimal",
    precision: 10,
    scale: 2,
    default: 0,
  })
  total!: number;

  @Column({ type: "text", nullable: true })
  notes?: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
