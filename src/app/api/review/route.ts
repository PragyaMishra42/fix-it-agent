import { NextRequest, NextResponse } from 'next/server';
import { runReviewEngine, ReviewResponse } from '@/lib/review-engine';
import path from 'path';
import fs from 'fs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const diff = body.diff || '';
    const userApiKey = body.options?.apiKey;
    const forceMode = body.options?.mode;

    const envDemo = process.env.DEMO_MODE !== 'false';
    const serverKey = process.env.OPENAI_API_KEY;

    const isDemo = forceMode === 'demo' || envDemo || (!userApiKey && !serverKey);

    let cannedData: ReviewResponse | undefined = undefined;

    if (isDemo) {
      try {
        const demoPath = path.join(process.cwd(), 'data', 'demo-run.json');
        if (fs.existsSync(demoPath)) {
          const fileStr = fs.readFileSync(demoPath, 'utf8');
          cannedData = JSON.parse(fileStr);
        }
      } catch (err) {
        console.warn('Could not read demo-run.json fixture from disk, using fallback', err);
      }
    }

    const result = await runReviewEngine(diff, {
      apiKey: userApiKey || serverKey,
      isDemoMode: isDemo,
      cannedDemoData: cannedData,
    });

    return NextResponse.json({ ...result, isDemo });
  } catch (error: any) {
    console.error('Error in /api/review handler:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Review Engine Failure' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    name: 'Fix-It Review API',
    status: 'online',
    demoModeActive: process.env.DEMO_MODE !== 'false',
    hasOpenAiKey: !!process.env.OPENAI_API_KEY,
  });
}
