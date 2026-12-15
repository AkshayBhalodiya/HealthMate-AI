import { ForbiddenException } from '@nestjs/common';
import { Types } from 'mongoose';
import { MedicalRecordsService } from './medical-records.service';

describe('MedicalRecordsService', () => {
  const patientId = '507f1f77bcf86cd799439011';
  const otherPatientId = '507f1f77bcf86cd799439099';

  it('compares matching parameters and flags unit mismatches as non-comparable', async () => {
    const r1 = {
      _id: new Types.ObjectId('507f1f77bcf86cd799439051'),
      patientId: new Types.ObjectId(patientId),
      originalFileName: 'jan.pdf',
      reportType: 'CBC',
    };
    const r2 = {
      _id: new Types.ObjectId('507f1f77bcf86cd799439052'),
      patientId: new Types.ObjectId(patientId),
      originalFileName: 'jun.pdf',
      reportType: 'CBC',
    };

    const reportModelMock = {
      findOne: jest
        .fn()
        .mockReturnValueOnce({ exec: jest.fn().mockResolvedValue(r1) })
        .mockReturnValueOnce({ exec: jest.fn().mockResolvedValue(r2) }),
    };

    const labResultModelMock = {
      find: jest
        .fn()
        .mockReturnValueOnce({
          exec: jest.fn().mockResolvedValue([
            {
              parameterName: 'Hemoglobin',
              normalizedParameter: 'hemoglobin',
              observedValue: '12.5',
              numericValue: 12.5,
              unit: 'g/dL',
              referenceRange: '12.0 - 16.0',
            },
            {
              parameterName: 'Glucose',
              normalizedParameter: 'glucose',
              observedValue: '95',
              numericValue: 95,
              unit: 'mg/dL',
              referenceRange: '70 - 100',
            },
          ]),
        })
        .mockReturnValueOnce({
          exec: jest.fn().mockResolvedValue([
            {
              parameterName: 'Hemoglobin',
              normalizedParameter: 'hemoglobin',
              observedValue: '13.5',
              numericValue: 13.5,
              unit: 'g/dL',
              referenceRange: '12.0 - 16.0',
            },
            {
              parameterName: 'Glucose',
              normalizedParameter: 'glucose',
              observedValue: '5.5',
              numericValue: 5.5,
              unit: 'mmol/L',
              referenceRange: '3.9 - 5.6',
            },
          ]),
        }),
    };

    const service = new MedicalRecordsService(
      {} as any,
      reportModelMock as any,
      labResultModelMock as any,
    );

    const res = await service.compareReports(
      patientId,
      r1._id.toString(),
      r2._id.toString(),
    );

    const hb = res.comparisons.find((c) => c.normalizedParameter === 'hemoglobin');
    const glu = res.comparisons.find((c) => c.normalizedParameter === 'glucose');

    expect(hb?.comparable).toBe(true);
    expect(hb?.difference).toBe(1);
    expect(glu?.comparable).toBe(false);
    expect(glu?.difference).toBeNull();
  });

  it('rejects cross-patient report comparison', async () => {
    const reportModelMock = {
      findOne: jest
        .fn()
        .mockReturnValueOnce({
          exec: jest.fn().mockResolvedValue({
            _id: 'r1',
            patientId: { toString: () => patientId },
          }),
        })
        .mockReturnValueOnce({
          exec: jest.fn().mockResolvedValue({
            _id: 'r2',
            patientId: { toString: () => otherPatientId },
          }),
        }),
    };

    const service = new MedicalRecordsService(
      {} as any,
      reportModelMock as any,
      {} as any,
    );

    await expect(service.compareReports(patientId, 'r1', 'r2')).rejects.toThrow(
      ForbiddenException,
    );
  });
});
