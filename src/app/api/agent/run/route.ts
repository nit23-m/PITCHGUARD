import { NextRequest, NextResponse } from 'next/server';
import { runInvestorPrepAgent } from '@/lib/agent-engine';
import { RuntimeMode, StartupBrief } from '@/types/agent';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const brief = body?.brief as StartupBrief | undefined;
    const runtimeMode = (body?.runtimeMode as RuntimeMode) ?? 'demo';
    const groqApiKey = body?.groqApiKey as string | undefined;

    if (!brief || !brief.name || !brief.problem || !brief.solution) {
      return NextResponse.json(
        { error: 'Please provide at least Startup Name, Problem, and Solution.' },
        { status: 400 }
      );
    }

    const result = await runInvestorPrepAgent(brief, runtimeMode, groqApiKey);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: 'Failed to run investor prep agent.' },
      { status: 500 }
    );
  }
}
