import { jsPDF } from "jspdf";
import regularTtf from "@/assets/fonts/PlusJakartaSans-Regular.ttf";
import semiBoldTtf from "@/assets/fonts/PlusJakartaSans-SemiBold.ttf";
import boldTtf from "@/assets/fonts/PlusJakartaSans-Bold.ttf";
import { dailyMessage } from "@/lib/dailyMessage";

const PDF_FONT = "PlusJakarta";
const W = 210;
const M = 18;
const inner = W - M * 2;

const APP_LOGO_URL =
  "https://media.base44.com/images/public/6ac0fc28989c2134a557b9fd/b59fd7337_Gemini_Generated_Image_vdtfdrvdtfdrvdtf.jpg";
const CARORA_LOGO_URL =
  "https://media.base44.com/images/public/6ac0fc28989c2134a557b9fd/cca5cd333_4.png";
const JGZ_LOGO_URL =
  "https://media.base44.com/images/public/6ac0fc28989c2134a557b9fd/fd74ab23c_JGZ_LOGO__500_x_500_px_-removebg-preview.ico";

// Identidad cromática: esmeralda, mantequilla, marfil, cacao y borgoña
const EMERALD = [15, 118, 110];
const MARFIL = [245, 240, 232];
const INK = [41, 40, 32];
const HEADING = [80, 55, 37];
const MUTED = [119, 115, 106];
const BORDER = [230, 210, 168];
const PAPER = [255, 255, 255];
const MOSTAZA = [216, 181, 47];
const PETROLEO = [23, 78, 98];
const MANTEQUILLA = [230, 210, 168];

async function loadLogo(url, maxPx = 220) {
  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = url;
    await img.decode();

    // Se incrusta reducido: el tamaño impreso es de pocos milímetros,
    // así el PDF pesa cientos de KB en lugar de varios MB.
    const scale = Math.min(1, maxPx / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, w, h);

    return {
      dataUrl: canvas.toDataURL("image/jpeg", 0.9),
      ratio: img.naturalWidth / img.naturalHeight,
    };
  } catch {
    return null;
  }
}

function toBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

let fontsPromise = null;

function loadPdfFonts() {
  if (!fontsPromise) {
    fontsPromise = Promise.all(
      [regularTtf, semiBoldTtf, boldTtf].map(async (url) => {
        const res = await fetch(url);
        if (!res.ok) throw new Error("No se pudo cargar la fuente del PDF");
        return toBase64(await res.arrayBuffer());
      })
    );
  }
  return fontsPromise;
}

async function prepareDoc(title) {
  const [appLogo, caroraLogo, jgzLogo, fonts] = await Promise.all([
    loadLogo(APP_LOGO_URL, 200),
    loadLogo(CARORA_LOGO_URL, 180),
    loadLogo(JGZ_LOGO_URL, 150),
    loadPdfFonts(),
    document.fonts?.ready,
  ]);

  const [regularBase64, semiBoldBase64, boldBase64] = fonts;

  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  doc.setProperties({ title });

  doc.addFileToVFS("PlusJakartaSans-Regular.ttf", regularBase64);
  doc.addFont("PlusJakartaSans-Regular.ttf", PDF_FONT, "normal");
  doc.addFileToVFS("PlusJakartaSans-SemiBold.ttf", semiBoldBase64);
  doc.addFont("PlusJakartaSans-SemiBold.ttf", PDF_FONT, "normal", "600");
  doc.addFileToVFS("PlusJakartaSans-Bold.ttf", boldBase64);
  doc.addFont("PlusJakartaSans-Bold.ttf", PDF_FONT, "bold");
  doc.setFont(PDF_FONT, "normal");

  return { doc, appLogo, caroraLogo, jgzLogo };
}

function drawHeader(doc, appLogo, subtitle, dateLabel, timeLabel) {
  doc.setFillColor(...MARFIL);
  doc.rect(0, 0, W, 297, "F");
  doc.setFillColor(...EMERALD);
  doc.rect(0, 0, W, 6, "F");
  doc.setFillColor(...MOSTAZA);
  doc.rect(0, 6, W, 1.2, "F");
  if (appLogo) doc.addImage(appLogo.dataUrl, "JPEG", M, 15, 16, 16);

  const textX = appLogo ? M + 21 : M;
  doc.setFont(PDF_FONT, "bold");
  doc.setFontSize(19);
  doc.setTextColor(...HEADING);
  doc.text("¿A cómo está?", textX, 24);

  doc.setFont(PDF_FONT, "normal");
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text(subtitle, textX, 30);

  doc.setFontSize(8);
  doc.text(dateLabel, W - M, 21, { align: "right" });
  doc.text(timeLabel, W - M, 26, { align: "right" });

  doc.setDrawColor(...BORDER);
  doc.line(M, 38, W - M, 38);
}

