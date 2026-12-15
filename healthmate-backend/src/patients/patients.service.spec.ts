import { SupportedLanguage } from '@healthmate/shared';
import { PatientsService } from './patients.service';

describe('PatientsService', () => {
  it('calculates profile completion percentage accurately', () => {
    const service = new PatientsService({} as any);

    const low = service.calculateCompletionPercent({
      preferredLanguage: SupportedLanguage.EN,
    });
    expect(low).toBe(13);

    const full = service.calculateCompletionPercent({
      dateOfBirth: new Date('1992-05-14'),
      gender: 'Female',
      heightCm: 165,
      weightKg: 60,
      preferredLanguage: SupportedLanguage.GU,
      emergencyContact: { name: 'Riya', relationship: 'Sister', phone: '99999' },
      allergies: ['Peanuts'],
      medicalHistory: [],
    });
    expect(full).toBe(100);
  });
});
