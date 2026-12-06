"use client";

/**
 * Halaman Insight: ringkasan data asli dari public/data/eda.json.
 * Tata letak, ukuran, dan teks mengikuti blok `isInsight` di design/Main.dc.html;
 * angkanya dibaca dari eda.json, bukan dari data contoh prototipe.
 */

import { useEffect, useState } from "react";

import { useApp } from "@/lib/AppState";
import { fmt } from "@/lib/content";
import type { EdaData } from "@/lib/eda";

/** Faktor yang ditampilkan di "Faktor paling berpengaruh", urut dan berlabel seperti prototipe. */
const IMP_DEFS: [string, string, string][] = [
  ["Study_Efficiency", "Efisiensi belajar*", "Jam belajar dibagi (stres + 1). Belajar lama tapi stres berat jadi kurang efisien. Ini faktor yang paling sering dipakai model."],
  ["Tutoring_Sessions_Per_Week", "Sesi les per minggu", "Makin sering ikut les atau belajar kelompok terpandu, nilai cenderung naik."],
  ["Stress_per_Study_Hour", "Stres per jam belajar*", "Tingkat stres dibagi (jam belajar + 1). Makin tinggi, makin berat beban per jam belajar."],
  ["Productivity_Score", "Skor produktivitas*", "Gabungan jam belajar, kehadiran (dibagi 10), dan jam tidur."],
  ["Exam_Anxiety_Score", "Cemas saat ujian", "Rasa cemas tinggi menjelang ujian berkaitan dengan nilai yang lebih rendah."],
  ["Previous_GPA", "IPK sebelumnya", "Nilai masa lalu jadi petunjuk nilai berikutnya."],
  ["Diet_Quality_Poor", "Pola makan kurang sehat", "Mahasiswa dengan pola makan kurang sehat punya nilai tengah sekitar 4 poin lebih rendah."],
  ["Screen_Time", "Screen time", "Pengaruhnya kecil, tapi makin lama layar non-belajar, nilai cenderung turun."],
];

const CORR_LABELS: Record<string, string> = {
  Hours_Studied: "Jam belajar",
  Exam_Anxiety_Score: "Cemas saat ujian",
  Tutoring_Sessions_Per_Week: "Sesi les",
  Stress_Level: "Tingkat stres",
  Previous_GPA: "IPK sebelumnya",
  Attendance: "Kehadiran",
  Sleep_Hours: "Jam tidur",
  Screen_Time: "Screen time",
};

const BAND_LABELS = ["Di bawah 60", "60 sampai 70", "70 sampai 80", "80 sampai 90", "90 sampai 100"];
const DIET_LABELS: [string, string][] = [
  ["Good", "POLA MAKAN SEHAT"],
  ["Average", "POLA MAKAN BIASA"],
  ["Poor", "POLA MAKAN KURANG SEHAT"],
];

const ribuan = (n: number) => n.toLocaleString("id-ID");
const signed = (x: number) => (x > 0 ? "+" : "−") + fmt(Math.abs(x), 2);

const card: React.CSSProperties = { flex: "1 1 440px", minWidth: 0, padding: 24 };
const h2: React.CSSProperties = { margin: 0, fontSize: 28 };
const sub: React.CSSProperties = { margin: "4px 0 14px", fontSize: 14, color: "var(--teks-lembut)" };

