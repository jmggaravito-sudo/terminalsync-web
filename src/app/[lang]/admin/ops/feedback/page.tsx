import type { Metadata } from "next";
import { FeedbackInbox } from "./FeedbackInbox";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === "es" ? "Admin · Feedback" : "Admin · Feedback",
    robots: { index: false },
  };
}

export default async function FeedbackInboxPage({ params }: Props) {
  const { lang } = await params;
  return <FeedbackInbox lang={lang} />;
}
