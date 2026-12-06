/**
 * Halaman Mulai.
 * Tata letak, ukuran, dan teks mengikuti blok `isHome` di design/Main.dc.html.
 */

import Link from "next/link";

import { Kopi } from "@/components/Kopi";

const HOW_STEPS = [
  { n: 1, t: "Isi 16 kebiasaan", d: "Dibagi 4 bagian pendek. Kira-kira 2 menit, pakai slider dan pilihan." },
  { n: 2, t: "Kopi menghitung", d: "Model XGBoost mencocokkan jawabanmu dengan pola 8.000 mahasiswa." },
  { n: 3, t: "Dapat nilai dan saran", d: "Lihat perkiraan nilai, saran paling ngefek, dan coba skenario \"gimana kalau\"." },
];

const HOME_STATS = [
  { v: "8.000", l: "mahasiswa di data" },
  { v: "16", l: "faktor kebiasaan" },
  { v: "4", l: "model diadu" },
  { v: "0,75", l: "skor R² model terbaik" },
];

const bigBtn: React.CSSProperties = { minHeight: 56, fontSize: 22, display: "inline-flex", alignItems: "center", textDecoration: "none" };

export default function MulaiPage() {
  return (
    <>
      <div className="rise" style={{ display: "flex", flexWrap: "wrap", gap: 40, alignItems: "center", padding: "56px 0 40px" }}>
        <div style={{ flex: "1 1 520px", minWidth: 0 }}>
          <p className="mono" style={{ margin: "0 0 18px", fontSize: 13, letterSpacing: ".08em", color: "var(--teks-redup)" }}>8.000 MAHASISWA · 16 FAKTOR · XGBOOST · R² 0,75</p>
          <h1 className="hand" style={{ margin: 0, fontSize: 68, lineHeight: 1, color: "var(--tinta)" }}>
            Nilai akhirmu bisa ditebak.
            <br />
            <span style={{ background: "var(--oranye)", padding: "0 10px", display: "inline-block", transform: "rotate(-1.5deg)", marginTop: 8 }}>Dan bisa dinaikin.</span>
          </h1>
          <p style={{ margin: "24px 0 0", fontSize: 18, lineHeight: 1.6, maxWidth: 540, color: "var(--teks-lembut)" }}>
            Isi kebiasaan belajarmu, Kopi bakal nebak nilai akhirmu dari pola 8.000 mahasiswa. Habis itu dapat saran yang paling ngefek buat dinaikin.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 30 }}>
            <Link href="/prediksi" className="btn btn-tinta hand" style={{ ...bigBtn, padding: "0 28px" }}>Mulai prediksi →</Link>
            <Link href="/insight" className="btn btn-putih hand" style={{ ...bigBtn, padding: "0 24px" }}>Intip datanya dulu</Link>
          </div>
        </div>
        <div style={{ flex: "0 1 340px", display: "flex", alignItems: "center", gap: 16 }}>
          <Kopi mood="hi" size={190} />
          <div className="bubble" style={{ maxWidth: 170 }}>
            <p className="hand" style={{ margin: 0, fontSize: 19, lineHeight: 1.25 }}>Halo! Aku Kopi. Siap ngitung bareng?</p>
          </div>
        </div>
      </div>

      <h2 className="hand" style={{ margin: "0 0 12px", fontSize: 28 }}>Cara kerjanya</h2>
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", border: "2px solid var(--tinta)", background: "var(--putih-hangat)" }}>
        {HOW_STEPS.map((s) => (
          <li key={s.n} style={{ padding: 24, borderRight: "1.5px solid var(--tinta)", borderBottom: "1.5px solid var(--tinta)" }}>
            <span className="mono" style={{ display: "inline-block", fontSize: 13, fontWeight: 600, background: "var(--pasir)", padding: "4px 10px", border: "1.5px solid var(--tinta)" }}>LANGKAH {s.n}</span>
            <p className="hand" style={{ margin: "14px 0 6px", fontSize: 24 }}>{s.t}</p>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: "var(--teks-lembut)" }}>{s.d}</p>
          </li>
        ))}
      </ol>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 0, marginTop: 28, border: "2px solid var(--tinta)", background: "var(--pasir)" }}>
        {HOME_STATS.map((s) => (
          <div key={s.l} style={{ padding: "20px 22px", borderRight: "1.5px solid var(--tinta)" }}>
            <p className="hand" style={{ margin: 0, fontSize: 40, lineHeight: 1 }}>{s.v}</p>
            <p className="mono" style={{ margin: "6px 0 0", fontSize: 13, color: "var(--teks-lembut)" }}>{s.l}</p>
          </div>
        ))}
      </div>
    </>
  );
}
