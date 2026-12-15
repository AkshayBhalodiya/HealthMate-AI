import { ConflictException } from '@nestjs/common';
import { HospitalsService } from './hospitals.service';

describe('HospitalsService', () => {
  it('rejects duplicate hospital registration numbers', async () => {
    const hospitalModelMock = {
      findOne: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue({ _id: 'h1' }),
      }),
    };

    const service = new HospitalsService(hospitalModelMock as any, {} as any);
    await expect(
      service.createHospital({
        name: 'Test Hospital',
        registrationNumber: 'REG-1',
      }),
    ).rejects.toThrow(ConflictException);
  });
});
