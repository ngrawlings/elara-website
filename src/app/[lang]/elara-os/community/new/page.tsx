import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TopicForm } from "@/components/community/Forms";
import { ForumBar } from "@/components/community/ForumUi";
import { PageHeader } from "@/components/os/PageHeader";
import { getLang, lp } from "@/i18n/config";
import { currentUser } from "@/lib/forum/auth";
import { CATEGORIES } from "@/lib/forum/categories";
import { APPROVAL_THRESHOLD, needsApproval } from "@/lib/forum/store";
import { BASE, communityCopy } from "../copy";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ category?: string }> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const lang = await getLang(params);
  return { title: communityCopy[lang].pages.newTitle, robots: { index: false } };
}

export default async function NewTopicPage({ params, searchParams }: Props) {
  const lang = await getLang(params);
  const t = communityCopy[lang];
  const user = await currentUser();
  if (!user) redirect(lp(lang, `${BASE}/login?next=${encodeURIComponent(`${BASE}/new`)}`));
  const category = (await searchParams).category;
  return (
    <>
      <PageHeader eyebrow={t.title} title={t.pages.newTitle} lede={needsApproval(user) ? t.firstPosts(APPROVAL_THRESHOLD) : undefined} />
      <ForumBar lang={lang} user={user} />
      <TopicForm lang={lang} categories={CATEGORIES.map((c) => ({ slug: c.slug, name: c.name[lang] }))} category={category} canPoll={user.role === "admin"} />
    </>
  );
}
