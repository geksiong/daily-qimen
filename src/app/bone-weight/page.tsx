import type { Metadata } from "next";
import { BoneWeightView } from "@/components/boneWeight/BoneWeightView";

export const metadata: Metadata = { title: "Bone Weight" };

export default function BoneWeightPage() {
  return <BoneWeightView />;
}
