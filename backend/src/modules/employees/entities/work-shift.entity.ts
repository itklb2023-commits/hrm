import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('work_shifts')
export class WorkShift {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50 })
  name: string;

  @Column({ name: 'check_in_time', type: 'time' })
  checkInTime: string;

  @Column({ name: 'check_out_time', type: 'time' })
  checkOutTime: string;

  @Column({ name: 'late_threshold', type: 'int', default: 15 })
  lateThreshold: number;

  @Column({ name: 'apply_saturday', type: 'tinyint', default: 1 })
  applySaturday: boolean;

  @Column({ name: 'is_active', type: 'tinyint', default: 1 })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
