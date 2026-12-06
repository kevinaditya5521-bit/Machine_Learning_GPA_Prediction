"use client";

/**
 * Halaman Riwayat: grafik nilai, pertama vs terbaru, dan semua catatan.
 * Data hanya ada di localStorage browser ini (lihat AppState).
 * Tata letak, ukuran, dan teks mengikuti blok `isHistory` di design/Main.dc.html.
 */

import Link from "next/link";
import { useEffect, useState } from "react";

import { Kopi } from "@/components/Kopi";
import { useApp } from "@/lib/AppState";
import { category, fmt } from "@/lib/content";

/**
 * Konfirmasi tanpa pop-up: klik pertama mengubah teks jadi "Yakin? Hapus semua",
 * klik kedua menghapus. Kalau tidak diklik lagi dalam 3 detik, tombol kembali normal.
 */
function HapusSemua({ onConfirm }: { onConfirm: () => void }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      type="button"
      className="chip mono"
      aria-live="polite"
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else {
          setArmed(true);
        }
      }}
      style={{ minHeight: 44, padding: "0 14px", border: "1.5px solid var(--tinta)", background: "var(--putih-hangat)", color: "var(--tinta)", fontSize: 13 }}
    >
      {armed ? "Yakin? Hapus semua" : "Hapus semua"}
    </button>
  );
}

const axisText ={ fontSize: 12, fontFamily: "IBM Plex Mono, monospace", fill: "#6E5544" };

export default function RiwayatPage() {
  const { history, clearHistory, loaded } = useApp();

  const head = (
    <>
      <p className="mono" style={{ margin: "0 0 8px", fontSize: 13, letterSpacing: ".08em", color: "var(--teks-redup)" }}>RIWAYAT · TERSIMPAN DI BROWSER INI SAJA</p>
      <h1 className="hand" style={{ margin: "0 0 24px", fontSize: 48 }}>Perjalanan nilaimu</h1>
    </>
  );

  if (!loaded) return <div className="rise" style={{ padding: "40px 0 0" }}>{head}</div>;

  if (!history.length) {
    return (
      <div className="rise" style={{ padding: "40px 0 0" }}>
        {head}
        <div className="card" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 24, padding: 32 }}>
          <Kopi mood="cheer" size={130} />
          <div>
            <p className="hand" style={{ margin: 0, fontSize: 30 }}>Masih kosong, kayak buku baru</p>
            <p style={{ margin: "6px 0 16px", fontSize: 16, color: "var(--teks-redup)" }}>Tiap kali kamu prediksi, hasilnya dicatat di sini biar kelihatan naik-turunnya.</p>
            <Link
              href="/prediksi"
              className="btn btn-tinta hand"
              style={{ minHeight: 52, padding: "0 24px", fontSize: 20, display: "inline-flex", alignItems: "center", textDecoration: "none" }}
            >
              Prediksi pertama →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // history: terbaru di depan. Grafik dibaca dari yang paling lama.
  const hist = history.slice().reverse();
  const n = hist.length;
  const pts = hist.map((h, i) => ({
    id: h.id,
    score: h.score,
    x: n === 1 ? 310 : Math.round(50 + (i * 520) / (n - 1)),
    y: Math.round(160 - ((Math.max(40, h.score) - 40) / 60) * 140),
  }));
  const first = hist[0];
  const last = hist[n - 1];
  const dd = Math.round((last.score - first.score) * 10) / 10;
  const compareText =
    n < 2
      ? "Baru satu catatan. Prediksi lagi setelah ubah kebiasaan."
      : dd > 0
        ? `Naik ${fmt(dd)} poin. Mantap!`
        : dd < 0
          ? `Turun ${fmt(-dd)} poin. Cek saran Kopi ya.`
          : "Masih sama persis.";

  return (
    <div className="rise" style={{ padding: "40px 0 0" }}>
      {head}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 28, alignItems: "flex-start" }}>
        <section className="card" style={{ flex: "999 1 560px", minWidth: 0, padding: 24 }}>
          <h2 className="hand" style={{ margin: "0 0 8px", fontSize: 26 }}>Grafik nilai</h2>
          <svg
            viewBox="0 0 600 190"
            width="100%"
            role="img"
            aria-label={`Grafik nilai prediksi dari waktu ke waktu: ${pts.map((p) => fmt(p.score)).join(", ")}`}
          >
            <line x1="40" y1="20" x2="580" y2="20" stroke="#E3CFAE" strokeWidth="1.5" />
            <line x1="40" y1="90" x2="580" y2="90" stroke="#E3CFAE" strokeWidth="1.5" />
            <line x1="40" y1="160" x2="580" y2="160" stroke="#2A1A10" strokeWidth="1.5" />
            <text x="8" y="24" {...axisText}>100</text>
            <text x="14" y="94" {...axisText}>70</text>
            <text x="14" y="164" {...axisText}>40</text>
            <polyline points={pts.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="#2A1A10" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
            {pts.map((p) => (
              <circle key={p.id} cx={p.x} cy={p.y} r="7" fill="#E2711D" stroke="#2A1A10" strokeWidth="2" />
            ))}
          </svg>
        </section>
        <section style={{ flex: "1 1 280px", minWidth: 0, background: "var(--pasir)", border: "2px solid var(--tinta)", padding: 24 }}>
          <h2 className="hand" style={{ margin: "0 0 10px", fontSize: 26 }}>Pertama vs terbaru</h2>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <p className="hand" style={{ margin: 0, fontSize: 46, lineHeight: 1, color: "var(--teks-redup)" }}>{fmt(first.score)}</p>
            <span className="hand" style={{ fontSize: 30 }} aria-label="menjadi">→</span>
            <p className="hand" style={{ margin: 0, fontSize: 46, lineHeight: 1 }}>{fmt(last.score)}</p>
          </div>
          <p className="mono" style={{ margin: "12px 0 0", fontSize: 14, fontWeight: 600 }}>{compareText}</p>
        </section>
      </div>

      <section className="card" style={{ marginTop: 28 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "16px 20px", borderBottom: "2px solid var(--tinta)" }}>
          <h2 className="hand" style={{ margin: 0, fontSize: 26 }}>Semua catatan</h2>
          <HapusSemua onConfirm={clearHistory} />
        </div>
        <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {history.map((h) => (
            <li
              key={h.id}
              className="rise"
              style={{ display: "flex", flexWrap: "wrap", gap: "8px 20px", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", borderBottom: "1.5px dashed #C9B394" }}
            >
              <span className="mono" style={{ fontSize: 14, fontWeight: 600 }}>#{h.id}</span>
              <span style={{ flex: "1 1 220px", fontSize: 14, color: "var(--teks-lembut)" }}>
                Belajar {fmt(h.student.Hours_Studied)} jam · tidur {fmt(h.student.Sleep_Hours)} jam · les {h.student.Tutoring_Sessions_Per_Week}×/minggu
              </span>
              <span className="mono" style={{ fontSize: 13, padding: "2px 8px", border: "1.5px solid var(--tinta)", background: "var(--pasir)" }}>{category(h.score)}</span>
              <span className="hand" style={{ fontSize: 30, minWidth: 52, textAlign: "right" }}>{fmt(h.score)}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
