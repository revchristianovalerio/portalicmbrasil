import { requireNational } from "@/lib/auth";
import { PageTitle } from "@/components/admin/ui";
import { ChurchForm } from "@/components/admin/ChurchForm";

export const metadata = { title: "Cadastrar igreja" };

export default async function Nova() {
  await requireNational();
  return (
    <>
      <PageTitle title="Cadastrar igreja" subtitle="Depois de salvar, convide a liderança local na aba Equipe." />
      <ChurchForm isNational />
    </>
  );
}
