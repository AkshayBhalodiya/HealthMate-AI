import { ForbiddenException } from '@nestjs/common';
import { UserRole } from '@healthmate/shared';
import { Types } from 'mongoose';
import { AppointmentsService } from './appointments.service';
import { AppointmentStatus } from './schemas/appointment.schema';

describe('AppointmentsService', () => {
  it('forbids unrelated patients from modifying another patient appointment', async () => {
    const apptModelMock = {
      findById: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          _id: new Types.ObjectId('507f1f77bcf86cd799439055'),
          patientId: { toString: () => '507f1f77bcf86cd799439099' },
          doctorId: { toString: () => '507f1f77bcf86cd799439044' },
        }),
      }),
    };

    const service = new AppointmentsService(
      apptModelMock as any,
      {} as any,
      { record: jest.fn() } as any,
    );

    await expect(
      service.update(
        '507f1f77bcf86cd799439055',
        '507f1f77bcf86cd799439011',
        UserRole.PATIENT,
        { status: AppointmentStatus.CANCELLED },
      ),
    ).rejects.toThrow(ForbiddenException);
  });
});
