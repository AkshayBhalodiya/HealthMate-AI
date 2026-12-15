import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';

export const REPORT_PROCESSING_QUEUE = 'report-processing';

export interface ReportProcessingJobData {
  reportId: string;
  patientId: string;
}

@Injectable()
export class ReportProcessingQueueService implements OnModuleDestroy {
  private readonly logger = new Logger(ReportProcessingQueueService.name);
  private readonly queue: Queue<ReportProcessingJobData> | null = null;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get<string>('redis.host');
    const port = this.configService.get<number>('redis.port') || 6379;
    const password = this.configService.get<string>('redis.password');

    if (host) {
      try {
        this.queue = new Queue<ReportProcessingJobData>(REPORT_PROCESSING_QUEUE, {
          connection: {
            host,
            port,
            password,
            maxRetriesPerRequest: 1,
            enableOfflineQueue: false,
            lazyConnect: true,
          },
          defaultJobOptions: {
            attempts: 3,
            backoff: { type: 'exponential', delay: 2000 },
            removeOnComplete: 100,
            removeOnFail: 200,
          },
        });
        this.queue.on('error', (err) => {
          this.logger.warn(`BullMQ queue error: ${err.message}`);
        });
      } catch (err) {
        this.logger.warn(
          `Failed to initialize BullMQ queue: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
    }
  }

  async enqueueReportProcessing(
    data: ReportProcessingJobData,
  ): Promise<{ queued: boolean; jobId?: string }> {
    if (!this.queue) {
      return { queued: false };
    }
    try {
      const job = await this.queue.add('process-report', data);
      return { queued: true, jobId: job.id };
    } catch (err) {
      this.logger.warn(
        `Could not enqueue report ${data.reportId} (Redis unavailable): ${err instanceof Error ? err.message : String(err)}`,
      );
      return { queued: false };
    }
  }

  async onModuleDestroy() {
    if (this.queue) {
      await this.queue.close().catch(() => undefined);
    }
  }
}
