"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Surah, Ayah } from "@/lib/types";
import { getSurahWithTranslation } from "@/lib/api/quran";
import SurahDetailClient from "./SurahDetailClient";
import { ArrowLeft, RefreshCw, WifiOff } from "lucide-react";

interface SurahDetailLoaderProps {
  initialSurah: Surah;
  allSurahsList: Surah[];
}

const CACHE_PREFIX = "teman_ibadah_surah_v1_";

export default function SurahDetailLoader({
  initialSurah,
  allSurahsList,
}: SurahDetailLoaderProps) {
  const [surah, setSurah] = useState<Surah>(initialSurah);
  const [ayahs, setAyahs] = useState<Ayah[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadSurah = useCallback(async () => {
    setLoading(true);
    setError(null);

    // Try local cache first for fast offline reading on mobile
    try {
      const cached = localStorage.getItem(`${CACHE_PREFIX}${initialSurah.number}`);
      if (cached) {
        const parsed = JSON.parse(cached) as { surah: Surah; ayahs: Ayah[] };
        if (parsed?.ayahs?.length > 0) {
          setSurah(parsed.surah || initialSurah);
          setAyahs(parsed.ayahs);
          setLoading(false);
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }

    try {
      const data = await getSurahWithTranslation(initialSurah.number);
      setSurah(data.surah);
      setAyahs(data.ayahs);
      try {
        localStorage.setItem(
          `${CACHE_PREFIX}${initialSurah.number}`,
          JSON.stringify(data)
        );
      } catch {
        // Ignore storage quota errors
      }
    } catch {
      setError(
        "Gagal memuat ayat surah. Pastikan koneksi internet aktif lalu coba lagi."
      );
    } finally {
      setLoading(false);
    }
  }, [initialSurah]);

  useEffect(() => {
    loadSurah();
  }, [loadSurah]);

  if (ayahs) {
    return (
      <SurahDetailClient
        surah={surah}
        ayahs={ayahs}
        allSurahsList={allSurahsList}
      />
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <Link
          href="/quran"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-emerald-600 bg-white px-3.5 py-2 rounded-xl border border-stone-200 shadow-xs transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Surah</span>
        </Link>
      </div>

      {/* Hero Header Placeholder */}
      <div className="bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-900 rounded-3xl p-6 sm:p-10 text-white text-center shadow-xl">
        <p className="text-xs font-semibold text-emerald-200 uppercase tracking-wider">
          Surah ke-{initialSurah.number} • {initialSurah.numberOfAyahs} Ayat
        </p>
        <h1 className="font-arabic text-4xl sm:text-5xl font-bold mt-2">
          {initialSurah.name}
        </h1>
        <p className="text-lg font-bold mt-1">{initialSurah.englishName}</p>
        <p className="text-xs text-emerald-100/80">
          {initialSurah.englishNameTranslation}
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-6 border border-stone-200/80 animate-pulse space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-full bg-stone-200" />
                <div className="h-4 w-24 bg-stone-200 rounded" />
              </div>
              <div className="h-8 w-4/5 ml-auto bg-stone-200 rounded" />
              <div className="h-4 w-3/4 bg-stone-100 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-10 text-center border border-stone-200 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
            <WifiOff className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h2 className="font-bold text-slate-800 text-lg">
              Tidak Dapat Memuat Ayat
            </h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">{error}</p>
          </div>
          <button
            onClick={loadSurah}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Coba Lagi
          </button>
        </div>
      )}
    </div>
  );
}
