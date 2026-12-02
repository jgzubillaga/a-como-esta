import { MessageCircle } from "lucide-react";
import { whatsappLink } from "./share";

export default function ShareWhatsAppButton({ text, label = "WhatsApp", className = "" }) {
  return (
    <a
      href={text ? whatsappLink(text) : undefined}
      target="_blank"
      rel="noreferrer"
      aria-disabled={!text}
      className={`flex items-center justify-center gap-1.5 min-h-[44px] px-2 rounded-lg text-xs font-medium transition-colors ${
        text ? "" : "pointer-events-none opacity-40"
      } ${className}`}
    >
      <MessageCircle className="w-3.5 h-3.5" />
      {label}
    </a>
  );
}