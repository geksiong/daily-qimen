import type { Metadata } from "next";
import { QimenView } from "@/components/qimen/QimenView";

export const metadata: Metadata = { title: "Qimen" };

export default function QimenPage() {
  return <QimenView />;
}
