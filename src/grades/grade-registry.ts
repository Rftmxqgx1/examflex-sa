/**
 * ExamFlex SA — Complete Grade 1–12 Subject Registry
 * Covers Foundation, Intermediate, Senior, FET phases
 */

export type CurriculumPhase = "foundation" | "intermediate" | "senior" | "fet";
export type ExamType =
  | "march" | "june" | "mock" | "november" | "supplementary" | "internal";
export type SubjectCategory =
  | "languages" | "mathematics" | "sciences" | "social_sciences"
  | "life_orientation" | "commerce" | "humanities" | "arts_technology"
  | "technical_vocational" | "agriculture" | "ems" | "general";

export interface GradeSubject {
  code: string;
  name: string;
  shortName: string;
  grades: number[];
  phase: CurriculumPhase;
  category: SubjectCategory;
  availableExamTypes: ExamType[];
  hasProvinceVariants: boolean;
  isCompulsory: boolean;
  paperCount: number;
  hasAfrikaans: boolean;
  isActive: boolean;
  testpapersSlug: string;
}

const FOUNDATION_SUBJECTS: GradeSubject[] = [
  { code: "F_HOME_LANG", name: "Home Language (Foundation)", shortName: "Home Lang", grades: [1,2,3], phase: "foundation", category: "languages", availableExamTypes: ["june","november","internal"], hasProvinceVariants: true, isCompulsory: true, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-3-subjects" },
  { code: "F_FAL", name: "First Additional Language (Foundation)", shortName: "FAL", grades: [1,2,3], phase: "foundation", category: "languages", availableExamTypes: ["june","november","internal"], hasProvinceVariants: true, isCompulsory: true, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-3-subjects" },
  { code: "F_MATH", name: "Mathematics (Foundation)", shortName: "Maths", grades: [1,2,3], phase: "foundation", category: "mathematics", availableExamTypes: ["june","november","internal"], hasProvinceVariants: true, isCompulsory: true, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-3-subjects" },
  { code: "F_LO", name: "Life Skills (Foundation)", shortName: "Life Skills", grades: [1,2,3], phase: "foundation", category: "life_orientation", availableExamTypes: ["internal"], hasProvinceVariants: false, isCompulsory: true, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-3-subjects" },
];

const INTERMEDIATE_SUBJECTS: GradeSubject[] = [
  { code: "I_HOME_LANG", name: "Home Language (Intermediate)", shortName: "Home Lang", grades: [4,5,6], phase: "intermediate", category: "languages", availableExamTypes: ["march","june","november","internal"], hasProvinceVariants: true, isCompulsory: true, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-6-subjects" },
  { code: "I_FAL", name: "First Additional Language (Intermediate)", shortName: "FAL", grades: [4,5,6], phase: "intermediate", category: "languages", availableExamTypes: ["march","june","november","internal"], hasProvinceVariants: true, isCompulsory: true, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-6-subjects" },
  { code: "I_MATH", name: "Mathematics (Intermediate)", shortName: "Maths", grades: [4,5,6], phase: "intermediate", category: "mathematics", availableExamTypes: ["march","june","november","internal"], hasProvinceVariants: true, isCompulsory: true, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-6-subjects" },
  { code: "I_NS_TECH", name: "Natural Sciences & Technology (Intermediate)", shortName: "NS&T", grades: [4,5,6], phase: "intermediate", category: "sciences", availableExamTypes: ["march","june","november","internal"], hasProvinceVariants: true, isCompulsory: true, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-6-subjects" },
  { code: "I_SOC_SCI", name: "Social Sciences (Intermediate)", shortName: "Social Sci", grades: [4,5,6], phase: "intermediate", category: "social_sciences", availableExamTypes: ["march","june","november","internal"], hasProvinceVariants: true, isCompulsory: true, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-6-subjects" },
  { code: "I_LO", name: "Life Skills (Intermediate)", shortName: "Life Skills", grades: [4,5,6], phase: "intermediate", category: "life_orientation", availableExamTypes: ["internal"], hasProvinceVariants: false, isCompulsory: true, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-6-subjects" },
];

const SENIOR_PHASE_SUBJECTS: GradeSubject[] = [
  { code: "S_EN_HL", name: "English Home Language", shortName: "English HL", grades: [7,8,9], phase: "senior", category: "languages", availableExamTypes: ["march","june","november","internal"], hasProvinceVariants: true, isCompulsory: true, paperCount: 2, hasAfrikaans: false, isActive: true, testpapersSlug: "gr-8-english-hl" },
  { code: "S_EN_FAL", name: "English First Additional Language", shortName: "English FAL", grades: [7,8,9], phase: "senior", category: "languages", availableExamTypes: ["march","june","november","internal"], hasProvinceVariants: true, isCompulsory: true, paperCount: 2, hasAfrikaans: false, isActive: true, testpapersSlug: "copy-of-gr8-english-hl" },
  { code: "S_AF_FAL", name: "Afrikaans Eerste Addisionele Taal", shortName: "Afrikaans FAL", grades: [7,8,9], phase: "senior", category: "languages", availableExamTypes: ["march","june","november","internal"], hasProvinceVariants: true, isCompulsory: true, paperCount: 2, hasAfrikaans: true, isActive: true, testpapersSlug: "grade-8/afrikaans-fal" },
  { code: "S_MATH", name: "Mathematics", shortName: "Maths", grades: [7,8,9], phase: "senior", category: "mathematics", availableExamTypes: ["march","june","november","internal"], hasProvinceVariants: true, isCompulsory: true, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-8-mathematics" },
  { code: "S_NAT_SCI", name: "Natural Sciences", shortName: "Natural Sci", grades: [7,8,9], phase: "senior", category: "sciences", availableExamTypes: ["march","june","november","internal"], hasProvinceVariants: true, isCompulsory: true, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr8-natural-science" },
  { code: "S_SOC_SCI", name: "Social Sciences", shortName: "Social Sci", grades: [7,8,9], phase: "senior", category: "social_sciences", availableExamTypes: ["march","june","november","internal"], hasProvinceVariants: true, isCompulsory: true, paperCount: 2, hasAfrikaans: true, isActive: true, testpapersSlug: "gr8-social-sciences" },
  { code: "S_LO", name: "Life Orientation", shortName: "LO", grades: [7,8,9], phase: "senior", category: "life_orientation", availableExamTypes: ["march","june","november","internal"], hasProvinceVariants: true, isCompulsory: true, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr8-lo" },
  { code: "S_EMS", name: "Economic & Management Sciences", shortName: "EMS", grades: [7,8,9], phase: "senior", category: "ems", availableExamTypes: ["march","june","november","internal"], hasProvinceVariants: true, isCompulsory: true, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "grade-8/economic-and-management-sciences" },
  { code: "S_TECH", name: "Technology", shortName: "Technology", grades: [7,8,9], phase: "senior", category: "arts_technology", availableExamTypes: ["march","june","november","internal"], hasProvinceVariants: true, isCompulsory: true, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "grade-8/technology" },
  { code: "S_CRARTS", name: "Creative Arts", shortName: "Creative Arts", grades: [7,8,9], phase: "senior", category: "arts_technology", availableExamTypes: ["internal"], hasProvinceVariants: false, isCompulsory: true, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "grade-8/creative-arts" },
  { code: "S_GEOG", name: "Geography", shortName: "Geography", grades: [7,8,9], phase: "senior", category: "social_sciences", availableExamTypes: ["march","june","november","internal"], hasProvinceVariants: true, isCompulsory: false, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-8-geography" },
  { code: "S_ZU_HL", name: "isiZulu Home Language", shortName: "isiZulu HL", grades: [7,8,9], phase: "senior", category: "languages", availableExamTypes: ["march","june","november","internal"], hasProvinceVariants: true, isCompulsory: false, paperCount: 2, hasAfrikaans: false, isActive: true, testpapersSlug: "grade-8/isizulu" },
];

const FET_COMPULSORY: GradeSubject[] = [
  { code: "ENHL", name: "English Home Language", shortName: "English HL", grades: [10,11,12], phase: "fet", category: "languages", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: true, paperCount: 3, hasAfrikaans: false, isActive: true, testpapersSlug: "gr-12-english-hl" },
  { code: "ENFAL", name: "English First Additional Language", shortName: "English FAL", grades: [10,11,12], phase: "fet", category: "languages", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: true, paperCount: 3, hasAfrikaans: false, isActive: true, testpapersSlug: "gr-12-english-fal" },
  { code: "AFHL", name: "Afrikaans Huistaal", shortName: "Afrikaans HL", grades: [10,11,12], phase: "fet", category: "languages", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: true, paperCount: 3, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-12-afrikaans-ht" },
  { code: "AFFAL", name: "Afrikaans Eerste Addisionele Taal", shortName: "Afrikaans FAL", grades: [10,11,12], phase: "fet", category: "languages", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: true, paperCount: 3, hasAfrikaans: true, isActive: true, testpapersSlug: "gr12/afrikaans-eerste-addisionele-taal-" },
  { code: "MATH", name: "Mathematics", shortName: "Maths", grades: [10,11,12], phase: "fet", category: "mathematics", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: true, paperCount: 2, hasAfrikaans: true, isActive: true, testpapersSlug: "gr12-mathematics" },
  { code: "MATHL", name: "Mathematical Literacy", shortName: "Maths Lit", grades: [10,11,12], phase: "fet", category: "mathematics", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: true, paperCount: 2, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-12-mathemtical-literacy" },
  { code: "TECHMATH", name: "Technical Mathematics", shortName: "Tech Maths", grades: [10,11,12], phase: "fet", category: "mathematics", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: true, paperCount: 2, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-12/technical-mathematics" },
  { code: "LO", name: "Life Orientation", shortName: "LO", grades: [10,11,12], phase: "fet", category: "life_orientation", availableExamTypes: ["march","june","mock","november"], hasProvinceVariants: true, isCompulsory: true, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr12/life-orientation" },
];

const FET_ELECTIVES: GradeSubject[] = [
  { code: "PHSC", name: "Physical Sciences", shortName: "Physical Sci", grades: [10,11,12], phase: "fet", category: "sciences", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: false, paperCount: 2, hasAfrikaans: true, isActive: true, testpapersSlug: "gr12-physics" },
  { code: "LSCI", name: "Life Sciences", shortName: "Life Sci", grades: [10,11,12], phase: "fet", category: "sciences", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: false, paperCount: 2, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-12-life-sciences" },
  { code: "AGSC", name: "Agricultural Sciences", shortName: "Agri Sci", grades: [10,11,12], phase: "fet", category: "agriculture", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: false, paperCount: 2, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-12-agricultural-sciences" },
  { code: "TESC", name: "Technical Sciences", shortName: "Tech Sciences", grades: [10,11,12], phase: "fet", category: "sciences", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: false, paperCount: 2, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-12/technical-sciences" },
  { code: "MARSC", name: "Marine Sciences", shortName: "Marine Sci", grades: [10,11,12], phase: "fet", category: "sciences", availableExamTypes: ["march","june","november"], hasProvinceVariants: false, isCompulsory: false, paperCount: 1, hasAfrikaans: false, isActive: true, testpapersSlug: "gr-12/marine-sciences" },
  { code: "ACCT", name: "Accounting", shortName: "Accounting", grades: [10,11,12], phase: "fet", category: "commerce", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: false, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr12/accounting" },
  { code: "BSTU", name: "Business Studies", shortName: "Business Stud", grades: [10,11,12], phase: "fet", category: "commerce", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: false, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr12-business-studies" },
  { code: "ECON", name: "Economics", shortName: "Economics", grades: [10,11,12], phase: "fet", category: "commerce", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: false, paperCount: 2, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-12-economics" },
  { code: "TOUR", name: "Tourism", shortName: "Tourism", grades: [10,11,12], phase: "fet", category: "technical_vocational", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: false, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-12-tourism" },
  { code: "GEOG", name: "Geography", shortName: "Geography", grades: [10,11,12], phase: "fet", category: "humanities", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: false, paperCount: 2, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-12-geography" },
  { code: "HIST", name: "History", shortName: "History", grades: [10,11,12], phase: "fet", category: "humanities", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: false, paperCount: 2, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-12-history" },
  { code: "RELS", name: "Religion Studies", shortName: "Religion", grades: [10,11,12], phase: "fet", category: "humanities", availableExamTypes: ["march","june","november"], hasProvinceVariants: false, isCompulsory: false, paperCount: 2, hasAfrikaans: false, isActive: true, testpapersSlug: "gr-12/religion-studies" },
  { code: "CONS", name: "Consumer Studies", shortName: "Consumer Stud", grades: [10,11,12], phase: "fet", category: "humanities", availableExamTypes: ["march","june","november"], hasProvinceVariants: true, isCompulsory: false, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr12/consumer-studies" },
  { code: "IT", name: "Information Technology", shortName: "IT", grades: [10,11,12], phase: "fet", category: "arts_technology", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: false, paperCount: 2, hasAfrikaans: false, isActive: true, testpapersSlug: "gr12/information-technology" },
  { code: "CAT", name: "Computer Applications Technology", shortName: "CAT", grades: [10,11,12], phase: "fet", category: "arts_technology", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: false, paperCount: 2, hasAfrikaans: true, isActive: true, testpapersSlug: "gr12/computer-applications-technology" },
  { code: "EGD", name: "Engineering Graphics and Design", shortName: "EGD", grades: [10,11,12], phase: "fet", category: "arts_technology", availableExamTypes: ["march","june","november"], hasProvinceVariants: false, isCompulsory: false, paperCount: 2, hasAfrikaans: true, isActive: true, testpapersSlug: "gr12/engineering-graphic-and-design" },
  { code: "VISA", name: "Visual Arts", shortName: "Visual Arts", grades: [10,11,12], phase: "fet", category: "arts_technology", availableExamTypes: ["june","november"], hasProvinceVariants: false, isCompulsory: false, paperCount: 2, hasAfrikaans: false, isActive: true, testpapersSlug: "gr12/visual-arts" },
  { code: "DRAM", name: "Dramatic Arts", shortName: "Drama", grades: [10,11,12], phase: "fet", category: "arts_technology", availableExamTypes: ["june","november"], hasProvinceVariants: false, isCompulsory: false, paperCount: 1, hasAfrikaans: false, isActive: true, testpapersSlug: "gr12/dramatic-arts" },
  { code: "MUSI", name: "Music", shortName: "Music", grades: [10,11,12], phase: "fet", category: "arts_technology", availableExamTypes: ["june","november"], hasProvinceVariants: false, isCompulsory: false, paperCount: 3, hasAfrikaans: false, isActive: true, testpapersSlug: "gr12/music" },
  { code: "DESI", name: "Design", shortName: "Design", grades: [10,11,12], phase: "fet", category: "arts_technology", availableExamTypes: ["june","november"], hasProvinceVariants: false, isCompulsory: false, paperCount: 1, hasAfrikaans: false, isActive: true, testpapersSlug: "gr12/design" },
  { code: "DANC", name: "Dance Studies", shortName: "Dance", grades: [10,11,12], phase: "fet", category: "arts_technology", availableExamTypes: ["june","november"], hasProvinceVariants: false, isCompulsory: false, paperCount: 1, hasAfrikaans: false, isActive: true, testpapersSlug: "gr12/dance-studies" },
  { code: "CIVT", name: "Civil Technology", shortName: "Civil Tech", grades: [10,11,12], phase: "fet", category: "technical_vocational", availableExamTypes: ["march","june","november"], hasProvinceVariants: false, isCompulsory: false, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr12/civil-technology" },
  { code: "ELET", name: "Electrical Technology", shortName: "Elec Tech", grades: [10,11,12], phase: "fet", category: "technical_vocational", availableExamTypes: ["march","june","november"], hasProvinceVariants: false, isCompulsory: false, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-12/electrical-technology" },
  { code: "MECT", name: "Mechanical Technology", shortName: "Mech Tech", grades: [10,11,12], phase: "fet", category: "technical_vocational", availableExamTypes: ["march","june","november"], hasProvinceVariants: false, isCompulsory: false, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-12/mechanical-technology" },
  { code: "HOSP", name: "Hospitality Studies", shortName: "Hospitality", grades: [10,11,12], phase: "fet", category: "technical_vocational", availableExamTypes: ["march","june","november"], hasProvinceVariants: false, isCompulsory: false, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr12/hospitality-studies" },
  { code: "AGMT", name: "Agricultural Management Practices", shortName: "Agri Mgmt", grades: [10,11,12], phase: "fet", category: "agriculture", availableExamTypes: ["march","june","november"], hasProvinceVariants: false, isCompulsory: false, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr-12/agricultural-management" },
  { code: "AGTECH", name: "Agricultural Technology", shortName: "Agri Tech", grades: [10,11,12], phase: "fet", category: "agriculture", availableExamTypes: ["march","june","november"], hasProvinceVariants: false, isCompulsory: false, paperCount: 1, hasAfrikaans: true, isActive: true, testpapersSlug: "gr12/agricultural-technology" },
];

const FET_LANGUAGES: GradeSubject[] = [
  { code: "XHHL", name: "isiXhosa Home Language", shortName: "isiXhosa HL", grades: [10,11,12], phase: "fet", category: "languages", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: false, paperCount: 3, hasAfrikaans: false, isActive: true, testpapersSlug: "gr12/xhosa-home-language" },
  { code: "ZUHL", name: "isiZulu Home Language", shortName: "isiZulu HL", grades: [10,11,12], phase: "fet", category: "languages", availableExamTypes: ["march","june","mock","november","supplementary"], hasProvinceVariants: true, isCompulsory: false, paperCount: 3, hasAfrikaans: false, isActive: true, testpapersSlug: "gr12/zulu-home-language" },
  { code: "SEPEHL", name: "Sepedi Home Language", shortName: "Sepedi HL", grades: [10,11,12], phase: "fet", category: "languages", availableExamTypes: ["march","june","november"], hasProvinceVariants: true, isCompulsory: false, paperCount: 3, hasAfrikaans: false, isActive: true, testpapersSlug: "gr12/sepedi-home-language" },
];

export const ALL_SUBJECTS: GradeSubject[] = [
  ...FOUNDATION_SUBJECTS,
  ...INTERMEDIATE_SUBJECTS,
  ...SENIOR_PHASE_SUBJECTS,
  ...FET_COMPULSORY,
  ...FET_ELECTIVES,
  ...FET_LANGUAGES,
];

export const ACTIVE_SUBJECTS = ALL_SUBJECTS.filter(s => s.isActive);
export const ALL_GRADES = [1,2,3,4,5,6,7,8,9,10,11,12];
export const TESTPAPERS_BASE = "https://www.testpapers.co.za";
export const DBE_BASE = "https://www.education.gov.za";

export const GRADE_PAGE_URLS: Record<number, string> = {
  1: "/gr-1-subjects", 2: "/gr-2-subjects", 3: "/gr-3-subjects",
  4: "/gr-4-subjects", 5: "/gr-5-subjects", 6: "/gr-6-subjects",
  7: "/gr-7-subjects", 8: "/gr-8", 9: "/gr9-subjects",
  10: "/gr10-subjects", 11: "/gr11-subjects", 12: "/gr12-subjects",
};

export const SCRAPE_YEARS_ALL = Array.from({ length: 14 }, (_, i) => 2012 + i);
export const SCRAPE_YEARS_PRIORITY = [2024, 2025];

export function getSubjectsForGrade(grade: number): GradeSubject[] {
  return ALL_SUBJECTS.filter(s => s.grades.includes(grade));
}
export function getPhaseForGrade(grade: number): CurriculumPhase {
  if (grade <= 3) return "foundation";
  if (grade <= 6) return "intermediate";
  if (grade <= 9) return "senior";
  return "fet";
}
export function getExamTypesForGrade(grade: number): ExamType[] {
  const subjects = getSubjectsForGrade(grade);
  const types = new Set<ExamType>();
  subjects.forEach(s => s.availableExamTypes.forEach(t => types.add(t)));
  return [...types];
}
