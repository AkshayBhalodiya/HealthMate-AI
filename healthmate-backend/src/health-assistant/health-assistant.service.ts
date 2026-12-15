import {
  BadGatewayException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { SupportedLanguage, UserRole } from '@healthmate/shared';
import { Model, Types } from 'mongoose';
import {
  AI_PROVIDER_TOKEN,
  AiProvider,
} from '../ai-analysis/providers/ai-provider.interface';
import { AiAnalysis, AiAnalysisDocument } from '../ai-analysis/schemas/ai-analysis.schema';
import { checkMedicalSafety } from '../ai-analysis/validators/ai-analysis.validator';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { LabResult, LabResultDocument } from '../reports/schemas/lab-result.schema';
import { Report, ReportDocument } from '../reports/schemas/report.schema';
import { SendChatMessageDto } from './dto/chat.dto';
import {
  Conversation,
  ConversationDocument,
} from './schemas/conversation.schema';

export const HEALTH_ASSISTANT_PROMPT_VERSION = 'v1.0.0';

const LANGUAGE_INSTRUCTIONS: Record<SupportedLanguage, string> = {
  [SupportedLanguage.EN]: 'Respond in simple, clear English.',
  [SupportedLanguage.HI]: 'Respond in simple, everyday Hindi (Devanagari script).',
  [SupportedLanguage.GU]: 'Respond in simple, everyday Gujarati (Gujarati script).',
};

@Injectable()
export class HealthAssistantService {
  constructor(
    @InjectModel(Conversation.name)
    private readonly conversationModel: Model<ConversationDocument>,
    @InjectModel(Report.name)
    private readonly reportModel: Model<ReportDocument>,
    @InjectModel(LabResult.name)
    private readonly labResultModel: Model<LabResultDocument>,
    @InjectModel(AiAnalysis.name)
    private readonly analysisModel: Model<AiAnalysisDocument>,
    @Inject(AI_PROVIDER_TOKEN)
    private readonly aiProvider: AiProvider,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async sendMessage(
    patientId: string,
    dto: SendChatMessageDto,
    ipAddress?: string,
  ): Promise<ConversationDocument> {
    const language = dto.language || SupportedLanguage.EN;
    let conversation: ConversationDocument | null = null;

    if (dto.conversationId) {
      conversation = await this.conversationModel.findById(dto.conversationId).exec();
      if (!conversation) {
        throw new NotFoundException('Conversation not found');
      }
      if (conversation.patientId.toString() !== patientId) {
        throw new ForbiddenException('You do not have access to this conversation');
      }
    }

    const requestedReportIds =
      dto.authorizedReportIds ??
      conversation?.authorizedReportIds.map((id) => id.toString()) ??
      [];

    const authorizedReports = await this.loadOwnedReports(
      patientId,
      requestedReportIds,
    );

    const contextSummary = await this.buildReportContext(
      patientId,
      authorizedReports,
    );

    const systemPrompt = [
      'You are HealthMate AI Assistant, a helpful, cautious patient health educator.',
      LANGUAGE_INSTRUCTIONS[language],
      'STRICT RULES:',
      '- Never provide a definitive diagnosis.',
      '- Never prescribe medicines or recommend changing medication dosages.',
      '- Never replace a qualified doctor; recommend consulting a doctor for clinical decisions.',
      '- Never fabricate lab values; rely ONLY on the authorized report context below.',
      '- Preserve numerical lab values and units accurately.',
      '- Highlight urgent warning signs when relevant and advise prompt medical care.',
      contextSummary
        ? `\nAUTHORIZED PATIENT REPORT CONTEXT:\n${contextSummary}`
        : '\nNo specific reports were attached to this conversation; answer with general educational guidance only.',
    ].join('\n');

    const priorMessages = (conversation?.messages || [])
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .slice(-10)
      .map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));

    const reply = await this.aiProvider.chat({
      systemPrompt,
      messages: [...priorMessages, { role: 'user', content: dto.message }],
    });

    const safety = checkMedicalSafety(reply);
    if (!safety.safe) {
      throw new BadGatewayException(
        'Assistant response failed medical safety verification. Please rephrase your question.',
      );
    }

    if (!conversation) {
      conversation = new this.conversationModel({
        patientId: new Types.ObjectId(patientId),
        title: dto.message.slice(0, 60),
        language,
        authorizedReportIds: authorizedReports.map((r) => r._id),
        messages: [],
      });
    } else {
      conversation.language = language;
      if (dto.authorizedReportIds) {
        conversation.authorizedReportIds = authorizedReports.map((r) => r._id);
      }
    }

    conversation.messages.push(
      {
        role: 'user',
        content: dto.message,
        createdAt: new Date(),
        safetyFlagged: false,
      },
      {
        role: 'assistant',
        content: reply,
        createdAt: new Date(),
        safetyFlagged: false,
      },
    );

    const saved = await conversation.save();

    await this.auditLogsService.record({
      actorId: patientId,
      actorRole: UserRole.PATIENT,
      action: 'AI_CHAT_MESSAGE',
      resourceType: 'Conversation',
      resourceId: saved._id.toString(),
      ipAddress,
      metadata: {
        language,
        authorizedReportCount: authorizedReports.length,
        promptVersion: HEALTH_ASSISTANT_PROMPT_VERSION,
      },
    });

    return saved;
  }

  async listConversations(patientId: string): Promise<ConversationDocument[]> {
    return this.conversationModel
      .find({ patientId: new Types.ObjectId(patientId), isArchived: false })
      .sort({ updatedAt: -1 })
      .exec();
  }

  async getConversation(
    conversationId: string,
    patientId: string,
  ): Promise<ConversationDocument> {
    const conv = await this.conversationModel.findById(conversationId).exec();
    if (!conv) {
      throw new NotFoundException('Conversation not found');
    }
    if (conv.patientId.toString() !== patientId) {
      throw new ForbiddenException('You do not have access to this conversation');
    }
    return conv;
  }

  async deleteConversation(
    conversationId: string,
    patientId: string,
  ): Promise<{ deleted: true }> {
    const conv = await this.getConversation(conversationId, patientId);
    await this.conversationModel.deleteOne({ _id: conv._id }).exec();
    return { deleted: true };
  }

  private async loadOwnedReports(
    patientId: string,
    reportIds: string[],
  ): Promise<ReportDocument[]> {
    if (reportIds.length === 0) return [];
    const validIds = reportIds
      .filter((id) => Types.ObjectId.isValid(id))
      .map((id) => new Types.ObjectId(id));
    if (validIds.length === 0) return [];

    const reports = await this.reportModel
      .find({
        _id: { $in: validIds },
        deletedAt: { $exists: false },
      })
      .exec();

    for (const r of reports) {
      if (r.patientId.toString() !== patientId) {
        throw new ForbiddenException(
          'Cannot access reports belonging to another patient',
        );
      }
    }

    return reports;
  }

  private async buildReportContext(
    patientId: string,
    reports: ReportDocument[],
  ): Promise<string> {
    if (reports.length === 0) return '';
    const parts: string[] = [];

    for (const report of reports) {
      const [labs, latestAnalysis] = await Promise.all([
        this.labResultModel
          .find({
            reportId: report._id,
            patientId: new Types.ObjectId(patientId),
          })
          .limit(30)
          .exec(),
        this.analysisModel
          .findOne({
            reportId: report._id,
            patientId: new Types.ObjectId(patientId),
          })
          .sort({ version: -1 })
          .exec(),
      ]);

      const labLines = labs.map(
        (l) =>
          `- ${l.parameterName}: ${l.observedValue} ${l.unit} (Ref: ${l.referenceRange || 'N/A'}, Status: ${l.status})`,
      );

      parts.push(
        [
          `Report: ${report.originalFileName} (${report.reportType})`,
          latestAnalysis ? `Summary: ${latestAnalysis.reportSummary}` : '',
          labLines.length > 0 ? `Lab Values:\n${labLines.join('\n')}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
      );
    }

    return parts.join('\n---\n');
  }
}
