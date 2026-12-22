import type { Metadata } from "next";
import { Suspense } from "react";
import { ZodiacView } from "@/components/bazi/ZodiacView";

export const metadata: Metadata = { title: "Zodiac" };

export default function ZodiacPage() {
  return <Suspense fallback={null}><ZodiacView /></Suspense>;
}
