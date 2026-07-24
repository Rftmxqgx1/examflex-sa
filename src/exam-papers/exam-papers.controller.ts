import { Controller, Get, Query, Res, HttpException, HttpStatus } from "@nestjs/common";
import { Response } from "express";
import { Public } from "../auth/jwt-auth.decorator";
import { ExamPapersService } from "./exam-papers.service";
import * as fs from "fs";
import * as path from "path";

@Controller("exam-papers")
export class ExamPapersController {
  constructor(private readonly service: ExamPapersService) {}

  @Get("stats")
  @Public()
  async getStats() {
    return this.service.getStats();
  }

  @Get("subjects")
  @Public()
  async getSubjects() {
    return this.service.getSubjects();
  }

  @Get("list")
  @Public()
  async getList(
    @Query("subject") subject?: string,
    @Query("search") search?: string,
    @Query("type") type?: string,
    @Query("language") language?: string,
    @Query("year") year?: string,
  ) {
    return this.service.getList(subject, search, type, language, year);
  }

  @Get()
  @Public()
  async getPage(@Res() res: Response) {
    const htmlPath = path.join(__dirname, "..", "..", "public", "exam-papers.html");
    const altPath = path.join(process.cwd(), "public", "exam-papers.html");
    let htmlFile = "";
    if (fs.existsSync(htmlPath)) {
      htmlFile = htmlPath;
    } else if (fs.existsSync(altPath)) {
      htmlFile = altPath;
    } else {
      throw new HttpException("Page not found", HttpStatus.NOT_FOUND);
    }
    const html = fs.readFileSync(htmlFile, "utf-8");
    res.type("text/html").send(html);
  }
}
