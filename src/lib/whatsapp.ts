import type { OrderMode } from "@/types/database";

export interface WhatsAppOrderParams {
  phoneDigits: string;
  orderId: string;
  vehicleName: string;
  engineLabel: string;
  engineCode: string;
  oilName: string;
  saeViscosity: string;
  quantitySummary: string;
  totalPriceAzn: number;
  sellerName: string;
  mode: OrderMode;
  customerPhone: string;
}

export function sanitizePhoneDigits(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function buildWhatsAppOrderMessage(params: WhatsAppOrderParams): string {
  const modeLabel =
    params.mode === "delivery"
      ? "Çatdırılma"
      : "Yağdəyişmə servisində qeydiyyat";

  return [
    "Salam, AutoOil AZ üzərindən yağ sifarişi vermək istəyirəm:",
    `Sorğu №: ${params.orderId}`,
    `Avtomobil: ${params.vehicleName}`,
    `Mühərrik: ${params.engineLabel} (${params.engineCode})`,
    `Yağ: ${params.oilName} (${params.saeViscosity})`,
    `Qablaşdırma: ${params.quantitySummary}`,
    `Təxmini qiymət: ${params.totalPriceAzn.toFixed(2)} AZN`,
    `Satıcı: ${params.sellerName}`,
    `Xidmət növü: ${modeLabel}`,
    `Əlaqə nömrəsi: ${params.customerPhone}`,
  ].join("\n");
}

export function buildWhatsAppOrderUrl(params: WhatsAppOrderParams): string {
  const recipient = sanitizePhoneDigits(params.phoneDigits);
  const text = encodeURIComponent(buildWhatsAppOrderMessage(params));
  return `https://wa.me/${recipient}?text=${text}`;
}

export function buildWhatsAppInquiryUrl(phoneDigits: string, message: string): string {
  const recipient = sanitizePhoneDigits(phoneDigits);
  return `https://wa.me/${recipient}?text=${encodeURIComponent(message)}`;
}
