import {
  AgentRunResult,
  AgentTraceStep,
  InvestorQA,
  MemoSection,
  PitchSlide,
  RuntimeMode,
  StartupBrief,
} from '@/types/agent';

function buildDeterministicResult(
  brief: StartupBrief,
  runtimeMode: RuntimeMode,
  modelName: string,
  durationMs: number,
  tokensUsed: number
): AgentRunResult {
  const trace: AgentTraceStep[] = [
    {
      id: 'step-1',
      title: '1. Brief & Market Extractor',
      description: `Parsed ${brief.name} (${brief.stage}) targeting ${brief.investorType} investors.`,
      status: 'completed',
      durationMs: Math.max(18, Math.round(durationMs * 0.2)),
      tokensUsed: Math.round(tokensUsed * 0.2),
      costUsd: 0,
    },
    {
      id: 'step-2',
      title: '2. Memo & 10-Slide Deck Architect',
      description: 'Synthesized 4-part Investor Memo and 10-slide narrative arc.',
      status: 'completed',
      durationMs: Math.max(25, Math.round(durationMs * 0.45)),
      tokensUsed: Math.round(tokensUsed * 0.45),
      costUsd: 0,
    },
    {
      id: 'step-3',
      title: "3. Devil's Advocate Q&A",
      description: `Generated 5 high-friction ${brief.investorType} objections & responses.`,
      status: 'completed',
      durationMs: Math.max(22, Math.round(durationMs * 0.35)),
      tokensUsed: Math.round(tokensUsed * 0.35),
      costUsd: 0,
    },
    {
      id: 'step-4',
      title: '4. Human Checkpoint (Required)',
      description: 'Paused for founder review, edits, and explicit sign-off before export.',
      status: 'paused_checkpoint',
      costUsd: 0,
    },
    {
      id: 'step-5',
      title: '5. Finalize & Export Pack',
      description: 'Locked until all memo sections & Q&As are reviewed by the founder.',
      status: 'idle',
      costUsd: 0,
    },
  ];

  const memo: MemoSection[] = [
    {
      id: 'exec-summary',
      title: 'Executive Summary & Thesis',
      content: `${brief.name} is raising ${brief.targetRaise} at the ${brief.stage} stage. ${brief.tagline}. By solving "${brief.problem}", ${brief.name} turns a recurring operational bottleneck into measurable ROI.`,
      approved: false,
      founderNote: '',
    },
    {
      id: 'problem-solution',
      title: 'Problem & Product Wedge',
      content: `Problem: ${brief.problem}\n\nSolution: ${brief.solution}\n\nWhy Now: Open-weight models and lightweight edge/API workflows allow ${brief.name} to deliver enterprise-grade reliability at a fraction of legacy software cost.`,
      approved: false,
      founderNote: '',
    },
    {
      id: 'traction-proof',
      title: 'Traction & Validation',
      content: `Current Proof: ${brief.traction}\n\nSignal for ${brief.investorType}: Early customers are already demonstrating willingness to pay and measurable retention, de-risking initial product-market fit.`,
      approved: false,
      founderNote: '',
    },
    {
      id: 'use-of-funds',
      title: 'Use of Funds & 18-Month Milestones',
      content: `Raising ${brief.targetRaise} to: (1) convert waitlist/design partners into annual contracts, (2) harden reliability & human-in-the-loop guardrails, and (3) reach next-stage ARR milestones within 14-18 months.`,
      approved: false,
      founderNote: '',
    },
  ];

  const slides: PitchSlide[] = [
    {
      slideNumber: 1,
      title: `${brief.name} — ${brief.stage}`,
      keyMessage: brief.tagline,
      bulletPoints: [`Raising ${brief.targetRaise}`, `Target: ${brief.investorType}`],
    },
    {
      slideNumber: 2,
      title: 'The Problem',
      keyMessage: 'A costly, recurring bottleneck with no lightweight fix',
      bulletPoints: [brief.problem, 'Status quo relies on manual workarounds or expensive legacy suites'],
    },
    {
      slideNumber: 3,
      title: 'The Solution',
      keyMessage: `${brief.name} automates the heavy lifting while keeping humans in control`,
      bulletPoints: [brief.solution, 'Built-in human checkpoint before critical external actions'],
    },
    {
      slideNumber: 4,
      title: 'Why Now',
      keyMessage: 'Frugal AI + open-weight models unlock 10x unit economics',
      bulletPoints: ['Zero-to-low inference cost', 'Fast deployment into existing workflows'],
    },
    {
      slideNumber: 5,
      title: 'Traction & Proof',
      keyMessage: 'Real usage and early revenue validate the wedge',
      bulletPoints: [brief.traction, 'Strong customer pull with minimal paid acquisition'],
    },
    {
      slideNumber: 6,
      title: 'Market Opportunity',
      keyMessage: 'Bottom-up wedge into a multi-billion euro category',
      bulletPoints: ['Clear ICP with urgent budget', 'Expandable into adjacent workflow modules'],
    },
    {
      slideNumber: 7,
      title: 'Business Model',
      keyMessage: 'Predictable B2B SaaS + usage-aligned expansion',
      bulletPoints: ['High gross margins (>80%) via frugal model routing', 'Fast payback period (<3 months)'],
    },
    {
      slideNumber: 8,
      title: 'Competitive Moat',
      keyMessage: 'Workflow lock-in, proprietary feedback loops, and trust',
      bulletPoints: ['Human-in-the-loop audit trail', 'Domain-specific reliability over generic wrappers'],
    },
    {
      slideNumber: 9,
      title: 'Go-To-Market',
      keyMessage: 'Founder-led sales + product-led design partner loops',
      bulletPoints: ['Direct outreach to high-pain ICPs', 'Case studies driving inbound referrals'],
    },
    {
      slideNumber: 10,
      title: 'The Ask & Milestones',
      keyMessage: `Raising ${brief.targetRaise}`,
      bulletPoints: ['18-month runway to Series-ready metrics', 'Key hires: Founding Engineer & GTM Lead'],
    },
  ];

  const qaList: InvestorQA[] = [
    {
      id: 'qa-1',
      category: 'Moat',
      question: `What stops an incumbent or a generic LLM wrapper from copying ${brief.name} in 3 months?`,
      riskLevel: 'High',
      suggestedAnswer:
        'Generic wrappers lack domain-specific integration, deterministic guardrails, and the human-in-the-loop audit trail our customers require before trusting automated outputs.',
      approved: false,
    },
    {
      id: 'qa-2',
      category: 'Traction',
      question: 'Are your current pilots paying full price, or are they heavily discounted design partners?',
      riskLevel: 'High',
      suggestedAnswer: `Be transparent about exact ACV/MRR (${brief.traction}) and highlight the conversion criteria from pilot to annual contract.`,
      approved: false,
    },
    {
      id: 'qa-3',
      category: 'Unit Economics',
      question: 'How do AI inference costs scale as customer usage grows 10x?',
      riskLevel: 'Medium',
      suggestedAnswer:
        'We route routine extraction to small open-weight / free-tier models and cache deterministic steps, keeping gross margins above 80%.',
      approved: false,
    },
    {
      id: 'qa-4',
      category: 'Market',
      question: `Why is ${brief.stage} the right time for ${brief.investorType} to back this market?`,
      riskLevel: 'Medium',
      suggestedAnswer:
        'Customers are actively shifting from experimental AI pilots to reliable, auditable tools that save measurable hours every week.',
      approved: false,
    },
    {
      id: 'qa-5',
      category: 'Team',
      question: 'What is your unfair advantage as founders to win this specific vertical?',
      riskLevel: 'Medium',
      suggestedAnswer:
        'Highlight direct domain experience, speed of shipping, and close proximity to your first 10 design partners.',
      approved: false,
    },
  ];

  return {
    runId: `run_${Date.now().toString(36)}`,
    runtimeMode,
    modelName,
    createdAt: new Date().toISOString(),
    timeSavedMinutes: 210, // ~3.5 hours saved vs manual memo + deck + Q&A prep
    totalTokens: tokensUsed,
    totalCostUsd: 0,
    trace,
    memo,
    slides,
    qaList,
  };
}

