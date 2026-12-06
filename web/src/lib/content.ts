/** Teks, rentang input, dan data statis untuk UI GradeOwl (bahasa Indonesia). */

import type { CategoricalField, NumericField, Student } from "./features";

export interface RangeField {
  kind: "range";
  key: NumericField;
  label: string;
  hint: string;
  unit: string;
  min: number;
  max: number;
  step: number;
}

export interface ChoiceField {
  kind: "choice";
  key: CategoricalField;
  label: string;
  hint: string;
  options: [string, string][];
}

export type Field = RangeField | ChoiceField;

const r = (key: NumericField, label: string, hint: string, unit: string, min: number, max: number, step: number): RangeField => ({
  kind: "range", key, label, hint, unit, min, max, step,
});
const c = (key: CategoricalField, label: string, hint: string, options: [string, string][]): ChoiceField => ({
  kind: "choice", key, label, hint, options,
});

export const FIELDS: Record<string, Field> = {
  Hours_Studied: r("Hours_Studied", "Jam belajar per hari", "Belajar mandiri di luar kelas, rata-rata per hari.", " jam", 0, 12, 0.5),
  Attendance: r("Attendance", "Kehadiran kuliah", "Persentase kelas yang kamu hadiri semester ini.", "%", 40, 100, 1),
  Tutoring_Sessions_Per_Week: r("Tutoring_Sessions_Per_Week", "Sesi les per minggu", "Les, mentoring, atau belajar kelompok yang dipandu.", " kali", 0, 5, 1),
  Previous_GPA: r("Previous_GPA", "IPK sebelumnya", "IPK terakhirmu, skala 0 sampai 4.", "", 1.5, 4, 0.05),
  Sleep_Hours: r("Sleep_Hours", "Jam tidur per malam", "Rata-rata jam tidur dalam seminggu terakhir.", " jam", 3, 10, 0.5),
  Stress_Level: r("Stress_Level", "Tingkat stres", "1 santai banget, 10 stres berat.", "/10", 1, 10, 0.5),
  Exam_Anxiety_Score: r("Exam_Anxiety_Score", "Cemas saat ujian", "Seberapa deg-degan kamu menjelang ujian. 1 tenang, 10 panik.", "/10", 1, 10, 0.5),
  Screen_Time: r("Screen_Time", "Screen time non-belajar", "Main HP, nonton, game. Di luar keperluan kuliah.", " jam", 0.5, 10, 0.5),
  Age: r("Age", "Usia", "Dataset berisi mahasiswa usia 17 sampai 24 tahun.", " th", 17, 24, 1),
  Study_Method: c("Study_Method", "Cara belajar utama", "Format kuliah yang paling sering kamu ikuti.", [["Online", "Online"], ["Offline", "Tatap muka"], ["Hybrid", "Campuran"]]),
  Diet_Quality: c("Diet_Quality", "Pola makan", "Seberapa teratur dan bergizi makanmu sehari-hari.", [["Good", "Sehat"], ["Average", "Biasa aja"], ["Poor", "Kurang sehat"]]),
  Part_Time_Job: c("Part_Time_Job", "Kerja sampingan", "Termasuk freelance atau part-time rutin.", [["No", "Tidak"], ["Yes", "Ya"]]),
  Extracurricular: c("Extracurricular", "Ikut ekskul atau organisasi", "UKM, himpunan, kepanitiaan rutin.", [["No", "Tidak"], ["Yes", "Ya"]]),
  Internet_Quality: c("Internet_Quality", "Kualitas internet", "Internet yang kamu pakai buat belajar.", [["Excellent", "Kenceng banget"], ["Good", "Bagus"], ["Average", "Biasa"], ["Poor", "Sering putus"]]),
  Family_Income_Level: c("Family_Income_Level", "Penghasilan keluarga", "Cuma dipakai untuk hitungan model, tidak disimpan ke server.", [["Low", "Rendah"], ["Middle", "Menengah"], ["High", "Tinggi"]]),
  Gender: c("Gender", "Jenis kelamin", "Ada di data asli, pengaruhnya ke nilai sangat kecil.", [["Female", "Perempuan"], ["Male", "Laki-laki"], ["Non-Binary", "Non-biner"]]),
};

