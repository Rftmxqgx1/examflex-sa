import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Feedback, FeedbackType } from "./entities/feedback.entity";
import { CreateFeedbackDto } from "./dto/create-feedback.dto";

@Injectable()
export class FeedbackService {
  private readonly logger = new Logger(FeedbackService.name);

  constructor(
    @InjectRepository(Feedback)
    private readonly feedbackRepo: Repository<Feedback>,
  ) {}

  async create(userId: string, dto: CreateFeedbackDto): Promise<Feedback> {
    const feedback = this.feedbackRepo.create({ ...dto, userId });
    return this.feedbackRepo.save(feedback);
  }

  async findAll(type?: FeedbackType, resolved?: boolean): Promise<Feedback[]> {
    const where: any = {};
    if (type) where.type = type;
    if (resolved !== undefined) where.isResolved = resolved;
    return this.feedbackRepo.find({ where, order: { createdAt: "DESC" } });
  }

  async getByUser(userId: string): Promise<Feedback[]> {
    return this.feedbackRepo.find({
      where: { userId },
      order: { createdAt: "DESC" },
    });
  }

  async getStats(): Promise<{
    byType: Record<string, number>;
    averageRating: number | null;
    resolved: number;
    open: number;
  }> {
    const all = await this.feedbackRepo.find();
    const byType: Record<string, number> = {};
    let totalRating = 0;
    let ratingCount = 0;
    let resolved = 0;
    let open = 0;

    for (const f of all) {
      byType[f.type] = (byType[f.type] || 0) + 1;
      if (f.rating !== null) {
        totalRating += f.rating;
        ratingCount++;
      }
      if (f.isResolved) resolved++;
      else open++;
    }

    return {
      byType,
      averageRating: ratingCount > 0 ? Math.round((totalRating / ratingCount) * 100) / 100 : null,
      resolved,
      open,
    };
  }

  async resolve(id: string, adminNotes?: string): Promise<Feedback> {
    const feedback = await this.feedbackRepo.findOne({ where: { id } });
    if (!feedback) throw new NotFoundException("Feedback not found");
    feedback.isResolved = true;
    if (adminNotes !== undefined) feedback.adminNotes = adminNotes;
    return this.feedbackRepo.save(feedback);
  }

  async delete(id: string): Promise<void> {
    const result = await this.feedbackRepo.delete(id);
    if (result.affected === 0) throw new NotFoundException("Feedback not found");
  }
}
