import { AdminService } from './admin.service';

describe('AdminService', () => {
  it('aggregates platform-wide analytics counts', async () => {
    const countMock = (n: number) => ({
      countDocuments: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(n),
      }),
    });

    const service = new AdminService(
      countMock(10) as any,
      countMock(2) as any,
      countMock(3) as any,
      countMock(25) as any,
      countMock(20) as any,
      {} as any,
      { record: jest.fn() } as any,
    );

    const analytics = await service.getAnalytics();
    expect(analytics.totalUsers).toBe(10);
    expect(analytics.totalHospitals).toBe(2);
    expect(analytics.totalDoctors).toBe(3);
    expect(analytics.totalReports).toBe(25);
    expect(analytics.totalAnalyses).toBe(20);
  });
});
