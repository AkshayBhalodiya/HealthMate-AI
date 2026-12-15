import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { PaginationQueryDto } from '../common/dto/pagination.dto';
import {
  Notification,
  NotificationDocument,
  NotificationType,
} from './schemas/notification.schema';

export interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  metadata?: Record<string, unknown>;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectModel(Notification.name)
    private readonly notificationModel: Model<NotificationDocument>,
    private readonly configService: ConfigService,
  ) {}

  async createNotification(
    input: CreateNotificationInput,
  ): Promise<NotificationDocument> {
    const doc = new this.notificationModel({
      userId: new Types.ObjectId(input.userId),
      type: input.type,
      title: input.title,
      message: input.message,
      metadata: input.metadata,
      isRead: false,
    });
    const saved = await doc.save();

    const emailApiKey = this.configService.get<string>('EMAIL_API_KEY');
    if (emailApiKey) {
      // Email transport hook: send only generic, non-sensitive notification subject/body
      this.logger.log(
        `Queued non-sensitive email notification (${input.type}) for user ${input.userId}`,
      );
    }

    return saved;
  }

  async listForUser(userId: string, query: PaginationQueryDto) {
    const filter = { userId: new Types.ObjectId(userId) };
    const skip = (query.page - 1) * query.limit;
    const [items, total, unreadCount] = await Promise.all([
      this.notificationModel
        .find(filter)
        .sort({ createdAt: query.sortOrder === 'asc' ? 1 : -1 })
        .skip(skip)
        .limit(query.limit)
        .exec(),
      this.notificationModel.countDocuments(filter).exec(),
      this.notificationModel.countDocuments({ ...filter, isRead: false }).exec(),
    ]);

    return {
      items,
      unreadCount,
      meta: { page: query.page, limit: query.limit, total },
    };
  }

  async markAsRead(
    notificationId: string,
    userId: string,
  ): Promise<NotificationDocument> {
    const notification = await this.notificationModel
      .findById(notificationId)
      .exec();
    if (!notification) {
      throw new NotFoundException('Notification not found');
    }
    if (notification.userId.toString() !== userId) {
      throw new ForbiddenException('You do not have access to this notification');
    }
    notification.isRead = true;
    notification.readAt = new Date();
    return notification.save();
  }

  async markAllAsRead(userId: string): Promise<{ updated: number }> {
    const res = await this.notificationModel
      .updateMany(
        { userId: new Types.ObjectId(userId), isRead: false },
        { $set: { isRead: true, readAt: new Date() } },
      )
      .exec();
    return { updated: res.modifiedCount ?? 0 };
  }
}
