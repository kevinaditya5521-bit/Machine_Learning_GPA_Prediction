/**
 * Kekuatan dan saran belajar. Saran dihitung dengan model XGBoost asli:
 * tiap langkah kecil dicoba, lalu diurutkan dari yang paling menaikkan nilai.
 */

import type { Student } from "./features";
import { fmt } from "./content";

export type Predict = (s: Student) => number;

export function kekuatan(s: Student): string[] {
  const out: string[] = [];
  if (s.Attendance >= 90) out.push("Kehadiran kamu top, di atas 90%.");
  if (s.Previous_GPA >= 3.5) out.push("Riwayat akademikmu kuat.");
  if (s.Sleep_Hours >= 7) out.push("Tidurmu cukup, otak sempat istirahat.");
  if (s.Tutoring_Sessions_Per_Week >= 2) out.push("Rajin cari bantuan belajar.");
  if (s.Hours_Studied / (s.Stress_Level + 1) >= 1) out.push("Cara belajarmu efisien.");
  if (s.Diet_Quality === "Good") out.push("Pola makanmu sehat.");
  if (!out.length) out.push("Belum ada yang menonjol, artinya ruang naiknya luas banget.");
  return out.slice(0, 4);
}

export interface Saran {
  judul: string;
  isi: string;
  gain: number;
}

interface Kandidat {
  judul: string;
  isi: string;
  ubah: (s: Student) => Student | null;
}

const kandidat: Kandidat[] = [
  { judul: "Tambah jam belajar 1 jam per hari", isi: "Naikkan pelan-pelan, mulai 30 menit dulu juga cukup.", ubah: (s) => (s.Hours_Studied < 11 ? { ...s, Hours_Studied: s.Hours_Studied + 1 } : null) },
  { judul: "Ikut satu sesi les atau belajar kelompok lagi", isi: "Sesi les termasuk faktor paling berpengaruh di model.", ubah: (s) => (s.Tutoring_Sessions_Per_Week < 5 ? { ...s, Tutoring_Sessions_Per_Week: s.Tutoring_Sessions_Per_Week + 1 } : null) },
  { judul: "Turunkan stres sekitar 2 poin", isi: "Coba jeda 5 menit tiap 25 menit belajar, atau olahraga ringan.", ubah: (s) => (s.Stress_Level > 3 ? { ...s, Stress_Level: Math.max(1, s.Stress_Level - 2) } : null) },
  { judul: "Latihan soal biar kecemasan ujian turun", isi: "Simulasi ujian bikin rasa cemas berkurang.", ubah: (s) => (s.Exam_Anxiety_Score > 3 ? { ...s, Exam_Anxiety_Score: Math.max(1, s.Exam_Anxiety_Score - 2) } : null) },
  { judul: "Kurangi screen time non-belajar 1 jam", isi: "Pasang batas waktu buat media sosial dan game.", ubah: (s) => (s.Screen_Time > 1.5 ? { ...s, Screen_Time: s.Screen_Time - 1 } : null) },
  { judul: "Tidur 7 sampai 8 jam", isi: "Kurang tidur bikin materi susah nempel.", ubah: (s) => (s.Sleep_Hours < 7 ? { ...s, Sleep_Hours: 7.5 } : null) },
  { judul: "Datang ke kelas lebih sering", isi: "Mulai dari kelas yang paling susah buatmu.", ubah: (s) => (s.Attendance < 90 ? { ...s, Attendance: Math.min(100, s.Attendance + 8) } : null) },
  { judul: "Perbaiki pola makan", isi: "Makan lebih teratur ikut menaikkan nilai tengah mahasiswa di data.", ubah: (s) => (s.Diet_Quality === "Poor" ? { ...s, Diet_Quality: "Average" } : s.Diet_Quality === "Average" ? { ...s, Diet_Quality: "Good" } : null) },
];

export function saranTeratas(s: Student, predict: Predict, n = 4): Saran[] {
  const base = predict(s);
  const hasil: Saran[] = [];
  for (const k of kandidat) {
    const next = k.ubah(s);
    if (!next) continue;
    const gain = predict(next) - base;
    if (gain >= 0.3) hasil.push({ judul: k.judul, isi: `${k.isi} Perkiraan: +${fmt(gain, 1)} poin.`, gain });
  }
  hasil.sort((a, b) => b.gain - a.gain);
  return hasil.slice(0, n);
}