export async function runInvestorPrepAgent(
  brief: StartupBrief,
  runtimeMode: RuntimeMode,
  groqApiKey?: string
): Promise<AgentRunResult> {
  const start = Date.now();

  if (runtimeMode === 'groq' && groqApiKey?.trim()) {
    try {
      const prompt = `You are an expert startup fundraising advisor. Given this startup brief:
Name: ${brief.name}
Tagline: ${brief.tagline}
Stage: ${brief.stage}
Problem: ${brief.problem}
Solution: ${brief.solution}
Traction: ${brief.traction}
Target Raise: ${brief.targetRaise}
Investor Type: ${brief.investorType}

Return ONLY valid JSON with keys:
- "execSummary": string (3 concise sentences)
- "hardestQuestion": string (1 tough investor question)
- "suggestedAnswer": string (2 concise sentences)`;

      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqApiKey.trim()}`,
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.3,
          max_tokens: 500,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const tokens = data?.usage?.total_tokens ?? 420;
        const result = buildDeterministicResult(
          brief,
          'groq',
          'llama-3.1-8b-instant (Groq Free Tier)',
          Date.now() - start,
          tokens
        );
        const rawText = data?.choices?.[0]?.message?.content ?? '';
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          try {
            const parsed = JSON.parse(jsonMatch[0]);
            if (parsed.execSummary) {
              result.memo[0].content = parsed.execSummary;
            }
            if (parsed.hardestQuestion && parsed.suggestedAnswer) {
              result.qaList[0].question = parsed.hardestQuestion;
              result.qaList[0].suggestedAnswer = parsed.suggestedAnswer;
            }
          } catch {
            // Keep deterministic fallback content if JSON parse fails
          }
        }
        return result;
      }
    } catch {
      // Fall through to deterministic demo mode
    }
  }

  if (runtimeMode === 'ollama') {
    try {
      const res = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama3.2',
          prompt: `Summarize ${brief.name} (${brief.tagline}) in 2 crisp sentences for a ${brief.investorType} investor.`,
          stream: false,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const result = buildDeterministicResult(
          brief,
          'ollama',
          'llama3.2 (Local Ollama - €0)',
          Date.now() - start,
          data?.eval_count ?? 380
        );
        if (data?.response) {
          result.memo[0].content = data.response.trim();
        }
        return result;
      }
    } catch {
      // Fall through to deterministic demo mode
    }
  }

  return buildDeterministicResult(
    brief,
    'demo',
    'PitchGuard Frugal Engine (Zero-Cost Deterministic)',
    Date.now() - start + 65,
    0
  );
}
