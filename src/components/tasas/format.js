const shortDateFmt = new Intl.DateTimeFormat("es-VE", {
  day: "numeric",
  month: "short",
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
  return parseFloat(String(str).replace(",", ".")) || 0;
}