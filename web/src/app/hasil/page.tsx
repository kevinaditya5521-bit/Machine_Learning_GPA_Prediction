"use client";

/**
 * Halaman Hasil: skor dari model XGBoost asli, kekuatan, saran, dan "Gimana kalau…?".
 * Tata letak, ukuran, dan teks mengikuti blok `isResult` di design/Main.dc.html.
 */

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { Kopi } from "@/components/Kopi";
import { useApp } from "@/lib/AppState";
import { FIELDS, KOPI_LINES, category, fmt, moodFor, percentileOf, type RangeField } from "@/lib/content";
import type { NumericField, Student } from "@/lib/features";
import { kekuatan, saranTeratas } from "@/lib/saran";

const WI_KEYS: [NumericField, string][] = [
  ["Hours_Studied", "Jam belajar"],
  ["Tutoring_Sessions_Per_Week", "Sesi les"],
  ["Sleep_Hours", "Tidur"],
  ["Screen_Time", "Screen time"],
  ["Stress_Level", "Stres"],
  ["Exam_Anxiety_Score", "Cemas ujian"],
];

const MODEL_WAIT = "Bentar ya, Kopi lagi nyiapin modelnya…";
const MODEL_FAIL = "Waduh, otak Kopi (file model) gagal dimuat. Coba muat ulang halamannya ya.";

