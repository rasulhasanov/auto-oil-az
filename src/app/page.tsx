import { AutoOilApp } from "@/components/AutoOilApp";
import { Header } from "@/components/Header";
import { getDictionary } from "@/i18n";
import { getCatalog } from "@/lib/data/repository";
import { getWhatsAppBusinessPhone } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const dict = getDictionary("az");
  const catalog = await getCatalog();
  const whatsappPhone = getWhatsAppBusinessPhone();

  return (
    <div className="min-h-screen bg-slate-50">
      <Header dict={dict} source={catalog.source} />
      <AutoOilApp catalog={catalog} whatsappPhone={whatsappPhone} />
    </div>
  );
}
