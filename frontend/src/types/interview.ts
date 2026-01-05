export type MessageRole = 'system' | 'user' | 'assistant';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  created_at: string;
}

export type InterviewStatus = 'created' | 'in_progress' | 'completed';

export interface QuestionAnalysis {
  question: string;
  answer_summary: string;
  critique: string;
  irony_sarcasm?: string;
  gold_standard: string;
  missing_ingredients?: string;
}

export interface InterviewReport {
  executive_summary: string;
  detailed_analysis: QuestionAnalysis[];
  strengths: string[];
  areas_for_improvement: string[];
  final_verdict: string;
}

export interface InterviewSession {
  id: string;
  resume_id: string;
  job_description: string;
  job_title?: string;
  language?: string;
  status: InterviewStatus;
  messages: Message[];
  report?: InterviewReport;
  is_highlighted?: boolean;
  created_at: string;
  updated_at: string;
}

export interface InterviewSessionCreate {
  resume_id: string;
  job_description: string;
  job_title?: string;
  language?: string;
}
