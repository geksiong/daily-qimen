import type { Metadata } from "next";
import { Suspense } from "react";
import { AnnualForecastView } from "@/components/bazi/AnnualForecastView";

export const metadata: Metadata = { title: "Annual forecast" };

export default function AnnualForecastPage() {
  return <Suspense fallback={null}><AnnualForecastView /></Suspense>;
}
