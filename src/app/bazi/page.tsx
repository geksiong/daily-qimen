import type { Metadata } from "next";
import { BaziView } from "@/components/bazi/BaziView";

export const metadata: Metadata = { title: "BaZi" };

export default function BaziPage() {
  return <BaziView />;
}
