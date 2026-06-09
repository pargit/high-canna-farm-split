"use client";

import { Clock, MapPin, Phone, MessageCircle } from "lucide-react";
import type { Business } from "@/lib/types";
import { useI18n } from "@/lib/i18n/context";
import { localizedText } from "@/lib/format";

// Store metadata row (PRD-addons §2.3): hours, location, phone, and a direct
// WhatsApp deep-link shortcut to the business account.
export function StoreMetadata({ business }: { business: Business }) {
  const { t, locale } = useI18n();
  const location = localizedText(
    business.location_text,
    business.location_text_he,
    business.location_text_th,
    locale,
  );
  return (
    <div className="flex flex-col gap-2 px-4 py-3 text-sm text-gray-600">
      <div className="flex items-center gap-2">
        <Clock size={16} className="shrink-0 text-gray-400" />
        <span>{business.working_hours}</span>
      </div>
      <div className="flex items-center gap-2">
        <MapPin size={16} className="shrink-0 text-gray-400" />
        <span>{location}</span>
      </div>
      <div className="flex items-center gap-4">
        <a href={`tel:${business.phone_number}`} className="flex items-center gap-2">
          <Phone size={16} className="shrink-0 text-gray-400" />
          <span>{business.phone_number}</span>
        </a>
        <a
          href={`https://wa.me/${business.whatsapp_number}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 font-medium text-whatsapp-green"
        >
          <MessageCircle size={16} className="shrink-0" />
          <span>{t("chat")}</span>
        </a>
      </div>
    </div>
  );
}
