/** Bentuk public/data/eda.json (ditulis scripts/export_web_data.py). */

export interface EdaData {
  summary: { nRows: number; nCols: number; nMissing: number; targetMean: number };
  targetDistribution: { hist: { counts: number[]; edges: number[] } };
  bands: { label: string; count: number; pct: number }[];
  /** Nilai mutlak korelasi. Tanda (+/−) ada di `correlation.matrix`. */
  featureTargetCorrelation: { name: string; value: number }[];
  /** Matriks korelasi Pearson lengkap, bertanda. Baris/kolom mengikuti `columns`. */
  correlation: { columns: string[]; matrix: number[][] };
  featureImportance: { name: string; value: number }[];
  categorical: { name: string; groups: { label: string; median: number; n: number }[] }[];
}
