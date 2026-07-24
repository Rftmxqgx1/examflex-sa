import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Like } from "typeorm";
import { Paper } from "../papers/entities/paper.entity";

@Injectable()
export class ExamPapersService {
  constructor(
    @InjectRepository(Paper)
    private readonly paperRepo: Repository<Paper>,
  ) {}

  async getStats(): Promise<any> {
    const papers = await this.paperRepo.find({ select: ["id", "title", "subjectCode", "language", "year"] });
    const totalPapers = papers.length;
    const examPapers = papers.filter((p) => !this.isMemo(p.title)).length;
    const memorandums = papers.filter((p) => this.isMemo(p.title)).length;
    const subjects = new Set(papers.map((p) => p.subjectCode)).size;
    const years = new Set(papers.map((p) => p.year)).size;
    return { total_papers: totalPapers, subjects, years, exam_papers: examPapers, memorandums };
  }

  async getSubjects(): Promise<any> {
    const papers = await this.paperRepo.find({ select: ["id", "subjectCode", "year", "title"] });
    const map = new Map<string, { total: number; examPapers: number; memorandums: number }>();
    for (const p of papers) {
      if (!map.has(p.subjectCode)) {
        map.set(p.subjectCode, { total: 0, examPapers: 0, memorandums: 0 });
      }
      const entry = map.get(p.subjectCode)!;
      entry.total++;
      if (this.isMemo(p.title)) entry.memorandums++;
      else entry.examPapers++;
    }
    const subjectNames = this.subjectNames();
    const subjects = Array.from(map.entries())
      .map(([code, counts]) => ({
        subject: subjectNames[code] || code,
        code,
        total: counts.total,
        exam_papers: counts.examPapers,
        memorandums: counts.memorandums,
      }))
      .sort((a, b) => a.subject.localeCompare(b.subject));
    return { subjects };
  }

  async getList(subject?: string, search?: string, type?: string, language?: string, year?: string): Promise<any> {
    const where: any = {};
    if (subject) where.subjectCode = subject;
    if (language) where.language = language;
    if (year) where.year = parseInt(year, 10);
    if (search) where.title = Like(`%${search}%`);

    const papers = await this.paperRepo.find({
      where,
      order: { year: "DESC", subjectCode: "ASC", examType: "ASC", paperNumber: "ASC" },
    });

    const names = this.subjectNames();
    let list = papers.map((p) => {
      const isMemo = this.isMemo(p.title);
      return {
        id: p.id,
        title: p.title,
        subject: names[p.subjectCode] || p.subjectCode,
        year: p.year,
        paper_type: isMemo ? "memorandum" : "past",
        language: p.language || "en",
        total_marks: p.totalMarks,
        pdf_url: p.fileUrl,
      };
    });

    if (type === "past") list = list.filter((p) => p.paper_type === "past");
    if (type === "memorandum") list = list.filter((p) => p.paper_type === "memorandum");

    return { papers: list };
  }

  private isMemo(title: string): boolean {
    return /memo/i.test(title);
  }

  private subjectNames(): Record<string, string> {
    return {
      ACC: "Accounting", AFR: "Afrikaans", AGR: "Agricultural Sciences",
      BUS: "Business Studies", CAT: "Computer Applications Technology",
      CST: "Consumer Studies", CVT: "Civil Technology", DAN: "Dance Studies",
      DES: "Design", DRA: "Drama", ECO: "Economics", EGD: "Engineering Graphics & Design",
      ELT: "Electrical Technology", ENG: "English", GEO: "Geography",
      HIS: "History", IT: "Information Technology", LO: "Life Orientation",
      LS: "Life Sciences", MATH: "Mathematics", MCT: "Mechanical Technology",
      ML: "Mathematical Literacy", MUS: "Music", NDE: "isiNdebele",
      PHY: "Physical Sciences", SEP: "Sepedi", SOT: "Sesotho",
      SWA: "Siswati", TM: "Technical Mathematics", TOU: "Tourism",
      TS: "Technical Sciences", TSO: "Xitsonga", TSW: "Setswana",
      VA: "Visual Arts", VEN: "Tshivenda", WELD: "Welding & Metalwork",
      WOOD: "Woodworking", XHO: "isiXhosa", ZUL: "isiZulu",
    };
  }
}
