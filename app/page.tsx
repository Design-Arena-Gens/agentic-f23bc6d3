"use client";
import { useState } from 'react';

type AskResponse = {
  answer: string;
  context: Array<{ source: string; score: number; snippet: string }>;
};

export default function Page() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [resp, setResp] = useState<AskResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onAsk() {
    setError(null);
    setResp(null);
    setLoading(true);
    try {
      const r = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question })
      });
      const data = await r.json();
      setResp(data);
    } catch (e: any) {
      setError(e?.message || 'Error desconocido');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <div className="card">
        <div className="badge">AeroBot ? Familiarizaci?n de aeronaves</div>
        <div className="h1">Asistente T?cnico</div>
        <p className="sub">Responde exclusivamente con el contexto recuperado. Si no hay evidencia, debe decir: "No encontr? esa informaci?n en la documentaci?n de familiarizaci?n."</p>
        <div className="row">
          <input
            className="input"
            placeholder="Escribe tu pregunta t?cnica..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') onAsk(); }}
          />
          <button className="button" onClick={onAsk} disabled={loading || !question.trim()}>
            {loading ? 'Buscando?' : 'Preguntar'}
          </button>
        </div>
      </div>

      {error && <p className="small" style={{ color: '#fca5a5' }}>{error}</p>}

      {resp && (
        <div style={{ marginTop: 16 }} className="card">
          <div className="h1">Respuesta</div>
          <div className="msg">{resp.answer}</div>
          <div className="h1" style={{ marginTop: 16 }}>Contexto utilizado</div>
          <div className="context">
            {resp.context.map((c, i) => (
              <div key={i} style={{ marginBottom: 12 }}>
                <div className="small">Fuente: {c.source} ? score {c.score.toFixed(3)}</div>
                <div>{c.snippet}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="footer">Reglas: Sin conocimiento externo ? Solo contexto recuperado ? Rechazo estricto</div>
    </main>
  );
}
