import { Injectable, Logger } from "@nestjs/common";
import { request } from "undici";
import * as cheerio from "cheerio";

export interface DiscoveredPaper {
  title: string;
  subjectCode: string;
  grade: number;
  year: number;
  examType: string;
  paperNumber: number;
  province: string;
  fileUrl: string;
  source: string;
}

interface ProvinceConfig {
  code: string;
  name: string;
  baseUrl: string;
  paperPaths: string[];
}

const PROVINCES: ProvinceConfig[] = [
  { code: "dbe", name: "DBE National", baseUrl: "https://www.education.gov.za", paperPaths: ["/Portals/0/CD"] },
  { code: "ieb", name: "IEB National", baseUrl: "https://www.education.gov.za", paperPaths: ["/Portals/0/CD"] },
  { code: "wced", name: "Western Cape", baseUrl: "https://wcedonline.westerncape.gov.za", paperPaths: ["/exam-papers"] },
  { code: "gde", name: "Gauteng", baseUrl: "https://www.gdeadmissions.gov.za", paperPaths: ["/past-papers"] },
  { code: "kzndoe", name: "KwaZulu-Natal", baseUrl: "https://www.kzneducation.gov.za", paperPaths: ["/past-exam-papers"] },
  { code: "ecdoe", name: "Eastern Cape", baseUrl: "https://www.ecdoe.gov.za", paperPaths: ["/past-papers"] },
];

