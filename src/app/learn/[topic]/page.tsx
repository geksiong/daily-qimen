import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LEARN_SLUGS, LearnBody } from "@/components/learn/LearnBody";
import { TopicPage } from "@/components/learn/TopicPage";
import { TOPICS, topicBySlug } from "@/content/learn/topics";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOPICS.map((t) => ({ topic: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[topic]">): Promise<Metadata> {
  const t = topicBySlug((await params).topic);
  return t ? { title: `${t.english} · Learn`, description: t.summary } : {};
}

export default async function LearnTopic({ params }: PageProps<"/learn/[topic]">) {
  const topic = topicBySlug((await params).topic);
  if (!topic || !(LEARN_SLUGS as readonly string[]).includes(topic.slug)) notFound();
  return (
    <TopicPage topic={topic}>
      <LearnBody slug={topic.slug} />
    </TopicPage>
  );
}
