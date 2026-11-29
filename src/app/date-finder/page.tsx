import type { Metadata } from "next";
import { DateFinderView } from "@/components/dates/DateFinderView";

export const metadata: Metadata = { title: "Date Finder" };

export default function DateFinderPage() {
  return <DateFinderView />;
}
