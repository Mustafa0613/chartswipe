import { NextRequest, NextResponse } from "next/server";
import { getScenarioById } from "@/lib/scenarios";
import { buildCoachMessage } from "@/lib/coaching";
import type { PredictionDirection, ResearchType } from "@/lib/types";

/**
 * POST /api/coach
 * Returns coaching feedback for a prediction.
 * Swap the template coach for OpenAI by setting OPENAI_API_KEY.
 */
export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    scenarioId,
    direction,
    correct,
    researchUsed = [],
  } = body as {
    scenarioId: string;
    direction: PredictionDirection;
    correct: boolean;
    researchUsed?: ResearchType[];
  };

  const scenario = getScenarioById(scenarioId);
  if (!scenario) {
    return NextResponse.json({ error: "Scenario not found" }, { status: 404 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (apiKey) {
    try {
      const prompt = `You are an educational investing coach for MarketMind, a learning game (NOT financial advice).
Company: ${scenario.company} (${scenario.ticker}) on ${scenario.historicalDate}
Player predicted: ${direction === "up" ? "bullish" : "bearish"}
Correct: ${correct}
Actual move: ${scenario.actualMovePercent}%
Outcome facts: ${scenario.outcomeExplanation}
Key factors: ${scenario.aiSummary}
Write 2-4 sentences explaining why the stock moved, what evidence mattered, what the player may have missed, and one skill to practice. Be direct and encouraging.`;

      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.7,
          max_tokens: 220,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const message =
          data.choices?.[0]?.message?.content?.trim() ||
          buildCoachMessage({
            scenario,
            direction,
            correct,
            researchUsed,
          });
        return NextResponse.json({ message, source: "openai" });
      }
    } catch {
      // fall through to template
    }
  }

  const message = buildCoachMessage({
    scenario,
    direction,
    correct,
    researchUsed,
  });

  return NextResponse.json({ message, source: "template" });
}
