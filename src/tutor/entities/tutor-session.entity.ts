import {
  Entity, PrimaryGeneratedColumn, Column, Index, CreateDateColumn, UpdateDateColumn,
  OneToMany, ManyToOne,
} from "typeorm";

/**
 * A tutoring conversation. Mirrors AITutorAgent's `conversations` table, extended
 * with ExamFlex curated metadata: grade, subject, exam period (examType), document
 * type, and the harvested item the session is anchored to (if any).
 */
@Entity("tutor_sessions")
@Index(["userId", "subjectCode", "grade"])
export class TutorSession {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  userId: string;

  /** Free-form subject/topic the student is learning (e.g. "quadratic equations"). */
  @Column({ length: 255 })
  subject: string;

  /** Optional ExamFlex subject code (e.g. "MATH", "PHY") when anchored to curriculum. */
  @Column({ length: 10, nullable: true })
  subjectCode: string | null;

  @Column({ nullable: true })
  grade: number | null;

  /** Exam period the session targets: march | june | september | november | mock | supplementary. */
  @Column({ length: 20, nullable: true })
  examType: string | null;

  /** Document type the assistant is walking through. */
  @Column({ length: 30, nullable: true })
  documentType: string | null;

  /** Harvested item id when the session is anchored to a harvested exam document. */
  @Column({ nullable: true })
  harvestedItemId: string | null;

  /** Conversation id in the external AITutorAgent service, when that engine is used. */
  @Column({ nullable: true })
  externalRef: string | null;

  /** Immutable official DBE reports surfaced for this session's context. */
  @Column({ type: "jsonb", default: [] })
  relatedReportIds: string[];

  /** Session mode: free tutorial, document walkthrough, or evaluation. */
  @Column({ length: 20, default: "tutorial" })
  mode: "tutorial" | "walkthrough" | "evaluation";

  /** Running context summary the agent keeps between turns. */
  @Column({ type: "text", nullable: true })
  contextSummary: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => TutorMessage, (msg) => msg.session)
  messages?: TutorMessage[];
}

export type TutorMessageRole = "user" | "assistant";
export type TutorMessageType =
  | "tutorial"
  | "question"
  | "answer"
  | "evaluation_question"
  | "evaluation_answer"
  | "evaluation_feedback"
  | "formula_explanation"
  | "learning_notes"
  | "system";

/**
 * A single message in a tutoring conversation. Mirrors AITutorAgent's `messages`
 * table (role + message_type), extended with optional anchors to a specific
 * question / formula extracted from a harvested document.
 */
@Entity("tutor_messages")
@Index(["sessionId", "createdAt"])
export class TutorMessage {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  sessionId: string;

  @ManyToOne(() => TutorSession, (s) => s.messages)
  session: TutorSession;

  @Column({ length: 20 })
  role: TutorMessageRole;

  @Column({ length: 30 })
  messageType: TutorMessageType;

  @Column({ type: "text" })
  content: string;

  /** Index of the question within the document walkthrough (1-based), if applicable. */
  @Column({ nullable: true })
  questionIndex: number | null;

  /** The formula this message explains, if applicable. */
  @Column({ type: "text", nullable: true })
  formula: string | null;

  /** The assistant's evaluation of a student's answer, when messageType is evaluation_feedback. */
  @Column({ type: "jsonb", nullable: true })
  evaluation: {
    isCorrect: boolean;
    scorePercent: number;
    feedback: string;
  } | null;

  @CreateDateColumn()
  createdAt: Date;
}