/** Pembulatan dan batas yang sama dengan runPrediction di AppState. */
const toScore = (raw: number) => Math.max(0, Math.min(100, Math.round(raw * 10) / 10));

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function HasilPage() {
  const { model, latest, fresh, ackFresh, loaded } = useApp();
  const [thinking, setThinking] = useState(fresh);
  const [shown, setShown] = useState<number | null>(null);

  // Prediksi baru: Kopi berpikir sekitar 1 detik, lalu skor dihitung naik dari 0.
  useEffect(() => {
    if (!fresh) return;
    setThinking(true);
    const t = setTimeout(() => {
      setThinking(false);
      ackFresh();
      if (!reducedMotion()) setShown(0);
    }, 1100);
    return () => clearTimeout(t);
  }, [fresh, ackFresh]);

  const target = latest?.score ?? 0;
  const counting = shown !== null;
  useEffect(() => {
    if (!counting) return;
    const stepAmt = Math.max(1, Math.ceil(target / 30));
    const id = setInterval(() => {
      setShown((prev) => {
        const next = Math.min(target, (prev ?? 0) + stepAmt);
        return next >= target ? null : next;
      });
    }, 22);
    return () => clearInterval(id);
  }, [counting, target]);

  if (!loaded) return null;

  if (thinking || fresh) {
    return (
      <div style={{ padding: "40px 0 0" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: "80px 0" }} role="status">
          <Kopi mood="think" size={170} />
          <p className="hand" style={{ margin: 0, fontSize: 32 }}>Kopi lagi ngitung…</p>
          <p className="mono" style={{ margin: 0, fontSize: 13, color: "var(--teks-redup)" }}>MENJALANKAN 200 POHON KEPUTUSAN</p>
        </div>
      </div>
    );
  }

  if (!latest) {
    return (
      <div style={{ padding: "40px 0 0" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, padding: "70px 0", textAlign: "center" }}>
          <Kopi mood="cheer" size={160} />
          <p className="hand" style={{ margin: 0, fontSize: 32 }}>Belum ada hasil nih</p>
          <p style={{ margin: 0, fontSize: 16, color: "var(--teks-redup)" }}>Isi kebiasaanmu dulu, nanti hasilnya muncul di sini.</p>
          <Link href="/prediksi" className="btn btn-tinta hand" style={{ ...linkBtn, marginTop: 8, padding: "0 26px" }}>
            Mulai prediksi →
          </Link>
        </div>
      </div>
    );
  }

  const cat = category(target);
  return (
    <div style={{ padding: "40px 0 0" }}>
      <p className="mono" style={{ margin: "0 0 8px", fontSize: 13, letterSpacing: ".08em", color: "var(--teks-redup)" }}>HASIL PREDIKSI #{latest.id}</p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 28, alignItems: "stretch" }}>
        <section
          aria-label="Perkiraan nilai akhir"
          style={{ flex: "999 1 560px", minWidth: 0, background: "var(--tinta)", color: "var(--kertas)", border: "2px solid var(--tinta)", padding: 32, display: "flex", flexWrap: "wrap", gap: 28, alignItems: "center" }}
        >
          <div style={{ flex: "1 1 260px", minWidth: 0 }}>
            <p className="mono" style={{ margin: 0, fontSize: 13, letterSpacing: ".08em", color: "var(--pasir)" }}>PERKIRAAN NILAI AKHIR</p>
            <p className="hand" style={{ margin: "4px 0 0", fontSize: 120, lineHeight: 0.95, color: "var(--kertas)" }} aria-label={`${fmt(target)} dari 100`}>
              <span aria-hidden="true">{fmt(Math.min(shown ?? target, target))}</span>
              <span aria-hidden="true" style={{ fontSize: 32, color: "var(--pasir)" }}> /100</span>
            </p>
            <div style={{ marginTop: 14 }}>
              <span
                key={latest.id}
                className="hand stamp"
                style={{ display: "inline-block", fontSize: 28, background: "var(--oranye)", color: "var(--tinta)", border: "2.5px solid var(--kertas)", padding: "2px 16px" }}
              >
                {cat}
              </span>
            </div>
            <p className="mono" style={{ margin: "16px 0 0", fontSize: 14, lineHeight: 1.5, color: "var(--pasir)" }}>
              Lebih tinggi dari {percentileOf(target)}% mahasiswa di dataset · rata-rata 83,2
            </p>
          </div>
          <div style={{ flex: "0 1 230px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <div style={{ background: "var(--putih-hangat)", color: "var(--tinta)", border: "2px solid var(--kertas)", borderRadius: 16, padding: "12px 14px" }}>
              <p className="hand" style={{ margin: 0, fontSize: 19, lineHeight: 1.25 }}>{KOPI_LINES[cat]}</p>
            </div>
            <div key={latest.id} className={latest.id % 2 ? "bumpA" : "bumpB"}>
              <Kopi mood={moodFor(target)} size={150} />
            </div>
          </div>
        </section>

        <section className="card" style={{ flex: "1 1 300px", minWidth: 0, padding: 26 }}>
          <h2 className="hand" style={{ margin: "0 0 14px", fontSize: 28 }}>Yang udah oke</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {kekuatan(latest.student).map((s) => (
              <div key={s} className="rise" style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none", marginTop: 1 }}>
                  <path d="M4 12.5l5 5L20 6.5" fill="none" stroke="#6B4226" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <p style={{ margin: 0, fontSize: 15, lineHeight: 1.45 }}>{s}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 28, alignItems: "flex-start", marginTop: 28 }}>
        <SaranBox student={latest.student} />
        <GimanaKalau student={latest.student} base={target} />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 28 }}>
        <Link href="/prediksi" className="btn btn-putih hand" style={linkBtn}>Ubah jawaban</Link>
        <Link href="/riwayat" className="btn btn-tinta hand" style={linkBtn}>Lihat riwayat →</Link>
      </div>
    </div>
  );
}

const linkBtn: React.CSSProperties = { minHeight: 52, padding: "0 22px", fontSize: 20, display: "inline-flex", alignItems: "center", textDecoration: "none" };

function ModelNote({ text }: { text: string }) {
  return <p className="hand" style={{ margin: 0, fontSize: 19, lineHeight: 1.3 }} role="status">{text}</p>;
}

function SaranBox({ student }: { student: Student }) {
  const { model } = useApp();
  const recs = useMemo(() => {
    if (model.status !== "ready") return null;
    const list = saranTeratas(student, model.predictScore).map((s) => ({ t: s.judul, d: s.isi }));
    return list.length ? list : [{ t: "Pertahankan ritmemu", d: "Semua faktor utama udah di zona aman. Konsistensi kuncinya." }];
  }, [student, model]);

  return (
    <section className="card" style={{ flex: "1 1 440px", minWidth: 0, padding: 28 }}>
      <h2 className="hand" style={{ margin: "0 0 16px", fontSize: 30 }}>Saran dari Kopi</h2>
      {recs ? (
        <ol style={{ display: "flex", flexDirection: "column", gap: 12, listStyle: "none", margin: 0, padding: 0 }}>
          {recs.map((r, i) => (
            <li key={r.t} className="rise" style={{ display: "flex", gap: 14, padding: 14, border: "1.5px solid var(--tinta)", background: "var(--kertas)" }}>
              <span className="hand" aria-hidden="true" style={{ flex: "none", width: 40, height: 40, background: "var(--oranye)", border: "1.5px solid var(--tinta)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
                {i + 1}
              </span>
              <div>
                <p style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>{r.t}</p>
                <p style={{ margin: "3px 0 0", fontSize: 14, lineHeight: 1.5, color: "var(--teks-lembut)" }}>{r.d}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <ModelNote text={model.status === "error" ? MODEL_FAIL : MODEL_WAIT} />
      )}
    </section>
  );
}

function GimanaKalau({ student, base }: { student: Student; base: number }) {
  const { model } = useApp();
  const [key, setKey] = useState<NumericField>("Hours_Studied");
  const [val, setVal] = useState<number | null>(null);

  const f = FIELDS[key] as RangeField;
  const value = val ?? student[key];
  const score = model.status === "ready" ? toScore(model.predictScore({ ...student, [key]: value })) : null;
  const d = score === null ? 0 : Math.round((score - base) * 10) / 10;
  const deltaText = d === 0 ? "sama" : `${d > 0 ? "+" : "−"}${fmt(Math.abs(d))} poin`;
  const deltaBg = d > 0 ? "var(--oranye)" : d < 0 ? "var(--pasir)" : "var(--putih-hangat)";

  return (
    <section style={{ flex: "1 1 440px", minWidth: 0, background: "var(--pasir)", border: "2px solid var(--tinta)", padding: 28 }}>
      <h2 className="hand" style={{ margin: 0, fontSize: 30 }}>Gimana kalau…?</h2>
      <p style={{ margin: "4px 0 16px", fontSize: 14, color: "var(--teks-lembut)" }}>Geser satu kebiasaan, lihat nilaimu berubah langsung.</p>
      <div role="group" aria-label="Pilih kebiasaan" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {WI_KEYS.map(([k, label]) => {
          const sel = k === key;
          return (
            <button
              key={k}
              type="button"
              className="chip"
              aria-pressed={sel}
              onClick={() => {
                setKey(k);
                setVal(null);
              }}
              style={{
                minHeight: 44,
                padding: "0 14px",
                border: "2px solid var(--tinta)",
                background: sel ? "var(--tinta)" : "var(--putih-hangat)",
                color: sel ? "var(--kertas)" : "var(--tinta)",
                fontSize: 14,
                fontWeight: sel ? 600 : undefined,
              }}
            >
              {label}
            </button>
          );
        })}
      </div>
      <div style={{ marginTop: 20, background: "var(--putih-hangat)", border: "2px solid var(--tinta)", padding: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
          <label className="hand" htmlFor="wi" style={{ fontSize: 20 }}>{f.label}</label>
          <span className="mono" style={{ fontSize: 14, fontWeight: 600 }}>
            {fmt(student[key])}{f.unit} → {fmt(value)}{f.unit}
          </span>
        </div>
        <input
          id="wi"
          type="range"
          min={f.min}
          max={f.max}
          step={f.step}
          value={value}
          aria-valuetext={fmt(value) + f.unit}
          onChange={(e) => setVal(Number(e.target.value))}
          style={{ marginTop: 8 }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 12 }} aria-live="polite">
          {score === null ? (
            <ModelNote text={model.status === "error" ? MODEL_FAIL : MODEL_WAIT} />
          ) : (
            <>
              <p className="hand" style={{ margin: 0, fontSize: 52, lineHeight: 1 }}>{fmt(score)}</p>
              <span className="mono" style={{ fontSize: 16, fontWeight: 600, padding: "4px 10px", border: "1.5px solid var(--tinta)", background: deltaBg }}>{deltaText}</span>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
