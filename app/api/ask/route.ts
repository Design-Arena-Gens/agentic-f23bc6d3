import { NextRequest, NextResponse } from 'next/server';
import { loadDocs } from '@/lib/loader';
import { buildIndex, retrieve } from '@/lib/search';

const REJECTION = 'No encontr? esa informaci?n en la documentaci?n de familiarizaci?n.';
let initialized = false;

function ensureIndex() {
  if (!initialized) {
    const docs = loadDocs();
    buildIndex(docs);
    initialized = true;
  }
}

function composeAnswer(query: string, ctx: Array<{ source: string; score: number; snippet: string }>): string {
  if (ctx.length === 0) return REJECTION;
  const lines: string[] = [];
  lines.push('Respuesta basada exclusivamente en el contexto recuperado:');
  for (const c of ctx) {
    lines.push(`? ${c.snippet}`);
  }
  return lines.join('\n');
}

export async function POST(req: NextRequest) {
  try {
    ensureIndex();
    const body = await req.json();
    const question = String(body?.question || '').trim();
    if (!question) return NextResponse.json({ answer: REJECTION, context: [] });

    const hits = retrieve(question, 5);
    const filtered = hits.filter((h) => (h.score || 0) >= 0.1);
    const context = filtered.map((h) => ({ source: h.doc.source, score: h.score, snippet: h.doc.text }));

    const answer = context.length ? composeAnswer(question, context) : REJECTION;
    return NextResponse.json({ answer, context });
  } catch (e) {
    return NextResponse.json({ answer: REJECTION, context: [] });
  }
}