function drawFooter(doc, caroraLogo, jgzLogo) {
  doc.setDrawColor(...BORDER);
  doc.line(M, 250, W - M, 250);

  const logos = [
    caroraLogo && { ...caroraLogo, h: 13 },
    jgzLogo && { ...jgzLogo, h: 11 },
  ].filter(Boolean);

  if (logos.length) {
    const gap = 9;
    const widths = logos.map((l) => l.h * l.ratio);
    const total = widths.reduce((a, b) => a + b, 0) + gap * (logos.length - 1);
    let x = (W - total) / 2;
    logos.forEach((logo, i) => {
      doc.addImage(logo.dataUrl, "JPEG", x, 255 + (13 - logo.h) / 2, widths[i], logo.h);
      x += widths[i] + gap;
    });
  }

  const { text, source } = dailyMessage();
  doc.setFont(PDF_FONT, "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...PETROLEO);
  doc.text(source ? `${text} — ${source}` : text, W / 2, 277, {
    align: "center",
    maxWidth: inner - 10,
  });
}

function drawDisclaimer(doc) {
  doc.setFont(PDF_FONT, "normal");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text(
    "Documento informativo generado automáticamente. Las tasas pueden variar.",
    W / 2,
    168,
    { align: "center" }
  );
}

export async function buildQuotePdf(quote) {
  const { doc, appLogo, caroraLogo, jgzLogo } = await prepareDoc(
    "Cotización — ¿A cómo está?"
  );

  drawHeader(
    doc,
    appLogo,
    "Cotización de tasa de cambio",
    quote.dateLabel,
    quote.timeLabel
  );

  // Detalle
  doc.setFillColor(...PAPER);
  doc.setDrawColor(...BORDER);
  doc.roundedRect(M, 46, inner, 52, 3, 3, "FD");

  const rows = [
    ["Moneda", quote.currencyLabel],
    ["Tasa aplicada", `${quote.rateLabel} · ${quote.rateDisplay}`],
    ["Monto a convertir", quote.amountDisplay],
  ];

  let rowY = 59;
  for (const [label, value] of rows) {
    doc.setFont(PDF_FONT, "normal");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text(label, M + 8, rowY);

    doc.setFont(PDF_FONT, "bold");
    doc.setFontSize(11);
    doc.setTextColor(...INK);
    doc.text(value, W - M - 8, rowY, { align: "right" });
    rowY += 15;
  }

  // Resultado
  doc.setFillColor(...EMERALD);
  doc.roundedRect(M, 108, inner, 46, 4, 4, "F");

  doc.setFont(PDF_FONT, "normal");
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text("RESULTADO", M + 10, 119);

  let size = 26;
  doc.setFont(PDF_FONT, "bold");
  doc.setFontSize(size);
  while (doc.getTextWidth(quote.resultDisplay) > inner - 20 && size > 12) {
    size -= 2;
    doc.setFontSize(size);
  }
  doc.text(quote.resultDisplay, M + 10, 133);

  doc.setFont(PDF_FONT, "normal");
  doc.setFontSize(9);
  doc.setTextColor(...MANTEQUILLA);
  doc.text(quote.formula, M + 10, 146, { maxWidth: inner - 20 });

  drawDisclaimer(doc);
  drawFooter(doc, caroraLogo, jgzLogo);

  return doc;
}

export async function buildRatesPdf(rates) {
  const { doc, appLogo, caroraLogo, jgzLogo } = await prepareDoc(
    "Tasas del día — ¿A cómo está?"
  );

  drawHeader(doc, appLogo, "Cotizaciones del día", rates.dateLabel, rates.timeLabel);

  const rows = rates.rows || [];
  const cardH = rows.length * 17 + 8;

  doc.setFillColor(...PAPER);
  doc.setDrawColor(...BORDER);
  doc.roundedRect(M, 46, inner, cardH, 3, 3, "FD");

  let y = 58;
  rows.forEach((row, i) => {
    if (i > 0) {
      doc.setDrawColor(...BORDER);
      doc.line(M + 8, y - 9, W - M - 8, y - 9);
    }

    doc.setFont(PDF_FONT, "bold");
    doc.setFontSize(10);
    doc.setTextColor(...INK);
    doc.text(row.label, M + 8, y);

    doc.setFontSize(12);
    doc.text(row.value, W - M - 8, y, { align: "right" });

    if (row.sub) {
      doc.setFont(PDF_FONT, "normal");
      doc.setFontSize(8);
      doc.setTextColor(...MUTED);
      doc.text(row.sub, M + 8, y + 5);
    }

    y += 17;
  });

  if (rates.note) {
    doc.setFont(PDF_FONT, "normal");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text(rates.note, M, 46 + cardH + 10);
  }

  drawDisclaimer(doc);
  drawFooter(doc, caroraLogo, jgzLogo);

  return doc;
}

async function shareDoc(doc, fileName, title) {
  const blob = doc.output("blob");
  const file = new File([blob], fileName, { type: "application/pdf" });

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return "shared";
    } catch (err) {
      if (err?.name === "AbortError") return "cancelled";
    }
  }

  doc.save(fileName);
  return "fallback";
}

export async function sendQuotePdf(quote) {
  const doc = await buildQuotePdf(quote);
  return shareDoc(
    doc,
    `Cotizacion-${quote.fileDate}.pdf`,
    "Cotización — ¿A cómo está?"
  );
}

export async function sendRatesPdf(rates) {
  const doc = await buildRatesPdf(rates);
  return shareDoc(doc, `Tasas-${rates.fileDate}.pdf`, "Tasas del día — ¿A cómo está?");
}