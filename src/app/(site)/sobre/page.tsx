import { InstitutionalPage } from "@/components/site/InstitutionalPage";

export const metadata = { title: "Quem somos" };
export const dynamic = "force-dynamic";

export default function Sobre() {
  return <InstitutionalPage slug="quem-somos" />;
}