// Specific subjects FIRST (ordered by specificity) so they match before generic language names.
// Language patterns (English, Afrikaans, African languages) are at the END to avoid
// misclassifying titles like "Automotive Paper 1 (Afrikaans)" as "Afrikaans".
const SUBJECT_ALIASES: [RegExp, string][] = [
  // --- Mathematics ---
  [/mathematics(?:\s+lit(?:eracy)?)?/i, "MATH"],
  [/math\b(?!.*lit)/i, "MATH"],
  [/mathematical\s+literacy/i, "ML"],
  [/maths?\s+lit/i, "ML"],

  // --- Sciences ---
  [/physical\s+sciences?/i, "PHY"],
  [/life\s+sciences?/i, "LS"],
  [/agricultur(?:al\s+)?sciences?/i, "AGR"],
  [/marine\s+sciences?/i, "MAR"],

  // --- Humanities ---
  [/business\s+studies/i, "BUS"],
  [/accounting/i, "ACC"],
  [/economics/i, "ECO"],
  [/geography/i, "GEO"],
  [/history/i, "HIS"],
  [/religion\s+studies/i, "REL"],
  [/life\s+orientation/i, "LO"],

  // --- Technology / Engineering specialisations (DBE uses specialisation names) ---
  [/automotive/i, "AUTO"],
  [/fitting\s+(?:and|&)\s+machining/i, "FTM"],
  [/welding\s+(?:and|&)\s+metalwork/i, "WELD"],
  [/woodworking/i, "WOOD"],
  [/construction(?:\s+technology)?/i, "CONS"],
  [/civil\s+services/i, "CSS"],
  [/digital\s+electronics/i, "DEL"],
  [/electronics/i, "ELN"],
  [/power\s+systems/i, "PWS"],

  // --- Technology (broad) ---
  [/civil\s+technology/i, "CVT"],
  [/electrical\s+technology/i, "ELT"],
  [/mechanical\s+technology/i, "MCT"],
  [/engineering\s+graphics\s+(?:and|&)\s+design/i, "EGD"],
  [/computer\s+applications?\s+technology/i, "CAT"],
  [/information\s+technology/i, "IT"],
  [/technical\s+mathematics/i, "TM"],
  [/technical\s+sciences?/i, "TS"],

  // --- Creative Arts ---
  [/dance\s+studies/i, "DAN"],
  [/design/i, "DES"],
  [/drama/i, "DRA"],
  [/music/i, "MUS"],
  [/visual\s+arts?/i, "VA"],

  // --- Other ---
  [/tourism/i, "TOU"],
  [/consumer\s+studies/i, "CST"],
  [/sasl|south\s+african\s+sign\s+language/i, "SASL"],

  // --- African languages (move before generic English/Afrikaans) ---
  [/isizulu|isiZulu/i, "ZUL"],
  [/zulu(?!\s*\()/i, "ZUL"],
  [/isixhosa|isiXhosa/i, "XHO"],
  [/xhosa(?!\s*\()/i, "XHO"],
  [/sepedi/i, "SEP"],
  [/sesotho/i, "SOT"],
  [/setswana/i, "TSW"],
  [/tshivenda/i, "VEN"],
  [/xitsonga/i, "TSO"],
  [/isindebele/i, "NDE"],
  [/siswati/i, "SWA"],

  // --- English / Afrikaans LAST (catch-all — only match when no specific subject above matched) ---
  [/english(?!\s*\()/i, "ENG"],
  [/afrikaans(?!\s*\()/i, "AFR"],
];

const EXAM_TYPE_PATTERNS: [RegExp, string][] = [
  [/march|maart|term\s*1|q1/i, "march"],
  [/june|junie|mid.?year|term\s*2|q2/i, "june"],
  [/september|sept|prelim|trial|mock|pre.?exam|term\s*3|q3/i, "mock"],
  [/november|nov|final|year.?end|term\s*4|q4/i, "november"],
  [/supplementary|supplement|supp|feb(?:ruary)?\/?march|feb\/?mar/i, "supplementary"],
];

const PAPER_PATTERNS: [RegExp, number][] = [
  [/paper\s*[_\s-]*1\b|(?<![a-z])p1\b(?!\d)/i, 1],
  [/paper\s*[_\s-]*2\b|(?<![a-z])p2\b(?!\d)/i, 2],
  [/paper\s*[_\s-]*3\b|(?<![a-z])p3\b(?!\d)/i, 3],
];

const GRADE_PATTERNS: [RegExp, number][] = [
  [/grade\s*[_\s-]*12|gr\s*\.?\s*12|g12/i, 12],
  [/grade\s*[_\s-]*11|gr\s*\.?\s*11|g11/i, 11],
  [/grade\s*[_\s-]*10|gr\s*\.?\s*10|g10/i, 10],
  [/grade\s*[_\s-]*9|gr\s*\.?\s*9|g9(?!\d)/i, 9],
  [/grade\s*[_\s-]*8|gr\s*\.?\s*8|g8(?!\d)/i, 8],
  [/grade\s*[_\s-]*7|gr\s*\.?\s*7|g7(?!\d)/i, 7],
  [/grade\s*[_\s-]*6|gr\s*\.?\s*6|g6(?!\d)/i, 6],
  [/grade\s*[_\s-]*5|gr\s*\.?\s*5|g5(?!\d)/i, 5],
  [/grade\s*[_\s-]*4|gr\s*\.?\s*4|g4(?!\d)/i, 4],
  [/grade\s*[_\s-]*3|gr\s*\.?\s*3|g3(?!\d)/i, 3],
  [/grade\s*[_\s-]*2|gr\s*\.?\s*2|g2(?!\d)/i, 2],
  [/grade\s*[_\s-]*1|gr\s*\.?\s*1|g1(?!\d)/i, 1],
];

@Injectable()
export class ProvinceScraperService {
  private readonly logger = new Logger(ProvinceScraperService.name);
  private readonly fetchTimeout = 30_000;

  async fetchPage(url: string): Promise<string> {
    const { body, statusCode } = await request(url, {
      method: "GET",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 ExamFlexScraper/1.0",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-ZA,en;q=0.9,af;q=0.8",
      },
      headersTimeout: this.fetchTimeout,
      bodyTimeout: this.fetchTimeout,
    });

    if (statusCode >= 400) {
      throw new Error(`HTTP ${statusCode} fetching ${url}`);
    }

    return body.text();
  }

  parsePaperLinks(html: string, provinceCode: string, year: number): DiscoveredPaper[] {
    const discovered: DiscoveredPaper[] = [];
    const $ = cheerio.load(html);

    const links: { text: string; href: string }[] = [];

    $("a[href]").each((_, el) => {
      const href = $(el).attr("href");
      const text = $(el).text().trim();
      if (href && text) {
        links.push({ text, href });
      }
    });

    const yearStr = String(year);

    for (const link of links) {
      const href = link.href;
      const text = link.text;

      if (!href.toLowerCase().endsWith(".pdf")) continue;

      const combined = `${text} ${href}`;

      let grade = 12;
      for (const [pattern, g] of GRADE_PATTERNS) {
        if (pattern.test(combined)) {
          grade = g;
          break;
        }
      }

      let subjectCode = "GEN";
      for (const [pattern, code] of SUBJECT_ALIASES) {
        if (pattern.test(combined)) {
          subjectCode = code;
          break;
        }
      }

      let examType = "november";
      for (const [pattern, et] of EXAM_TYPE_PATTERNS) {
        if (pattern.test(combined)) {
          examType = et;
          break;
        }
      }

      let paperNumber = 1;
      for (const [pattern, pn] of PAPER_PATTERNS) {
        if (pattern.test(combined)) {
          paperNumber = pn;
          break;
        }
      }

      const fullUrl = href.startsWith("http") ? href : `${PROVINCES.find((p) => p.code === provinceCode)?.baseUrl ?? ""}${href.startsWith("/") ? href : `/${href}`}`;

      const title = text || `Grade ${grade} ${subjectCode} Paper ${paperNumber} (${examType})`;

      discovered.push({
        title,
        subjectCode,
        grade,
        year,
        examType,
        paperNumber,
        province: PROVINCES.find((p) => p.code === provinceCode)?.name ?? provinceCode,
        fileUrl: fullUrl,
        source: "province",
      });
    }

    return discovered;
  }

  async scrapeProvince(provinceCode: string, year: number): Promise<DiscoveredPaper[]> {
    const config = PROVINCES.find((p) => p.code === provinceCode);
    if (!config) {
      this.logger.warn(`Unknown province code: ${provinceCode}`);
      return [];
    }

    if (provinceCode === "dbe" || provinceCode === "ieb") {
      if (year <= 2024) {
        const oldPapers = await this.scrapeDBEOldFormat(config, year);
        if (oldPapers.length > 0) return oldPapers;
      }
      return this.scrapeDBENewFormat(config, year);
    }

    const allPapers: DiscoveredPaper[] = [];
    for (const paperPath of config.paperPaths) {
      const url = `${config.baseUrl}${paperPath}/${year}`;
      try {
        this.logger.debug(`Fetching ${url}...`);
        const html = await this.fetchPage(url);
        const papers = this.parsePaperLinks(html, provinceCode, year);
        this.logger.debug(`Found ${papers.length} papers from ${url}`);
        allPapers.push(...papers);
      } catch (err) {
        this.logger.warn(`Failed to scrape ${url}: ${err instanceof Error ? err.message : err}`);
      }
    }

    return allPapers;
  }

  private async scrapeDBEOldFormat(config: ProvinceConfig, year: number): Promise<DiscoveredPaper[]> {
    const papers: DiscoveredPaper[] = [];
    for (const paperPath of config.paperPaths) {
      const yearLabel = `${year} November past papers`;
      const url = `${config.baseUrl}${paperPath}/${encodeURIComponent(yearLabel)}`;
      try {
        this.logger.debug(`Fetching DBE old format ${url}...`);
        const html = await this.fetchPage(url);
        papers.push(...this.parsePaperLinks(html, config.code, year));
      } catch (err) {
        this.logger.warn(`DBE old format failed for ${year}: ${err instanceof Error ? err.message : err}`);
      }
    }
    return papers;
  }

  private async scrapeDBENewFormat(config: ProvinceConfig, year: number): Promise<DiscoveredPaper[]> {
    const base = `${config.baseUrl}/Curriculum/NationalSeniorCertificate(NSC)Examinations`;
    const examTypes: { suffix: string; examType: string }[] = [];

    if (year <= 2025) {
      examTypes.push({ suffix: "November", examType: "november" });
    }
    if (year >= 2025) {
      examTypes.push({ suffix: "MayJune", examType: "june" });
    }

    const allPapers: DiscoveredPaper[] = [];

    for (const et of examTypes) {
      const url = `${base}/${year}${et.suffix}ExamPapers.aspx`;
      try {
        this.logger.debug(`Fetching DBE new format ${url}...`);
        const html = await this.fetchPage(url);
        const papers = this.parseDBEPapers(html, config.code, year, et.examType);
        this.logger.debug(`Found ${papers.length} papers from ${url}`);
        allPapers.push(...papers);
      } catch (err) {
        this.logger.warn(`DBE new format failed for ${year}/${et.suffix}: ${err instanceof Error ? err.message : err}`);
      }
    }

    return allPapers;
  }

  private parseDBEPapers(html: string, provinceCode: string, year: number, examType: string): DiscoveredPaper[] {
    const discovered: DiscoveredPaper[] = [];
    const $ = cheerio.load(html);

    $("td.TitleCell a[id^=dnn_ctr]").each((_, el) => {
      const href = $(el).attr("href");
      const text = $(el).text().trim();
      if (!href || !text) return;

      const fullUrl = href.startsWith("http")
        ? href
        : `https://www.education.gov.za${href.startsWith("/") ? href : `/${href}`}`;

      const combined = `${text} ${fullUrl}`;

      let grade = 12;
      for (const [pattern, g] of GRADE_PATTERNS) {
        if (pattern.test(combined)) { grade = g; break; }
      }

      let subjectCode = "GEN";
      for (const [pattern, code] of SUBJECT_ALIASES) {
        if (pattern.test(combined)) { subjectCode = code; break; }
      }

      let paperNumber = 1;
      for (const [pattern, pn] of PAPER_PATTERNS) {
        if (pattern.test(combined)) { paperNumber = pn; break; }
      }

      discovered.push({
        title: text,
        subjectCode,
        grade,
        year,
        examType,
        paperNumber,
        province: PROVINCES.find((p) => p.code === provinceCode)?.name ?? provinceCode,
        fileUrl: fullUrl,
        source: "dbe",
      });
    });

    return discovered;
  }

  async scrapeAll(years: number[]): Promise<DiscoveredPaper[]> {
    const allPapers: DiscoveredPaper[] = [];
    for (const province of PROVINCES) {
      for (const year of years) {
        try {
          const papers = await this.scrapeProvince(province.code, year);
          allPapers.push(...papers);
          await this.delay(2000);
        } catch (err) {
          this.logger.error(`Error scraping ${province.code} for ${year}: ${err instanceof Error ? err.message : err}`);
        }
      }
      await this.delay(3000);
    }
    return allPapers;
  }

  async validatePaper(url: string): Promise<boolean> {
    try {
      const { statusCode } = await request(url, {
        method: "HEAD",
        headers: { "User-Agent": "ExamFlexScraper/1.0" },
        headersTimeout: 15_000,
        bodyTimeout: 15_000,
      });
      return statusCode < 400;
    } catch {
      return false;
    }
  }

  getProvinceNames(): string[] {
    return PROVINCES.map((p) => p.name);
  }

  getProvinceCodes(): string[] {
    return PROVINCES.map((p) => p.code);
  }

  private delay(baseMs: number): Promise<void> {
    const jitter = Math.floor(Math.random() * 3000) + 1000;
    return new Promise((resolve) => setTimeout(resolve, baseMs + jitter));
  }
}
