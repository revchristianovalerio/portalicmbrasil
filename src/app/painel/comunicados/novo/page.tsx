import { requireNational } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/admin/ui";
import { CommuniqueForm } from "@/components/admin/CommuniqueForm";

export const metadata = { title: "Novo comunicado" };

export default async function Novo() {
  await requireNational();
  const supabase = await createClient();
  const { data } = await supabase.from("churches").select("id, name").order("name");
  return (
    <>
      <PageTitle title="Novo comunicado" />
      <CommuniqueForm churches={data ?? []} targets={[]} />
    </>
  );
}
