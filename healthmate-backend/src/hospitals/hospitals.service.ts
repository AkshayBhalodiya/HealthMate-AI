import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateDepartmentDto, CreateHospitalDto } from './dto/hospital.dto';
import { Department, DepartmentDocument } from './schemas/department.schema';
import { Hospital, HospitalDocument } from './schemas/hospital.schema';

@Injectable()
export class HospitalsService {
  constructor(
    @InjectModel(Hospital.name)
    private readonly hospitalModel: Model<HospitalDocument>,
    @InjectModel(Department.name)
    private readonly departmentModel: Model<DepartmentDocument>,
  ) {}

  async createHospital(dto: CreateHospitalDto): Promise<HospitalDocument> {
    const exists = await this.hospitalModel
      .findOne({ registrationNumber: dto.registrationNumber })
      .exec();
    if (exists) {
      throw new ConflictException('Hospital registration number already exists');
    }
    const created = new this.hospitalModel(dto);
    return created.save();
  }

  async listHospitals(): Promise<HospitalDocument[]> {
    return this.hospitalModel.find().sort({ createdAt: -1 }).exec();
  }

  async createDepartment(dto: CreateDepartmentDto): Promise<DepartmentDocument> {
    const created = new this.departmentModel({
      hospitalId: new Types.ObjectId(dto.hospitalId),
      name: dto.name,
      code: dto.code.toUpperCase().trim(),
    });
    return created.save();
  }

  async listDepartments(hospitalId?: string): Promise<DepartmentDocument[]> {
    const filter = hospitalId
      ? { hospitalId: new Types.ObjectId(hospitalId) }
      : {};
    return this.departmentModel.find(filter).sort({ name: 1 }).exec();
  }
}
