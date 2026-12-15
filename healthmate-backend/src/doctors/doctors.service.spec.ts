import { ForbiddenException } from '@nestjs/common';
import { Types } from 'mongoose';
import { DoctorsService } from './doctors.service';

describe('DoctorsService', () => {
  it('blocks access to patients not assigned to the doctor', async () => {
    const doctorModelMock = {
      findOne: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          _id: new Types.ObjectId('507f1f77bcf86cd799439044'),
        }),
      }),
    };
    const appointmentModelMock = {
      exists: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      }),
    };

    const service = new DoctorsService(
      doctorModelMock as any,
      appointmentModelMock as any,
      {} as any,
      {} as any,
      {} as any,
      { record: jest.fn() } as any,
    );

    await expect(
      service.getAssignedPatientRecord(
        '507f1f77bcf86cd799439011',
        '507f1f77bcf86cd799439022',
      ),
    ).rejects.toThrow(ForbiddenException);
  });
});
