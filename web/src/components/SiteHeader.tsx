"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Kopi } from "./Kopi";

/** Tiga kelompok menu. Garis pemisah tipis hanya ada di antara kelompok. */
const NAV_GROUPS = [
  [{ href: "/", label: "Mulai" }],
  [
    { href: "/prediksi", label: "Prediksi" },
    { href: "/hasil", label: "Hasil" },
    { href: "/riwayat", label: "Riwayat" },
  ],
  [
    { href: "/insight", label: "Insight data" },
    { href: "/kamus", label: "Kamus istilah" },
    { href: "/tentang-model", label: "Tentang model" },
  ],
];

export function SiteHeader() {
  const path = (usePathname() || "/").replace(/\/$/, "") || "/";
  const clipRef = useRef<HTMLElement>(null);
  const [hasMore, setHasMore] = useState(false);
  const [hasLess, setHasLess] = useState(false);

  // Gradasi di tepi kanan (dan kiri) hanya tampil selama masih ada menu di sisi itu.
  useEffect(() => {
    const clip = clipRef.current;
    if (!clip) return;
    // Toleransi 2px karena scrollLeft bisa pecahan dan scrollWidth dibulatkan.
    const update = () => {
      setHasMore(clip.scrollWidth - clip.clientWidth - clip.scrollLeft > 2);
      setHasLess(clip.scrollLeft > 2);
    };
    update();
    clip.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(clip);
    if (clip.firstElementChild) ro.observe(clip.firstElementChild);
    return () => {
      clip.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, []);

  // Saat halaman dibuka (atau pindah halaman), geser baris seperlunya supaya menu aktif
  // terlihat utuh di luar area gradasi. Kalau sudah terlihat, baris tidak digeser.
  useEffect(() => {
    let cancelled = false;
    const reveal = () => {
      const clip = clipRef.current;
      const active = clip?.querySelector<HTMLElement>(".nav-link.is-active");
      if (cancelled || !clip || !active || clip.scrollWidth <= clip.clientWidth) return;
      const c = clip.getBoundingClientRect();
      const a = active.getBoundingClientRect();
      const fade = 40;
      if (a.right > c.right - fade) clip.scrollLeft += a.right - (c.right - fade);
      else if (a.left < c.left + fade) clip.scrollLeft -= c.left + fade - a.left;
      // Perbarui gradasi sekarang juga, jangan menunggu event scroll dari browser.
      clip.dispatchEvent(new Event("scroll"));
    };
    reveal();
    // Lebar menu berubah setelah font termuat, jadi cek sekali lagi.
    document.fonts?.ready.then(reveal);
    return () => {
      cancelled = true;
    };
  }, [path]);

  return (
    <header className="site-header">
      <Link href="/" className="brand" aria-label="GradeOwl, ke halaman mulai">
        <Kopi mood="hi" size={40} />
        <span className="hand brand-name">GradeOwl</span>
      </Link>
      <div className={`nav-wrap${hasMore ? " has-more" : ""}${hasLess ? " has-less" : ""}`}>
        <nav aria-label="Menu utama" className="nav-clip" ref={clipRef}>
          <div className="nav">
            {NAV_GROUPS.map((group) => (
              <div key={group[0].href} className="nav-group">
                {group.map((n) => (
                  <Link key={n.href} href={n.href} className={`nav-link hand${path === n.href ? " is-active" : ""}`} aria-current={path === n.href ? "page" : undefined}>
                    {n.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
