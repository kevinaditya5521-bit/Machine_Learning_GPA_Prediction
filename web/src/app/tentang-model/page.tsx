/**
 * Halaman Tentang model: alur kerja, perbandingan 4 model, metrik, dan hasil user testing.
 * Tata letak, ukuran, dan teks mengikuti blok `isModel` di design/Main.dc.html.
 */

const PIPELINE = [
  { n: "01", t: "Kumpulkan data", d: "Dataset Kaggle: 8.000 mahasiswa, 18 kolom." },
  { n: "02", t: "Bersih-bersih", d: "Cek data kosong dan aneh. Hasilnya: 0 data kosong." },
  { n: "03", t: "Bikin fitur baru", d: "6 fitur buatan, misalnya efisiensi belajar." },
  { n: "04", t: "Adu 4 model", d: "Linear Regression, Random Forest, Gradient Boosting, XGBoost." },
  { n: "05", t: "Pilih juaranya", d: "XGBoost dengan 200 pohon keputusan." },
];

const MODELS = [
  { name: "Linear Regression", r2: "0,69", used: false },
  { name: "Random Forest", r2: "0,72", used: false },
  { name: "Gradient Boosting", r2: "0,74", used: false },
  { name: "XGBoost", r2: "0,75", used: true },
];

const METRICS = [
  { k: "R²", v: "0,75", d: "Model menjelaskan sekitar 75% naik-turunnya nilai." },
  { k: "MAE", v: "4,98", d: "Rata-rata tebakan meleset sekitar 5 poin." },
  { k: "MSE", v: "40,92", d: "Rata-rata kuadrat selisih. Makin kecil makin baik." },
];

const FEEDBACK = [
  { q: "Tampilannya terlalu simpel.", a: "Desain baru dengan karakter dan maskot Kopi" },
  { q: "Beberapa istilah bikin bingung.", a: "Halaman kamus istilah + penjelasan di tiap pertanyaan" },
  { q: "Pengen ada rekomendasi belajar.", a: "Saran dari Kopi + simulasi \"gimana kalau\"" },
  { q: "Pengen bisa lihat riwayat prediksi.", a: "Halaman riwayat dengan grafik" },
];

export default function TentangModelPage() {
  return (
    <div className="rise" style={{ padding: "40px 0 0" }}>
      <p className="mono" style={{ margin: "0 0 8px", fontSize: 13, letterSpacing: ".08em", color: "var(--teks-redup)" }}>TENTANG MODEL</p>
      <h1 className="hand" style={{ margin: "0 0 8px", fontSize: 48 }}>Dapur di balik tebakan Kopi</h1>
      <p style={{ margin: "0 0 22px", fontSize: 16, lineHeight: 1.6, maxWidth: 680, color: "var(--teks-lembut)" }}>
        Kopi bukan peramal. Ia belajar dari pola 8.000 mahasiswa, lalu mencocokkan kebiasaanmu dengan pola itu.
      </p>

      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", border: "2px solid var(--tinta)", background: "var(--putih-hangat)" }}>
        {PIPELINE.map((p) => (
          <li key={p.n} style={{ padding: 20, borderRight: "1.5px solid var(--tinta)", borderBottom: "1.5px solid var(--tinta)" }}>
            <span className="mono" style={{ fontSize: 12, fontWeight: 600, background: "var(--pasir)", border: "1.5px solid var(--tinta)", padding: "3px 8px" }}>{p.n}</span>
            <p className="hand" style={{ margin: "12px 0 4px", fontSize: 22 }}>{p.t}</p>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: "var(--teks-lembut)" }}>{p.d}</p>
          </li>
        ))}
      </ol>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 28, marginTop: 28 }}>
        <section className="card" style={{ flex: "1 1 440px", minWidth: 0 }}>
          <h2 className="hand" style={{ margin: 0, fontSize: 28, padding: "18px 20px", borderBottom: "2px solid var(--tinta)" }}>4 model diadu</h2>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 15 }}>
              <thead>
                <tr className="mono" style={{ fontSize: 12, textAlign: "left", color: "var(--teks-lembut)" }}>
                  <th scope="col" style={{ padding: "10px 20px", fontWeight: 600 }}>MODEL</th>
                  <th scope="col" style={{ padding: "10px 20px", fontWeight: 600, textAlign: "right" }}>R²</th>
                </tr>
              </thead>
              <tbody>
                {MODELS.map((m) => (
                  <tr key={m.name} style={{ background: m.used ? "var(--oranye)" : "var(--putih-hangat)", borderTop: "1.5px solid var(--tinta)" }} aria-current={m.used ? "true" : undefined}>
                    <td style={{ padding: "14px 20px", fontWeight: m.used ? 600 : 400 }}>
                      {m.name} <span className="mono" style={{ fontSize: 12 }}>{m.used ? "· DIPAKAI" : ""}</span>
                    </td>
                    <td className="mono" style={{ padding: "14px 20px", textAlign: "right", fontWeight: 600 }}>{m.r2}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <div style={{ flex: "1 1 440px", minWidth: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 16 }}>
          {METRICS.map((m) => (
            <div key={m.k} style={{ background: "var(--pasir)", border: "2px solid var(--tinta)", padding: 18 }}>
              <p className="mono" style={{ margin: 0, fontSize: 13, fontWeight: 600 }}>{m.k}</p>
              <p className="hand" style={{ margin: "4px 0 6px", fontSize: 44, lineHeight: 1 }}>{m.v}</p>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.45, color: "var(--tinta)" }}>{m.d}</p>
            </div>
          ))}
        </div>
      </div>

      <section className="card" style={{ marginTop: 28, padding: 24 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 28px", alignItems: "baseline", justifyContent: "space-between" }}>
          <h2 className="hand" style={{ margin: 0, fontSize: 28 }}>Diuji ke mahasiswa beneran</h2>
          <p className="mono" style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>5 MAHASISWA CS SEMESTER 4 · KEPUASAN 4,3/5</p>
        </div>
        <p style={{ margin: "6px 0 16px", fontSize: 14, color: "var(--teks-lembut)" }}>Masukan mereka yang jadi dasar desain baru ini:</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: 14 }}>
          {FEEDBACK.map((f) => (
            <div key={f.q} style={{ border: "1.5px solid var(--tinta)", padding: 14, background: "var(--kertas)" }}>
              <p style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>“{f.q}”</p>
              <p className="mono" style={{ margin: "8px 0 0", fontSize: 13, color: "var(--teks-lembut)" }}>→ {f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
