"use client";

/**
 * State bersama antar halaman: jawaban form, hasil terbaru, dan riwayat
 * (disimpan di localStorage browser, tidak dikirim ke server mana pun).
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { DEFAULT_ANSWERS } from "./content";
import type { Student } from "./features";
import { useModel, type UseModel } from "./useModel";

export interface Entry {
  id: number;
  ts: number;
  score: number;
  student: Student;
}

interface Ctx {
  model: UseModel;
  answers: Student;
  setAnswer: <K extends keyof Student>(key: K, value: Student[K]) => void;
  history: Entry[];
  latest: Entry | null;
  /** true tepat setelah prediksi baru, supaya halaman Hasil memutar animasi "Kopi lagi ngitung". */
  fresh: boolean;
  ackFresh: () => void;
  runPrediction: () => Entry | null;
  clearHistory: () => void;
  loaded: boolean;
}

const AppCtx = createContext<Ctx | null>(null);
const KEY = "gradeowl:riwayat:v1";

export function AppProvider({ children }: { children: ReactNode }) {
  const model = useModel();
  const [answers, setAnswers] = useState<Student>(DEFAULT_ANSWERS);
  const [history, setHistory] = useState<Entry[]>([]);
  const [fresh, setFresh] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Entry[];
        if (Array.isArray(parsed)) {
          setHistory(parsed);
          if (parsed[0]) setAnswers(parsed[0].student);
        }
      }
    } catch {
      /* localStorage tidak tersedia: riwayat hanya hidup selama tab terbuka */
    }
    setLoaded(true);
  }, []);

  const persist = useCallback((next: Entry[]) => {
    setHistory(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* abaikan */
    }
  }, []);

  const setAnswer = useCallback(<K extends keyof Student>(key: K, value: Student[K]) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }, []);

  const runPrediction = useCallback((): Entry | null => {
    if (model.status !== "ready") return null;
    const raw = model.predictScore(answers);
    const score = Math.max(0, Math.min(100, Math.round(raw * 10) / 10));
    const entry: Entry = { id: (history[0]?.id ?? 0) + 1, ts: Date.now(), score, student: answers };
    persist([entry, ...history].slice(0, 30));
    setFresh(true);
    return entry;
  }, [model, answers, history, persist]);

  const ackFresh = useCallback(() => setFresh(false), []);
  const clearHistory = useCallback(() => persist([]), [persist]);

  const value = useMemo<Ctx>(
    () => ({ model, answers, setAnswer, history, latest: history[0] ?? null, fresh, ackFresh, runPrediction, clearHistory, loaded }),
    [model, answers, setAnswer, history, fresh, ackFresh, runPrediction, clearHistory, loaded],
  );
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp(): Ctx {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useApp harus dipakai di dalam AppProvider");
  return ctx;
}
