import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindOptionsWhere } from 'typeorm';
import { Employee } from './entities/employee.entity';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { QueryEmployeeDto } from './dto/query-employee.dto';

@Injectable()
export class EmployeesService {
  private readonly logger = new Logger(EmployeesService.name);

  constructor(
    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,
  ) {}

  /**
   * Danh sách nhân viên có phân trang + filter
   */
  async findAll(query: QueryEmployeeDto) {
    const { search, departmentId, positionId, status, page = 1, limit = 20 } = query;

    const where: FindOptionsWhere<Employee> = {};

    if (departmentId) where.departmentId = departmentId;
    if (positionId) where.positionId = positionId;
    if (status) where.status = status;

    const qb = this.employeeRepo
      .createQueryBuilder('emp')
      .leftJoinAndSelect('emp.department', 'dept')
      .leftJoinAndSelect('emp.position', 'pos');

    if (search) {
      qb.andWhere(
        '(emp.fullName LIKE :search OR emp.employeeCode LIKE :search)',
        { search: `%${search}%` },
      );
    }
    if (departmentId) qb.andWhere('emp.departmentId = :departmentId', { departmentId });
    if (positionId) qb.andWhere('emp.positionId = :positionId', { positionId });
    if (status) qb.andWhere('emp.status = :status', { status });

    qb.orderBy('emp.fullName', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Chi tiết một nhân viên
   */
  async findOne(id: number): Promise<Employee> {
    const employee = await this.employeeRepo.findOne({
      where: { id },
      relations: ['department', 'position', 'shift'],
    });
    if (!employee) throw new NotFoundException(`Nhân viên #${id} không tồn tại`);
    return employee;
  }

  /**
   * Tạo nhân viên mới
   */
  async create(dto: CreateEmployeeDto): Promise<Employee> {
    // Kiểm tra trùng mã
    const existing = await this.employeeRepo.findOne({
      where: { employeeCode: dto.employeeCode },
    });
    if (existing) {
      throw new ConflictException(`Mã nhân viên ${dto.employeeCode} đã tồn tại`);
    }

    const employee = this.employeeRepo.create(dto);
    const saved = await this.employeeRepo.save(employee);
    this.logger.log(`Created employee ${saved.employeeCode}`);
    return saved;
  }

  /**
   * Cập nhật nhân viên
   */
  async update(id: number, dto: UpdateEmployeeDto): Promise<Employee> {
    const employee = await this.findOne(id);
    Object.assign(employee, dto);
    const updated = await this.employeeRepo.save(employee);
    this.logger.log(`Updated employee #${id}`);
    return updated;
  }

  /**
   * Xóa mềm — đổi trạng thái sang INACTIVE
   */
  async softDelete(id: number): Promise<void> {
    const employee = await this.findOne(id);
    employee.status = 'INACTIVE';
    await this.employeeRepo.save(employee);
    this.logger.log(`Soft-deleted employee #${id}`);
  }
}
