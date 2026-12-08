import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Trash2 } from "lucide-react";
import { requireSession, churchOptions, canEditChurch, isChurchAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle, Flash, StatusPill } from "@/components/admin/ui";
import { EventForm, type EventData } from "@/components/admin/EventForm";
import { deleteEvent } from "../../actions";
import { STATUS_LABELS } from "@/lib/constants";

export const metadata = { title: "Editar evento" };

export default async function Editar({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const s = await requireSession();
  const supabase = await createClient();
  const { data: ev } = await supabase.from("events").select("*").eq("id", id).maybeSingle();
  if (!ev || !canEditChurch(s, ev.church_id)) notFound();
  return (
    <>
      <Flash ok={sp.ok} />
      <PageTitle title="Editar evento" action={
        <div className="flex items-center gap-3">
          <StatusPill status={ev.status} label={STATUS_LABELS[ev.status]} />
          <Link href={`/agenda/${ev.slug}`} target="_blank" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sand-300 bg-white px-4 text-sm font-semibold"><ExternalLink className="h-4 w-4" aria-hidden />Ver no portal</Link>
        </div>
      } />
      <EventForm event={ev as EventData} churches={await churchOptions(s)} isNational={s.isNational} />
      {(isChurchAdmin(s, ev.church_id) || ev.author_id === s.userId) && (
        <form action={deleteEvent} className="mt-10 border-t border-sand-200 pt-6">
          <input type="hidden" name="id" value={ev.id} />
          <button className="inline-flex items-center gap-2 text-sm font-semibold text-coral-600 hover:underline"><Trash2 className="h-4 w-4" aria-hidden />Excluir evento</button>
        </form>
      )}
    </>
  );
}
