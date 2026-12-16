export type RuntimeMode = 'demo' | 'groq' | 'ollama';

export type AgentStepStatus = 'idle' | 'running' | 'completed' | 'paused_checkpoint' | 'error';

export interface StartupBrief {
  name: string;
  tagline: string;
  stage: 'Pre-Seed' | 'Seed' | 'Series A';
  problem: string;
  solution: string;
  traction: string;
  targetRaise: string;
  investorType: 'Angel / Micro-VC' | 'Institutional Seed' | 'Impact / Climate';
}

export interface AgentTraceStep {
  id: string;
  title: string;
  description: string;
  status: AgentStepStatus;
  durationMs?: number;
  tokensUsed?: number;
  costUsd: number;
}

export interface MemoSection {
  id: string;
  title: string;
  content: string;
  approved: boolean;
  founderNote: string;
}

export interface PitchSlide {
  slideNumber: number;
  title: string;
  keyMessage: string;
  bulletPoints: string[];
}

export interface InvestorQA {
  id: string;
  category: 'Market' | 'Moat' | 'Unit Economics' | 'Traction' | 'Team';
  question: string;
  riskLevel: 'High' | 'Medium';
  suggestedAnswer: string;
  approved: boolean;
}

export interface AgentRunResult {
  runId: string;
  runtimeMode: RuntimeMode;
  modelName: string;
  createdAt: string;
  timeSavedMinutes: number;
  totalTokens: number;
  totalCostUsd: number;
  trace: AgentTraceStep[];
  memo: MemoSection[];
  slides: PitchSlide[];
  qaList: InvestorQA[];
}