export default function InsightPage() {
  const { latest } = useApp();
  const [eda, setEda] = useState<EdaData | null>(null);
  const [failed, setFailed] = useState(false);
  const [binSel, setBinSel] = useState<number | null>(null);
  const [impSel, setImpSel] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch("/data/eda.json")
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<EdaData>;
      })
      .then((d) => !cancelled && setEda(d))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, []);

  const head = (
    <>
      <p className="mono" style={{ margin: "0 0 8px", fontSize: 13, letterSpacing: ".08em", color: "var(--teks-redup)" }}>
        INSIGHT DATA · KAGGLE STUDENT LIFESTYLE VS ACADEMIC PERFORMANCE
      </p>
      <h1 className="hand" style={{ margin: "0 0 22px", fontSize: 48 }}>Apa kata 8.000 mahasiswa?</h1>
    </>
  );

  if (!eda) {
    return (
      <div className="rise" style={{ padding: "40px 0 0" }}>
        {head}
        <p className="hand" role="status" style={{ margin: 0, fontSize: 19, lineHeight: 1.3 }}>
          {failed ? "Waduh, data insight gagal dimuat. Coba muat ulang halamannya ya." : "Bentar ya, Kopi lagi buka datanya…"}
        </p>
      </div>
    );
  }

  // Ringkasan
  const s = eda.summary;
  const stats = [
    { v: ribuan(s.nRows), l: "baris data" },
    { v: String(s.nCols), l: "kolom" },
    { v: String(s.nMissing), l: "data kosong" },
    { v: fmt(s.targetMean, 1), l: "rata-rata nilai akhir" },
  ];

  // Histogram
  const { counts, edges } = eda.targetDistribution.hist;
  const maxC = Math.max(...counts);
  const last = counts.length - 1;
  const mine = latest
    ? counts.findIndex((_, i) => latest.score >= edges[i] && (latest.score < edges[i + 1] || (i === last && latest.score <= edges[i + 1])))
    : -1;
  const binLabel = (i: number) => `Nilai ${fmt(edges[i], 1)} sampai ${fmt(edges[i + 1], 1)}: ${ribuan(counts[i])} mahasiswa`;
  const binText = binSel !== null ? binLabel(binSel) : latest ? "Batang terang = posisi nilai prediksimu. Klik batang lain buat bandingin." : "Klik salah satu batang.";

  // Kelompok nilai
  const maxPct = Math.max(...eda.bands.map((b) => b.pct));

  // Pengaruh faktor
  const impMap = new Map(eda.featureImportance.map((f) => [f.name, f.value]));
  const imps = IMP_DEFS.map(([name, label, desc]) => ({ label, desc, p: Math.round((impMap.get(name) ?? 0) * 1000) / 10 }));
  const maxImp = Math.max(...imps.map((i) => i.p));
  const impPick = imps[impSel];
  const impText = `${impPick.label}: ${impPick.desc}${impPick.label.endsWith("*") ? " (* = fitur buatan, dihitung otomatis dari jawabanmu)" : ""}`;

  // Korelasi bertanda (baris Final_Score di matriks korelasi)
  const cols = eda.correlation.columns;
  const row = eda.correlation.matrix[cols.indexOf("Final_Score")];
  const corrs = Object.keys(CORR_LABELS)
    .map((name) => ({ name, label: CORR_LABELS[name], x: Math.round(row[cols.indexOf(name)] * 100) / 100 }))
    .sort((a, b) => Math.abs(b.x) - Math.abs(a.x));
  const topPos = corrs.filter((c) => c.x > 0)[0];
  const topNeg = corrs.filter((c) => c.x < 0)[0];

  // Pola makan
  const diet = eda.categorical.find((c) => c.name === "Diet_Quality")?.groups ?? [];
  const diets = DIET_LABELS.map(([key, l]) => {
    const g = diet.find((x) => x.label === key);
    return { l, v: g ? fmt(g.median, 1) : "–", n: g ? ribuan(g.n) : "–", median: g?.median ?? 0 };
  });
  const dietGap = Math.round(diets[0].median - diets[2].median);

  return (
    <div className="rise" style={{ padding: "40px 0 0" }}>
      {head}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", border: "2px solid var(--tinta)", background: "var(--pasir)" }}>
        {stats.map((x) => (
          <div key={x.l} style={{ padding: "18px 20px", borderRight: "1.5px solid var(--tinta)" }}>
            <p className="hand" style={{ margin: 0, fontSize: 36, lineHeight: 1 }}>{x.v}</p>
            <p className="mono" style={{ margin: "6px 0 0", fontSize: 13, color: "var(--teks-lembut)" }}>{x.l}</p>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 28, marginTop: 28 }}>
        <section className="card" style={{ flex: "999 1 560px", minWidth: 0, padding: 24 }}>
          <h2 className="hand" style={h2}>Sebaran nilai akhir</h2>
          <p style={sub}>Kebanyakan mahasiswa dapat di atas 80. Klik batang buat lihat jumlahnya.</p>
          <div style={{ height: 190, display: "flex", alignItems: "flex-end", gap: 3, borderBottom: "2px solid var(--tinta)" }}>
            {counts.map((cnt, i) => (
              <button
                key={i}
                type="button"
                className="bar"
                aria-label={binLabel(i)}
                aria-pressed={binSel === i}
                onClick={() => setBinSel(i)}
                style={{
                  flex: "1 1 0",
                  minWidth: 0,
                  height: `${Math.max(2, (cnt / maxC) * 100)}%`,
                  borderStyle: "solid",
                  borderColor: "var(--tinta)",
                  borderWidth: "1.5px 1.5px 0",
                  borderRadius: 0,
                  padding: 0,
                  background: binSel === i ? "var(--oranye)" : i === mine ? "var(--pasir)" : "var(--kopi)",
                }}
              />
            ))}
          </div>
          <div className="mono" style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--teks-redup)", marginTop: 4 }} aria-hidden="true">
            <span>{Math.round(edges[0])}</span>
            <span>50</span>
            <span>75</span>
            <span>{Math.round(edges[edges.length - 1])}</span>
          </div>
          <p className="mono" aria-live="polite" style={{ margin: "12px 0 0", fontSize: 14, fontWeight: 600, padding: "8px 12px", background: "var(--pasir)", border: "1.5px solid var(--tinta)" }}>
            {binText}
          </p>
        </section>

        <section className="card" style={{ flex: "1 1 300px", minWidth: 0, padding: 24 }}>
          <h2 className="hand" style={{ margin: "0 0 14px", fontSize: 28 }}>Kelompok nilai</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {eda.bands.map((b, i) => (
              <div key={b.label}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                  <span>{BAND_LABELS[i] ?? b.label}</span>
                  <span className="mono" style={{ fontWeight: 600 }}>{fmt(b.pct, 1)}%</span>
                </div>
                <div style={{ height: 14, border: "1.5px solid var(--tinta)", marginTop: 4, background: "var(--kertas)" }} aria-hidden="true">
                  <div style={{ height: "100%", width: `${(b.pct / maxPct) * 100}%`, background: "var(--kopi)" }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 28, marginTop: 28 }}>
        <section className="card" style={card}>
          <h2 className="hand" style={h2}>Faktor paling berpengaruh</h2>
          <p style={sub}>Seberapa sering model XGBoost memakai tiap faktor. Klik buat penjelasan.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {imps.map((it, i) => {
              const sel = impSel === i;
              return (
                <button
                  key={it.label}
                  type="button"
                  className="chip"
                  aria-pressed={sel}
                  onClick={() => setImpSel(i)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    minHeight: 40,
                    padding: "4px 8px",
                    border: `1.5px solid ${sel ? "var(--tinta)" : "transparent"}`,
                    background: sel ? "var(--kertas)" : "var(--putih-hangat)",
                    textAlign: "left",
                    color: "var(--tinta)",
                  }}
                >
                  <span style={{ flex: "0 0 42%", fontSize: 14 }}>{it.label}</span>
                  <span style={{ flex: "1 1 auto", height: 16, background: "var(--kertas)", border: "1.5px solid var(--tinta)" }} aria-hidden="true">
                    <span style={{ display: "block", height: "100%", width: `${(it.p / maxImp) * 100}%`, background: sel ? "var(--oranye)" : "var(--kopi)" }} />
                  </span>
                  <span className="mono" style={{ flex: "0 0 52px", textAlign: "right", fontSize: 13, fontWeight: 600 }}>{fmt(it.p)}%</span>
                </button>
              );
            })}
          </div>
          <p aria-live="polite" style={{ margin: "14px 0 0", fontSize: 14, lineHeight: 1.5, padding: 12, background: "var(--pasir)", border: "1.5px solid var(--tinta)" }}>
            {impText}
          </p>
        </section>

        <section className="card" style={card}>
          <h2 className="hand" style={h2}>Naik bareng atau malah turun?</h2>
          <p style={sub}>Korelasi tiap faktor dengan nilai akhir. Kanan berarti makin tinggi faktornya, nilai cenderung naik.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {corrs.map((c) => (
              <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ flex: "0 0 38%", fontSize: 14 }}>{c.label}</span>
                <span style={{ flex: "1 1 auto", display: "flex", height: 18, borderLeft: "1.5px dashed var(--teks-redup)", borderRight: "1.5px dashed var(--teks-redup)" }} aria-hidden="true">
                  <span style={{ flex: "1 1 0", display: "flex", justifyContent: "flex-end", borderRight: "2px solid var(--tinta)" }}>
                    <span style={{ height: "100%", width: `${c.x < 0 ? (-c.x / 0.6) * 100 : 0}%`, background: "var(--oranye)", border: "1.5px solid var(--tinta)", boxSizing: "border-box" }} />
                  </span>
                  <span style={{ flex: "1 1 0", display: "flex" }}>
                    <span style={{ height: "100%", width: `${c.x > 0 ? (c.x / 0.6) * 100 : 0}%`, background: "var(--kopi)", border: "1.5px solid var(--tinta)", boxSizing: "border-box" }} />
                  </span>
                </span>
                <span className="mono" style={{ flex: "0 0 52px", textAlign: "right", fontSize: 13, fontWeight: 600 }}>{signed(c.x)}</span>
              </div>
            ))}
          </div>
          <p style={{ margin: "14px 0 0", fontSize: 14, lineHeight: 1.5, color: "var(--teks-lembut)" }}>
            {topPos && topNeg
              ? `${topPos.label} paling kuat menaikkan nilai (${signed(topPos.x)}). ${topNeg.name === "Exam_Anxiety_Score" ? "Kecemasan ujian" : topNeg.label} paling kuat menurunkan (${signed(topNeg.x)}).`
              : null}
          </p>
        </section>
      </div>

      <section className="card" style={{ marginTop: 28, padding: 24 }}>
        <h2 className="hand" style={h2}>Pola makan ternyata ngaruh</h2>
        <p style={{ ...sub, margin: "4px 0 16px" }}>Nilai tengah (median) per pola makan. Selisih sehat vs kurang sehat sekitar {dietGap} poin.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16 }}>
          {diets.map((d) => (
            <div key={d.l} style={{ border: "1.5px solid var(--tinta)", padding: 16, background: "var(--kertas)" }}>
              <p className="mono" style={{ margin: 0, fontSize: 13, color: "var(--teks-lembut)" }}>{d.l}</p>
              <p className="hand" style={{ margin: "4px 0 0", fontSize: 40, lineHeight: 1 }}>{d.v}</p>
              <p className="mono" style={{ margin: "4px 0 0", fontSize: 12, color: "var(--teks-redup)" }}>{d.n} mahasiswa</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
