import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Trash2 } from "lucide-react";
import { requireSession, churchOptions, canEditChurch, isChurchAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle, Flash, StatusPill } from "@/components/admin/ui";
import { PostForm, type PostData } from "@/components/admin/PostForm";
import { deletePost } from "../../actions";
import { STATUS_LABELS, SECTION_PATHS } from "@/lib/constants";

export const metadata = { title: "Editar publicação" };

export default async function Editar({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const s = await requireSession();
  const supabase = await createClient();
  const { data: post } = await supabase.from("posts").select("*").eq("id", id).maybeSingle();
  if (!post || !canEditChurch(s, post.church_id)) notFound();
  const [churches, { data: albums }] = await Promise.all([
    churchOptions(s),
    supabase.from("media_albums").select("id, title, church_id"),
  ]);
  const canDelete = isChurchAdmin(s, post.church_id) || (post.author_id === s.userId && ["draft", "pending"].includes(post.status));
  return (
    <>
      <Flash ok={sp.ok} />
      <PageTitle
        title="Editar publicação"
        subtitle={undefined}
        action={
          <div className="flex items-center gap-3">
            <StatusPill status={post.status} label={STATUS_LABELS[post.status]} />
            <Link href={`${SECTION_PATHS[post.section]}/${post.slug}`} target="_blank" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sand-300 bg-white px-4 text-sm font-semibold">
              <ExternalLink className="h-4 w-4" aria-hidden />{post.status === "published" ? "Ver no portal" : "Pré-visualizar"}
            </Link>
          </div>
        }
      />
      <PostForm post={post as PostData} churches={churches} isNational={s.isNational} albums={albums ?? []} />
      {canDelete && (
        <form action={deletePost} className="mt-10 border-t border-sand-200 pt-6">
          <input type="hidden" name="id" value={post.id} />
          <button className="inline-flex items-center gap-2 text-sm font-semibold text-coral-600 hover:underline"><Trash2 className="h-4 w-4" aria-hidden />Excluir esta publicação definitivamente</button>
        </form>
      )}
    </>
  );
}
