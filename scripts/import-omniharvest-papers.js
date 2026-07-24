const https = require('http');
const { Client } = require('pg');

const OH_API = 'http://localhost:9001/api/pillar/exam-papers/list?limit=500';
const DB_CONFIG = {
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: 'postgres',
  database: 'examflex_sa',
};

const SUBJECT_MAP = {
  'Accounting': 'ACC',
  'Afrikaans FAL': 'AFR-FAL',
  'Afrikaans HL': 'AFR-HL',
  'Agricultural Management Practices': 'AGMP',
  'Agricultural Sciences': 'AGR',
  'Agricultural Technology': 'AGT',
  'Business Studies': 'BUS',
  'Civil Technology': 'CIV',
  'Computer Applications Technology': 'CAT',
  'Consumer Studies': 'CONS',
  'Dramatic Arts': 'DRAM',
  'Economics': 'ECO',
  'Electrical Technology': 'ELET',
  'Engineering Graphics and Design': 'EGD',
  'English FAL': 'ENG-FAL',
  'English HL': 'ENG-HL',
  'Geography': 'GEO',
  'History': 'HIS',
  'Hospitality Studies': 'HOSP',
  'Information Technology': 'IT',
  'IsiNdebele FAL': 'IND-FAL',
  'IsiNdebele HL': 'IND-HL',
  'IsiXhosa FAL': 'IXH-FAL',
  'IsiXhosa HL': 'IXH-HL',
  'IsiZulu FAL': 'IZU-FAL',
  'IsiZulu HL': 'IZU-HL',
  'Life Sciences': 'LIFE',
  'Mathematical Literacy': 'MATH-LIT',
  'Mathematics': 'MATH',
  'Music': 'MUS',
  'Physical Sciences': 'PHY',
  'Religion Studies': 'REL',
  'Sepedi FAL': 'SEP-FAL',
  'Sepedi HL': 'SEP-HL',
  'Sesotho FAL': 'SES-FAL',
  'Sesotho HL': 'SES-HL',
  'Setswana FAL': 'SET-FAL',
  'Setswana HL': 'SET-HL',
  'Siswati FAL': 'SWA-FAL',
  'Siswati HL': 'SWA-HL',
  'Technical Mathematics': 'TECH-MATH',
  'Technical Sciences': 'TECH-SCI',
  'Tourism': 'TOUR',
  'Visual Arts': 'VIS',
  'Woodworking': 'WOOD',
  'Welding and Metalwork': 'WELD',
  'Mechanical Technology': 'MECH',
  'Electrical Infrastructure Construction': 'EIC',
};

function getSubjectCode(subject) {
  if (SUBJECT_MAP[subject]) return SUBJECT_MAP[subject];
  const clean = subject.replace(/\s+/g, '-').toUpperCase().substring(0, 20);
  return clean;
}

function getExamType(title, paperType) {
  const t = (title || '').toLowerCase();
  if (t.includes('march') || t.includes('feb')) return 'march';
  if (t.includes('june') || t.includes('may')) return 'june';
  if (t.includes('november') || t.includes('nov')) return 'november';
  if (t.includes('mock')) return 'mock';
  if (t.includes('supplementary')) return 'supplementary';
  if (paperType === 'memorandum') return 'november';
  return 'november';
}

function getPaperNumber(title) {
  const match = (title || '').match(/(?:paper|p|memo)\s*(\d+)/i);
  return match ? parseInt(match[1], 10) : 1;
}

async function fetchPapers() {
  return new Promise((resolve, reject) => {
    https.get(OH_API, { timeout: 15000 }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve(parsed.papers || parsed || []);
        } catch (e) {
          reject(new Error(`Parse error: ${e.message}`));
        }
      });
    }).on('error', reject);
  });
}

async function main() {
  console.log('Fetching papers from OmniHarvest...');
  const papers = await fetchPapers();
  console.log(`Got ${papers.length} papers`);

  const client = new Client(DB_CONFIG);
  await client.connect();
  console.log('Connected to PostgreSQL');

  let imported = 0, skipped = 0, failed = 0;

  for (const p of papers) {
    try {
      const title = p.title || 'Untitled';
      const subject = p.subject || 'Unknown';
      const subjectCode = getSubjectCode(subject);
      const year = p.year || 2024;
      const examType = getExamType(title, p.paper_type);
      const paperNumber = getPaperNumber(title);
      const language = p.language === 'af' ? 'af' : 'en';
      const sourceUrl = (p.pdf_url || p.linkclick_url || '').replace(/#$/, '');

      if (!sourceUrl) { skipped++; continue; }

      const result = await client.query(
        `INSERT INTO papers (id, title, "subjectCode", grade, year, "examType", "paperNumber", "fileUrl", source, province, language, "downloadCount", "isActive", "isArchived", "createdAt", "updatedAt")
         VALUES (gen_random_uuid(), $1, $2, 12, $3, $4, $5, $6, 'dbe', NULL, $7, 0, true, false, NOW(), NOW())
         ON CONFLICT DO NOTHING`,
        [title, subjectCode, year, examType, paperNumber, sourceUrl, language]
      );
      if (result.rowCount > 0) imported++;
      else skipped++;
    } catch (e) {
      failed++;
      if (failed <= 5) console.error(`Failed paper ${p.id}: ${e.message}`);
    }
  }

  const countResult = await client.query('SELECT COUNT(*) as total FROM papers');
  console.log(`\nDone! imported=${imported} skipped=${skipped} failed=${failed}`);
  console.log(`Total papers in DB: ${countResult.rows[0].total}`);

  await client.end();
}

main().catch(e => { console.error(e); process.exit(1); });
