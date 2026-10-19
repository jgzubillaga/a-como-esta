const shortDateFmt = new Intl.DateTimeFormat("es-VE", {
  day: "numeric",
  month: "short",
});

const dateTimeFmt = new Intl.DateTimeFormat("es-VE", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Caracas",
});

const timeFmt = new Intl.DateTimeFormat("es-VE", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Caracas",
});

export function fmtNum(value, decimals = 2) {
  if (value == null) return "—";
  return new Intl.NumberFormat("es-VE", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function fmtNumUpTo(value, maxDecimals = 4) {
  if (value == null) return "—";
  return new Intl.NumberFormat("es-VE", {
    maximumFractionDigits: maxDecimals,
  }).format(value);
}

export function fmtBs(value) {
  return value != null ? fmtNum(value) + " Bs." : "—";
}

export function fmtFecha(str) {
  if (!str) return "";
  const m = String(str).match(/(\d{4})[-\/](\d{2})[-\/](\d{2})/);
  const n = m ? `${m[1]}-${m[2]}-${m[3]}` : String(str).slice(0, 10);
  const d = new Date(n + "T12:00:00");
  return shortDateFmt.format(d);
}

export function fmtDateTime(iso) {
  if (!iso) return "";
  try {
    return dateTimeFmt.format(new Date(iso));
  } catch {
    return "";
  }
}

export function fmtTime(iso) {
  if (!iso) return "";
  try {
    return timeFmt.format(new Date(iso));
  } catch {
    return "";
  }
}

export function fmtRelative(iso) {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "hace un momento";
  if (mins < 60) return `hace ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `hace ${hrs} h`;
  const days = Math.floor(hrs / 24);
  return `hace ${days} d`;
}

export function fmtPct(value) {
  if (value == null) return "—";
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

export function todayLabel() {
  return new Date()
    .toLocaleDateString("es-VE", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "America/Caracas",
    })
    .replace(/^\w/, (c) => c.toUpperCase());
}

export function parseAmount(str) {
  const s = String(str).trim();
  if (!s) return 0;
  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");
  if (lastComma > lastDot) {
    // Formato venezolano: coma decimal, puntos de miles
    return parseFloat(s.replace(/\./g, "").replace(",", ".")) || 0;
  }
  if (lastDot > lastComma) {
    // Formato inglés: punto decimal, comas de miles
    return parseFloat(s.replace(/,/g, "")) || 0;
  }
  return parseFloat(s) || 0;
}