export const STEPS = [
  { title: "Cara belajar", sub: "Mulai dari kebiasaan di meja belajar.", tip: "Jawab jujur aja ya, Kopi nggak nge-judge kok.", keys: ["Hours_Studied", "Attendance", "Tutoring_Sessions_Per_Week", "Previous_GPA", "Study_Method"] },
  { title: "Badan dan pikiran", sub: "Tidur, stres, dan layar juga ngaruh lho.", tip: "Tidur cukup itu ngaruh ke nilai. Serius!", keys: ["Sleep_Hours", "Stress_Level", "Exam_Anxiety_Score", "Screen_Time", "Diet_Quality"] },
  { title: "Kegiatan dan lingkungan", sub: "Biar model paham konteks harianmu.", tip: "Bagian ini cuma buat konteks, santai aja.", keys: ["Part_Time_Job", "Extracurricular", "Internet_Quality", "Family_Income_Level"] },
  { title: "Tentang kamu", sub: "Dua pertanyaan terakhir, janji.", tip: "Dikit lagi! Habis ini langsung keluar hasilnya.", keys: ["Age", "Gender"] },
] as const;

export const DEFAULT_ANSWERS: Student = {
  Age: 20, Hours_Studied: 5, Attendance: 80, Sleep_Hours: 7, Stress_Level: 5, Screen_Time: 4,
  Previous_GPA: 3, Tutoring_Sessions_Per_Week: 2, Exam_Anxiety_Score: 4.5,
  Gender: "Female", Part_Time_Job: "No", Study_Method: "Online", Diet_Quality: "Average",
  Internet_Quality: "Good", Extracurricular: "No", Family_Income_Level: "Middle",
};

export const fmt = (n: number, digits?: number) => {
  const s = digits === undefined ? String(Math.round(n * 100) / 100) : n.toFixed(digits);
  return s.replace(".", ",");
};

export function category(score: number): string {
  if (score >= 90) return "Luar biasa";
  if (score >= 80) return "Sangat baik";
  if (score >= 70) return "Baik";
  if (score >= 60) return "Cukup";
  return "Masih bisa naik";
}

export type Mood = "hi" | "happy" | "ok" | "cheer" | "think";
export function moodFor(score: number): Mood {
  return score >= 80 ? "happy" : score >= 70 ? "ok" : "cheer";
}
export const KOPI_LINES: Record<string, string> = {
  "Luar biasa": "Gila, keren banget! Pertahankan ritmenya ya.",
  "Sangat baik": "Mantap! Dikit lagi tembus 90.",
  "Baik": "Udah di jalur yang benar. Yuk dorong dikit lagi!",
  "Cukup": "Masih aman, dan ruang naiknya masih luas.",
  "Masih bisa naik": "Tenang, ini titik awal. Kita benerin bareng!",
};

/** Histogram nilai akhir dari eda.json: 30 batang, 22,81 sampai 99,98. */
export const HIST_COUNTS = [1, 1, 3, 1, 4, 15, 13, 19, 27, 30, 35, 76, 77, 117, 147, 187, 208, 252, 302, 322, 344, 399, 432, 451, 724, 778, 768, 796, 755, 716];
export const HIST_MIN = 22.81;
export const HIST_MAX = 99.98;

export function percentileOf(score: number): number {
  const w = (HIST_MAX - HIST_MIN) / HIST_COUNTS.length;
  const total = HIST_COUNTS.reduce((a, b) => a + b, 0);
  let below = 0;
  HIST_COUNTS.forEach((cnt, i) => {
    const lo = HIST_MIN + i * w;
    const hi = lo + w;
    if (hi <= score) below += cnt;
    else if (lo < score) below += (cnt * (score - lo)) / w;
  });
  return Math.round((below / total) * 100);
}

