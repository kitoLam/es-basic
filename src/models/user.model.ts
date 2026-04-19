import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from "typeorm";
import { BaseModel } from "../configs/shared/model/base.model";
import { UserRole } from "../configs/enums/user.enum";

@Entity("users")
export class User extends BaseModel{
  @PrimaryGeneratedColumn('uuid')
  id: string
  @Column({ type: "varchar", length: 255, nullable: true })
  email: string;

  @Column({ type: "varchar", length: 255, name: "full_name" })
  fullName: string;

  @Column({ type: "varchar", length: 20, nullable: true, name: "phone_number" })
  phoneNumber: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  role: UserRole;
}
