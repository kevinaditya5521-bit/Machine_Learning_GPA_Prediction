"use client";

/**
 * Halaman Kamus istilah: 25 istilah dari KAMUS dengan pencarian.
 * Tata letak, ukuran, dan teks mengikuti blok `isKamus` di design/Main.dc.html.
 */

import { useState } from "react";

import { KAMUS } from "@/lib/content";

const TAG_BG: Record<(typeof KAMUS)[number]["tag"], string> = {
  Input: "var(--kertas)",
  "Fitur buatan": "var(--pasir)",
  "Istilah model": "var(--oranye)",
};

export default function KamusPage() {
  const [q, setQ] = useState("");
  const ql = q.trim().toLowerCase();
  const list = KAMUS.filter((k) => !ql || `${k.t} ${k.code} ${k.d}`.toLowerCase().includes(ql));

  return (
    <div className="rise" style={{ padding: "40px 0 0" }}>
      <p className="mono" style={{ margin: "0 0 8px", fontSize: 13, letterSpacing: ".08em", color: "var(--teks-redup)" }}>KAMUS ISTILAH · {KAMUS.length} ISTILAH</p>
      <h1 className="hand" style={{ margin: "0 0 8px", fontSize: 48 }}>Biar nggak bingung istilah</h1>
      <p style={{ margin: "0 0 20px", fontSize: 16, color: "var(--teks-lembut)" }}>Semua faktor yang ditanya, plus 6 fitur yang dihitung otomatis oleh model.</p>
      <label htmlFor="q" className="mono" style={{ display: "block", fontSize: 13, marginBottom: 6 }}>CARI ISTILAH</label>
      <input
        id="q"
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Contoh: stres, IPK, efisiensi"
        autoComplete="off"
        aria-describedby="q-hasil"
        style={{ width: "100%", maxWidth: 520, minHeight: 50, padding: "0 16px", border: "2px solid var(--tinta)", borderRadius: 0, background: "var(--putih-hangat)", fontSize: 16, color: "var(--tinta)" }}
      />
      <p id="q-hasil" className="sr-only" aria-live="polite">{list.length} istilah ditemukan</p>
      {list.length === 0 && (
        <p className="hand" style={{ margin: "22px 0 0", fontSize: 24 }}>Hmm, Kopi nggak nemu istilah itu. Coba kata lain?</p>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 16, marginTop: 22 }}>
        {list.map((k) => (
          <article key={k.t} className="card" style={{ padding: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
              <h2 className="hand" style={{ margin: 0, fontSize: 22 }}>{k.t}</h2>
              <span className="mono" style={{ fontSize: 12, padding: "2px 8px", background: TAG_BG[k.tag], border: "1.5px solid var(--tinta)" }}>{k.tag}</span>
            </div>
            <p className="mono" style={{ margin: "4px 0 8px", fontSize: 12, color: "var(--teks-redup)" }}>{k.code}</p>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: "var(--tinta)" }}>{k.d}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
