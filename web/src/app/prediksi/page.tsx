"use client";

/**
 * Halaman Prediksi: form 4 langkah dengan tab ala buku catatan.
 * Tata letak, ukuran, dan teks mengikuti blok `isPredict` di design/Main.dc.html.
 */

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Kopi } from "@/components/Kopi";
import { useApp } from "@/lib/AppState";
import { FIELDS, STEPS, fmt, type ChoiceField, type RangeField } from "@/lib/content";

export default function PrediksiPage() {
  const { model, answers, setAnswer, runPrediction } = useApp();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [waiting, setWaiting] = useState(false);

  const st = STEPS[step];
  const isLast = step === STEPS.length - 1;

  const finish = () => {
    if (runPrediction()) router.push("/hasil");
  };

  const predict = () => {
    if (model.status === "ready") finish();
    else if (model.status === "loading") setWaiting(true);
  };

  // Kalau tombol ditekan sebelum model.json selesai dimuat, tunggu lalu lanjut otomatis.
  useEffect(() => {
    if (!waiting) return;
    if (model.status === "ready") {
      setWaiting(false);
      finish();
    } else if (model.status === "error") {
      setWaiting(false);
    }
  }, [waiting, model.status]);

  const failed = model.status === "error";
  const tip = failed
    ? "Waduh, otak Kopi (file model) gagal dimuat. Coba muat ulang halamannya ya."
    : waiting
      ? "Bentar ya, Kopi lagi nyiapin modelnya…"
      : st.tip;

  return (
    <div className="rise" style={{ padding: "40px 0 0" }}>
      <p className="mono" style={{ margin: "0 0 8px", fontSize: 13, letterSpacing: ".08em", color: "var(--teks-redup)" }}>
        PREDIKSI · LANGKAH {step + 1} DARI {STEPS.length}
      </p>
      <h1 className="hand" style={{ margin: "0 0 22px", fontSize: 48, lineHeight: 1.05 }}>
        Ceritain kebiasaanmu ke Kopi
      </h1>

      <div role="tablist" aria-label="Langkah form" style={{ display: "flex", flexWrap: "wrap", gap: 0, borderBottom: "2px solid var(--tinta)" }}>
        {STEPS.map((s, i) => {
          const sel = i === step;
          return (
            <button
              key={s.title}
              type="button"
              role="tab"
              aria-selected={sel}
              className="chip mono"
              onClick={() => setStep(i)}
              style={{
                minHeight: 44,
                padding: "0 16px",
                borderStyle: "solid",
                borderColor: sel ? "var(--tinta)" : "transparent",
                borderWidth: "2px 2px 0",
                background: sel ? "var(--oranye)" : "none",
                color: sel ? "var(--tinta)" : "var(--teks-lembut)",
                fontSize: 14,
                fontWeight: sel ? 600 : undefined,
              }}
            >
              {sel ? `${i + 1} · ${s.title}` : `${i < step ? "✓" : ""} ${i + 1} · ${s.title}`}
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 28, alignItems: "flex-start", paddingTop: 28 }}>
        <div role="tabpanel" className="card" style={{ flex: "999 1 560px", minWidth: 0, padding: 30 }}>
          <h2 className="hand" style={{ margin: 0, fontSize: 32 }}>{st.title}</h2>
          <p style={{ margin: "4px 0 26px", fontSize: 15, color: "var(--teks-redup)" }}>{st.sub}</p>

          <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
            {st.keys.map((key) => {
              const f = FIELDS[key];
              return f.kind === "range" ? (
                <RangeRow key={key} f={f} value={answers[f.key]} onChange={(v) => setAnswer(f.key, v)} />
              ) : (
                <ChoiceRow key={key} f={f} value={answers[f.key]} onChange={(v) => setAnswer(f.key, v)} />
              );
            })}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "space-between", marginTop: 34, paddingTop: 22, borderTop: "1.5px dashed var(--tinta)" }}>
            {step > 0 ? (
              <button type="button" className="btn btn-putih hand" onClick={() => setStep(step - 1)} style={{ minHeight: 52, padding: "0 22px", fontSize: 20 }}>
                ← Kembali
              </button>
            ) : (
              <span />
            )}
            {!isLast ? (
              <button key="lanjut" type="button" className="btn btn-tinta hand" onClick={() => setStep(step + 1)} style={{ minHeight: 52, padding: "0 26px", fontSize: 20 }}>
                Lanjut →
              </button>
            ) : (
              <button
                key="tebak"
                type="button"
                className="btn btn-oranye hand"
                onClick={predict}
                disabled={waiting || failed}
                aria-busy={waiting}
                style={{ minHeight: 52, padding: "0 26px", fontSize: 22 }}
              >
                {waiting ? "Nunggu model…" : "Tebak nilaiku!"}
              </button>
            )}
          </div>
        </div>

        <div style={{ flex: "1 1 240px", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 14 }}>
          <div className="bubble" style={{ marginLeft: 10 }} aria-live="polite">
            <p className="hand" style={{ margin: 0, fontSize: 19, lineHeight: 1.3 }}>{tip}</p>
          </div>
          <Kopi mood={failed ? "cheer" : waiting ? "think" : "ok"} size={150} />
        </div>
      </div>
    </div>
  );
}

function FieldHead({ id, label, isLabel, children }: { id: string; label: string; isLabel: boolean; children?: React.ReactNode }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
      {isLabel ? (
        <label className="hand" htmlFor={id} style={{ fontSize: 21 }}>{label}</label>
      ) : (
        <span className="hand" id={`${id}-label`} style={{ fontSize: 21 }}>{label}</span>
      )}
      {children}
    </div>
  );
}

const hintStyle: React.CSSProperties = { margin: "2px 0 10px", fontSize: 14, lineHeight: 1.45, color: "var(--teks-redup)" };

function RangeRow({ f, value, onChange }: { f: RangeField; value: number; onChange: (v: number) => void }) {
  const id = `f-${f.key}`;
  const shown = fmt(value) + f.unit;
  return (
    <div>
      <FieldHead id={id} label={f.label} isLabel>
        <span className="badge" style={{ fontSize: 15, padding: "3px 10px" }} aria-hidden="true">{shown}</span>
      </FieldHead>
      <p id={`${id}-hint`} style={hintStyle}>{f.hint}</p>
      <input
        id={id}
        type="range"
        min={f.min}
        max={f.max}
        step={f.step}
        value={value}
        aria-describedby={`${id}-hint`}
        aria-valuetext={shown}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <div className="mono" style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--teks-redup)" }} aria-hidden="true">
        <span>{fmt(f.min)}</span>
        <span>{fmt(f.max)}</span>
      </div>
    </div>
  );
}

function ChoiceRow({ f, value, onChange }: { f: ChoiceField; value: string; onChange: (v: string) => void }) {
  const id = `f-${f.key}`;
  return (
    <div>
      <FieldHead id={id} label={f.label} isLabel={false} />
      <p id={`${id}-hint`} style={hintStyle}>{f.hint}</p>
      <div id={id} role="group" aria-labelledby={`${id}-label`} aria-describedby={`${id}-hint`} style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {f.options.map(([val, label]) => {
          const sel = value === val;
          return (
            <button
              key={val}
              type="button"
              className="chip"
              aria-pressed={sel}
              onClick={() => onChange(val)}
              style={{
                minHeight: 44,
                padding: "0 18px",
                border: "2px solid var(--tinta)",
                background: sel ? "var(--tinta)" : "var(--putih-hangat)",
                color: sel ? "var(--kertas)" : "var(--tinta)",
                fontSize: 15,
                fontWeight: sel ? 600 : undefined,
              }}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
