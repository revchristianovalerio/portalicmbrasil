import { PostArticle, postMetadata } from "@/components/site/PostArticle";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return postMetadata("acolhimento", (await params).slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <PostArticle section="acolhimento" slug={(await params).slug} />;
}
