import { requireSession, churchOptions } from "@/lib/auth";
import { PageTitle } from "@/components/admin/ui";
import { EventForm } from "@/components/admin/EventForm";

export const metadata = { title: "Novo evento" };

export default async function Novo() {
  const s = await requireSession();
  return (
    <>
      <PageTitle title="Novo evento" />
      <EventForm churches={await churchOptions(s)} isNational={s.isNational} />
    </>
  );
}
