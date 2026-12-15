import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Worker } from 'bullmq';
import { ReportExtractionService } from './report-extraction.service';
import {
  REPORT_PROCESSING_QUEUE,
  ReportProcessingJobData,
} from './report-processing.queue';

@Injectable()
export class ReportProcessingWorker implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ReportProcessingWorker.name);
  private worker: Worker<ReportProcessingJobData> | null = null;

  constructor(
    private readonly configService: ConfigService,
    private readonly extractionService: ReportExtractionService,
  ) {}

  onModuleInit() {
    const nodeEnv = this.configService.get<string>('nodeEnv');
    const host = this.configService.get<string>('redis.host');
    const port = this.configService.get<number>('redis.port') || 6379;
    const password = this.configService.get<string>('redis.password');

    if (nodeEnv === 'test' || !host) {
      return;
    }

    try {
      this.worker = new Worker<ReportProcessingJobData>(
        REPORT_PROCESSING_QUEUE,
        async (job) => {
          this.logger.log(`Processing report job ${job.id} (${job.data.reportId})`);
          await this.extractionService.extractAndValidate(job.data.reportId);
        },
        {
          connection: {
            host,
            port,
            password,
            maxRetriesPerRequest: null,
            lazyConnect: true,
          },
        },
      );
      this.worker.on('error', (err) => {
        this.logger.warn(`BullMQ worker notice: ${err.message}`);
      });
    } catch (err) {
      this.logger.warn(
        `Could not start BullMQ worker: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  async onModuleDestroy() {
    if (this.worker) {
      await this.worker.close().catch(() => undefined);
    }
  }
}
