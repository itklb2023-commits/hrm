import { Test, TestingModule } from '@nestjs/testing';
import { EmployeesService } from './employees.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Employee } from './entities/employee.entity';
import { NotFoundException, ConflictException } from '@nestjs/common';

describe('EmployeesService', () => {
  let service: EmployeesService;

  const mockQueryBuilder = {
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
  };

  const mockEmployeeRepo = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmployeesService,
        { provide: getRepositoryToken(Employee), useValue: mockEmployeeRepo },
      ],
    }).compile();

    service = module.get<EmployeesService>(EmployeesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated result', async () => {
      const result = await service.findAll({ page: 1, limit: 20 });
      expect(result.data).toEqual([]);
      expect(result.meta.total).toBe(0);
    });
  });

  describe('findOne', () => {
    it('should throw NotFoundException if not found', async () => {
      mockEmployeeRepo.findOne.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });

    it('should return employee if found', async () => {
      const emp = { id: 1, fullName: 'Test' };
      mockEmployeeRepo.findOne.mockResolvedValue(emp);
      const result = await service.findOne(1);
      expect(result).toEqual(emp);
    });
  });

  describe('create', () => {
    it('should throw ConflictException if code exists', async () => {
      mockEmployeeRepo.findOne.mockResolvedValue({ id: 1 });
      await expect(
        service.create({ employeeCode: 'NV001' } as any),
      ).rejects.toThrow(ConflictException);
    });

    it('should create successfully', async () => {
      mockEmployeeRepo.findOne.mockResolvedValue(null);
      const newEmp = { id: 2, employeeCode: 'NV006', fullName: 'New' };
      mockEmployeeRepo.create.mockReturnValue(newEmp);
      mockEmployeeRepo.save.mockResolvedValue(newEmp);

      const result = await service.create({
        employeeCode: 'NV006',
        fullName: 'New',
        departmentId: 1,
        positionId: 1,
        hireDate: '2024-01-01',
      } as any);

      expect(result.employeeCode).toBe('NV006');
    });
  });
});
