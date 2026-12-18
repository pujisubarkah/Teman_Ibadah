import React from "react";
import { notFound } from "next/navigation";
import { FALLBACK_SURAHS } from "@/lib/data/surahList";
import SurahDetailLoader from "./SurahDetailLoader";

interface SurahPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return FALLBACK_SURAHS.map((surah) => ({
    id: String(surah.number),
  }));
}

export async function generateMetadata({ params }: SurahPageProps) {
  const { id } = await params;
  const surahNumber = parseInt(id, 10);
  const surah = FALLBACK_SURAHS.find((s) => s.number === surahNumber);

  if (!surah) {
    return { title: "Surah Tidak Ditemukan — Teman Ibadah" };
  }

  return {
    title: `Surah ${surah.englishName} (${surah.name}) — Teman Ibadah`,
    description: `Baca Surah ${surah.englishName} (${surah.englishNameTranslation}) lengkap dengan audio Misyari Rasyid Al-Afasy dan terjemahan bahasa Indonesia.`,
  };
}

export default async function SurahPage({ params }: SurahPageProps) {
  const { id } = await params;
  const surahNumber = parseInt(id, 10);
  const surah = FALLBACK_SURAHS.find((s) => s.number === surahNumber);

  if (!surah) {
    notFound();
  }

  return (
    <SurahDetailLoader
      initialSurah={surah}
      allSurahsList={FALLBACK_SURAHS}
    />
  );
}
