import { Controller, Get, Post, Param, Query, Res, HttpCode, Logger } from "@nestjs/common";
import { Response } from "express";
import { DataSource } from "typeorm";
import axios from "axios";
import { Public } from "../auth/jwt-auth.decorator";
import * as fs from "fs";
import * as path from "path";

const OH_API = "http://localhost:9001/api/pillar";

@Controller("papers")
export class PapersController {
  private readonly logger = new Logger(PapersController.name);

  constructor(private readonly dataSource: DataSource) {}

  @Get()
  @Public()
  async getPage(@Res() res: Response) {
    const htmlPath = path.join(process.cwd(), "public", "papers.html");
    if (fs.existsSync(htmlPath)) {
      const html = fs.readFileSync(htmlPath, "utf-8");
      return res.type("text/html").send(html);
    }
    return res.status(404).json({ error: "Page not found" });
  }

  @Get("list")
  @Public()
  async list(
    @Query("grade") grade?: string,
    @Query("subject") subject?: string,
    @Query("year") year?: string,
    @Query("province") province?: string,
    @Query("examType") examType?: string,
    @Query("search") search?: string,
    @Query("limit") limit?: string,
    @Query("offset") offset?: string,
  ) {
    const conditions: string[] = ["\"isActive\" = true"];
    const params: any[] = [];
    let idx = 1;

    if (grade) { conditions.push(`grade = $${idx++}`); params.push(parseInt(grade)); }
    if (subject) { conditions.push(`"subjectCode" ILIKE $${idx++}`); params.push(`%${subject}%`); }
    if (year) { conditions.push(`year = $${idx++}`); params.push(parseInt(year)); }
    if (province) { conditions.push(`province ILIKE $${idx++}`); params.push(`%${province}%`); }
    if (examType) { conditions.push(`"examType" ILIKE $${idx++}`); params.push(`%${examType}%`); }
    if (search) { conditions.push(`(title ILIKE $${idx} OR "subjectCode" ILIKE $${idx})`); params.push(`%${search}%`); idx++; }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const take = parseInt(limit || "50");
    const skip = parseInt(offset || "0");

    const countResult = await this.dataSource.query(
      `SELECT COUNT(*)::int as total FROM papers ${where}`, params
    );
    const total = countResult[0]?.total || 0;

    const items = await this.dataSource.query(
      `SELECT id, title, "subjectCode", grade, year, "examType", "paperNumber",
              "fileUrl", source, province, language, "downloadCount", "createdAt"
       FROM papers ${where}
       ORDER BY year DESC, "subjectCode" ASC
       LIMIT $${idx++} OFFSET $${idx++}`,
      [...params, take, skip]
    );

    return { items, total };
  }

  @Get("stats")
  @Public()
  async stats() {
    const total = (await this.dataSource.query(`SELECT COUNT(*)::int as c FROM papers`))[0].c;
    const byGrade = await this.dataSource.query(
      `SELECT grade, COUNT(*)::int as count FROM papers WHERE "isActive" = true GROUP BY grade ORDER BY grade`
    );
    const bySubject = await this.dataSource.query(
      `SELECT "subjectCode" as subject, COUNT(*)::int as count FROM papers WHERE "isActive" = true GROUP BY "subjectCode" ORDER BY count DESC LIMIT 20`
    );
    const byYear = await this.dataSource.query(
      `SELECT year, COUNT(*)::int as count FROM papers WHERE "isActive" = true GROUP BY year ORDER BY year DESC`
    );

    return { total, byGrade, bySubject, byYear };
  }

  @Get("stats/summary")
  @Public()
  async statsSummary() {
    const totalPapers = (await this.dataSource.query(`SELECT COUNT(*)::int as c FROM papers`))[0].c;
    const totalDownloads = (await this.dataSource.query(`SELECT COALESCE(SUM("downloadCount"),0)::int as c FROM papers`))[0].c;
    const activePapers = (await this.dataSource.query(`SELECT COUNT(*)::int as c FROM papers WHERE "isActive" = true`))[0].c;
    const archivedPapers = (await this.dataSource.query(`SELECT COUNT(*)::int as c FROM papers WHERE "isArchived" = true`))[0].c;
    const byYear = await this.dataSource.query(
      `SELECT year, COUNT(*)::int as count FROM papers GROUP BY year ORDER BY year DESC`
    );
    const byYearMap: Record<number, number> = {};
    for (const r of byYear) byYearMap[r.year] = r.count;

    return { totalPapers, byYear: byYearMap, totalDownloads, activePapers, archivedPapers };
  }

  @Get("stats/years")
  @Public()
  async statsYears() {
    const years = await this.dataSource.query(
      `SELECT DISTINCT year FROM papers WHERE "isActive" = true ORDER BY year DESC`
    );
    return years.map((r: any) => r.year);
  }

  @Get("harvested")
  @Public()
  async listHarvested(
    @Query("limit") limit?: string,
    @Query("offset") offset?: string,
  ) {
    const take = parseInt(limit || "50");
    const skip = parseInt(offset || "0");
    const items = await this.dataSource.query(
      `SELECT id, title, "subjectCode", grade, year, "examType", "paperNumber",
              source, province, language, "downloadCount", "createdAt"
       FROM papers WHERE "isActive" = true
       ORDER BY year DESC, "subjectCode" ASC
       LIMIT $1 OFFSET $2`,
      [take, skip]
    );
    const total = (await this.dataSource.query(`SELECT COUNT(*)::int as c FROM papers WHERE "isActive" = true`))[0].c;
    return { items, total };
  }

  @Get(":id")
  @Public()
  async findOne(@Param("id") id: string) {
    const rows = await this.dataSource.query(
      `SELECT * FROM papers WHERE id = $1 LIMIT 1`, [id]
    );
    return rows[0] || null;
  }
}
