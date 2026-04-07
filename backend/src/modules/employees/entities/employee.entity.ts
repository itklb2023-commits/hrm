import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Department } from './department.entity';
import { Position } from './position.entity';
import { WorkShift } from './work-shift.entity';

@Entity('employees')
export class Employee {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'employee_code', length: 20, unique: true })
  employeeCode: string;

  @Column({ name: 'full_name', length: 100 })
  fullName: string;

  @Column({ type: 'enum', enum: ['Male', 'Female', 'Other'], nullable: true })
  gender: string;

  @Column({ name: 'date_of_birth', type: 'date', nullable: true })
  dateOfBirth: Date;

  @Column({ name: 'id_card_number', length: 20, nullable: true })
  idCardNumber: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ length: 100, nullable: true, unique: true })
  email: string;

  @Column({ length: 255, nullable: true })
  address: string;

  @Column({ name: 'avatar_url', length: 500, nullable: true })
  avatarUrl: string;

  @Column({ name: 'department_id' })
  @Index('idx_emp_department')
  departmentId: number;

  @Column({ name: 'position_id' })
  positionId: number;

  @Column({ name: 'shift_id', nullable: true })
  shiftId: number;

  @Column({ name: 'hire_date', type: 'date' })
  hireDate: Date;

  @Column({
    name: 'contract_type',
    type: 'enum',
    enum: ['Chính thức', 'Thử việc', 'Part-time', 'Thời vụ'],
    default: 'Chính thức',
  })
  contractType: string;

  @Column({
    type: 'enum',
    enum: ['ACTIVE', 'INACTIVE', 'RESIGNED'],
    default: 'ACTIVE',
  })
  @Index('idx_emp_status')
  status: string;

  @Column({ name: 'zkteco_pin', length: 20, nullable: true, unique: true })
  zktecoPin: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', nullable: true })
  updatedAt: Date;

  // Relations
  @ManyToOne(() => Department, { eager: true })
  @JoinColumn({ name: 'department_id' })
  department: Department;

  @ManyToOne(() => Position, { eager: true })
  @JoinColumn({ name: 'position_id' })
  position: Position;

  @ManyToOne(() => WorkShift, { nullable: true })
  @JoinColumn({ name: 'shift_id' })
  shift: WorkShift;
}