export const KAMUS: { t: string; code: string; tag: "Input" | "Fitur buatan" | "Istilah model"; d: string }[] = [
  { t: "Jam belajar per hari", code: "Hours_Studied", tag: "Input", d: "Rata-rata jam belajar mandiri per hari di luar kelas." },
  { t: "Kehadiran kuliah", code: "Attendance", tag: "Input", d: "Persentase pertemuan kuliah yang kamu hadiri." },
  { t: "Sesi les per minggu", code: "Tutoring_Sessions_Per_Week", tag: "Input", d: "Berapa kali seminggu ikut les, mentoring, atau belajar kelompok terpandu." },
  { t: "IPK sebelumnya", code: "Previous_GPA", tag: "Input", d: "Indeks prestasi kumulatif terakhir, skala 0 sampai 4." },
  { t: "Cara belajar utama", code: "Study_Method", tag: "Input", d: "Format kuliah yang paling sering diikuti: online, tatap muka, atau campuran." },
  { t: "Jam tidur per malam", code: "Sleep_Hours", tag: "Input", d: "Rata-rata lama tidur dalam seminggu." },
  { t: "Tingkat stres", code: "Stress_Level", tag: "Input", d: "Penilaianmu sendiri soal stres, skala 1 sampai 10." },
  { t: "Cemas saat ujian", code: "Exam_Anxiety_Score", tag: "Input", d: "Seberapa cemas kamu menjelang ujian, skala 1 sampai 10." },
  { t: "Screen time non-belajar", code: "Screen_Time", tag: "Input", d: "Jam per hari di depan layar untuk hiburan, bukan kuliah." },
  { t: "Pola makan", code: "Diet_Quality", tag: "Input", d: "Kualitas makan sehari-hari: sehat, biasa, atau kurang sehat." },
  { t: "Kerja sampingan", code: "Part_Time_Job", tag: "Input", d: "Apakah kamu punya pekerjaan paruh waktu rutin." },
  { t: "Ekskul atau organisasi", code: "Extracurricular", tag: "Input", d: "Apakah kamu aktif di UKM, himpunan, atau kepanitiaan." },
  { t: "Kualitas internet", code: "Internet_Quality", tag: "Input", d: "Kualitas koneksi yang dipakai untuk belajar." },
  { t: "Penghasilan keluarga", code: "Family_Income_Level", tag: "Input", d: "Kategori penghasilan keluarga: rendah, menengah, tinggi." },
  { t: "Usia", code: "Age", tag: "Input", d: "Usia dalam tahun. Dataset berisi usia 17 sampai 24." },
  { t: "Jenis kelamin", code: "Gender", tag: "Input", d: "Ada di data asli. Pengaruhnya ke nilai sangat kecil." },
  { t: "Efisiensi belajar", code: "Study_Efficiency", tag: "Fitur buatan", d: "Jam belajar ÷ (stres + 1). Faktor terpenting di model." },
  { t: "Stres per jam belajar", code: "Stress_per_Study_Hour", tag: "Fitur buatan", d: "Stres ÷ (jam belajar + 1). Beban stres untuk tiap jam belajar." },
  { t: "Skor produktivitas", code: "Productivity_Score", tag: "Fitur buatan", d: "Jam belajar + kehadiran ÷ 10 + jam tidur." },
  { t: "Keseimbangan tidur-belajar", code: "Sleep_Study_Balance", tag: "Fitur buatan", d: "Jam tidur × jam belajar." },
  { t: "Cemas × kehadiran", code: "Anxiety_Attendance", tag: "Fitur buatan", d: "Skor cemas ujian × persentase kehadiran." },
  { t: "Konsistensi akademik", code: "Academic_Consistency", tag: "Fitur buatan", d: "IPK sebelumnya ÷ kehadiran." },
  { t: "R² (R-squared)", code: "metrik", tag: "Istilah model", d: "Seberapa besar variasi nilai yang bisa dijelaskan model. 0,75 berarti 75%." },
  { t: "MAE", code: "metrik", tag: "Istilah model", d: "Rata-rata selisih tebakan dengan nilai asli. 4,98 berarti meleset sekitar 5 poin." },
  { t: "XGBoost", code: "model", tag: "Istilah model", d: "Model yang menggabungkan ratusan pohon keputusan kecil. Tiap pohon memperbaiki kesalahan pohon sebelumnya." },
];
