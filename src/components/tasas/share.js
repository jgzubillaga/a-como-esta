import { fmtTime, todayLabel } from "./format";

export function whatsappLink(text) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function withStamp(payload) {
  const now = new Date();
  return {
    ...payload,
    dateLabel: `${todayLabel()} de ${now.getFullYear()}`,
    timeLabel: fmtTime(now.toISOString()),
    fileDate: now.toISOString().slice(0, 10),
  };
}