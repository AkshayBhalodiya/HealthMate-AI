import { ForbiddenException } from '@nestjs/common';
import { Types } from 'mongoose';
import { NotificationsService } from './notifications.service';
import { NotificationType } from './schemas/notification.schema';

describe('NotificationsService', () => {
  it('creates non-sensitive notifications and enforces ownership on markAsRead', async () => {
    const userId = '507f1f77bcf86cd799439011';
    const otherUserId = '507f1f77bcf86cd799439099';

    const saveMock = jest.fn().mockImplementation(async function (this: any) {
      return this;
    });
    const modelCtor: any = jest.fn().mockImplementation((doc) => ({
      ...doc,
      _id: new Types.ObjectId('507f1f77bcf86cd799439033'),
      save: saveMock,
    }));
    modelCtor.findById = jest.fn().mockReturnValue({
      exec: jest.fn().mockResolvedValue({
        _id: 'n1',
        userId: { toString: () => otherUserId },
      }),
    });

    const service = new NotificationsService(modelCtor, {
      get: () => undefined,
    } as any);

    const created = await service.createNotification({
      userId,
      type: NotificationType.ANALYSIS_COMPLETED,
      title: 'Report analysis ready',
      message: 'Your uploaded medical report analysis is ready to view.',
    });

    expect(created.isRead).toBe(false);
    expect(saveMock).toHaveBeenCalledTimes(1);

    await expect(service.markAsRead('n1', userId)).rejects.toThrow(
      ForbiddenException,
    );
  });
});
