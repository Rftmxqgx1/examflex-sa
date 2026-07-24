import { Injectable } from "@nestjs/common";
import axios from "axios";

const OH_BASE = process.env.OMNIHARVEST_API_URL || "http://localhost:9001/api/pillar";

@Injectable()
export class ExamPapersService {
  async getStats(): Promise<any> {
    const { data } = await axios.get(`${OH_BASE}/exam-papers/stats`);
    return data;
  }

  async getSubjects(): Promise<any[]> {
    const { data } = await axios.get(`${OH_BASE}/exam-papers/subjects`);
    return data;
  }

  async getList(subject?: string, search?: string, type?: string, language?: string): Promise<any[]> {
    const params: any = {};
    if (subject) params.subject = subject;
    if (search) params.search = search;
    if (type) params.type = type;
    if (language) params.language = language;
    const { data } = await axios.get(`${OH_BASE}/exam-papers/list`, { params });
    return data;
  }
}
