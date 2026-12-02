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
  return value != null ? "Bs. " + fmtNum(value) : "—";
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

export function todayLabelShort() {
  return new Date().toLocaleDateString("es-VE", {
    day: "numeric",
    month: "long",
    timeZone: "America/Caracas",
  });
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

export function fmtRate(value) {
  if (value == null) return "—";
  return new Intl.NumberFormat("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

// Convierte un monto ya formateado (1.234.567,5) a número real.
export function parseFormattedAmount(display) {
  const s = String(display ?? "")
    .replace(/[^\d,]/g, "")
    .replace(",", ".");
  const n = parseFloat(s);
  return isFinite(n) ? n : 0;
}

// Formatea mientras se escribe: puntos de miles, coma decimal, máximo 2 decimales.
// Devuelve el texto y la posición del cursor para que no salte al escribir.
export function formatAmountTyping(raw, caret) {
  const input = String(raw ?? "");
  const pos = caret == null ? input.length : Math.max(0, Math.min(caret, input.length));
  const before = input.slice(0, pos);
  const digitsBefore = (before.match(/\d/g) || []).length;
  const commaBefore = before.includes(",");
  const decBefore = commaBefore ? (before.split(",")[1] || "").replace(/\D/g, "").length : 0;

  let s = input.replace(/[^\d,]/g, "");
  const firstComma = s.indexOf(",");
  if (firstComma !== -1) {
    s = s.slice(0, firstComma + 1) + s.slice(firstComma + 1).replace(/,/g, "");
  }
  const parts = s.split(",");
  let intRaw = parts[0].replace(/\D/g, "");
  const hasDecimal = parts.length > 1;
  const decimals = hasDecimal ? parts[1].replace(/\D/g, "").slice(0, 2) : "";

  intRaw = intRaw.replace(/^0+(?=\d)/, "");
  if (!intRaw && !hasDecimal) return { value: "", caret: 0 };

  const intFmt = intRaw.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const value = hasDecimal ? `${intFmt || "0"},${decimals}` : intFmt;

  let newCaret;
  if (commaBefore) {
    const ci = value.indexOf(",");
    newCaret = ci === -1 ? value.length : ci + 1 + Math.min(decBefore, decimals.length);
  } else if (digitsBefore === 0) {
    newCaret = 0;
  } else {
    let seen = 0;
    newCaret = value.length;
    for (let i = 0; i < value.length; i++) {
      if (/\d/.test(value[i])) {
        seen++;
        if (seen === digitsBefore) {
          newCaret = i + 1;
          break;
        }
      }
    }
  }

  return { value, caret: newCaret };
}

export function formatAmountInput(raw) {
  const s = String(raw).trim();
  if (!s) return "";

  const cleaned = s.replace(/[^\d.,]/g, "");
  if (!cleaned) return "";

  const commaIdx = cleaned.indexOf(",");
  let intDigits, decDigits = "";
  let hasDecimal = false;

  if (commaIdx !== -1) {
    intDigits = cleaned.substring(0, commaIdx).replace(/[^\d]/g, "");
    decDigits = cleaned.substring(commaIdx + 1).replace(/[^\d]/g, "");
    hasDecimal = true;
  } else {
    const dotCount = (cleaned.match(/\./g) || []).length;
    if (dotCount === 1) {
      const dotIdx = cleaned.indexOf(".");
      const afterDot = cleaned.substring(dotIdx + 1);
      if (afterDot.length <= 2) {
        intDigits = cleaned.substring(0, dotIdx).replace(/[^\d]/g, "");
        decDigits = afterDot.replace(/[^\d]/g, "");
        hasDecimal = true;
      } else {
        intDigits = cleaned.replace(/[^\d]/g, "");
      }
    } else {
      intDigits = cleaned.replace(/[^\d]/g, "");
    }
  }

  intDigits = intDigits.replace(/^0+(?=\d)/, "");
  if (!intDigits) intDigits = "0";

  intDigits = intDigits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  if (hasDecimal) {
    return intDigits + "," + decDigits;
  }
  return intDigits;
}