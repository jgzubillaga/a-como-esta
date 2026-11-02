import { jsPDF } from "jspdf";

const APP_LOGO_URL =
  "https://media.base44.com/images/public/6ac0fc28989c2134a557b9fd/b59fd7337_Gemini_Generated_Image_vdtfdrvdtfdrvdtf.jpg";
const CARORA_LOGO_URL =
  "https://media.base44.com/images/public/6ac0fc28989c2134a557b9fd/cca5cd333_4.png";
const JGZ_LOGO_URL =
  "https://media.base44.com/images/public/6ac0fc28989c2134a557b9fd/fd74ab23c_JGZ_LOGO__500_x_500_px_-removebg-preview.ico";

const TEAL = [15, 118, 110];
const INK = [66, 70, 50];
const MUTED = [128, 128, 122];
const BORDER = [229, 229, 224];
const PAPER = [250, 250, 247];

async function loadLogo(url) {
  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    canvas.getContext("2d").drawImage(img, 0, 0);
    return {
      dataUrl: canvas.toDataURL("image/png"),
      ratio: img.naturalWidth / img.naturalHeight,
    };
  } catch {
    return null;
  }
}

export async function buildQuotePdf(quote) {
  const [appLogo, caroraLogo, jgzLogo] = await Promise.all(
    [APP_LOGO_URL, CARORA_LOGO_URL, JGZ_LOGO_URL].map(loadLogo)
  );

  const doc = new jsPDF({ unit: "mm", format: "a4" });
  doc.setProperties({ title: "Cotización — ¿A cómo está?" });

  const W = 210;
  const M = 18;
  const inner = W - M * 2;

  // Encabezado
  if (appLogo) doc.addImage(appLogo.dataUrl, "PNG", M, 15, 16, 16);

  const textX = appLogo ? M + 21 : M;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(19);
  doc.setTextColor(17, 17, 17);
  doc.text("¿A cómo está?", textX, 24);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text("Cotización de tasa de cambio", textX, 30);

  doc.setFontSize(8);
  doc.text(quote.dateLabel, W - M, 21, { align: "right" });
  doc.text(quote.timeLabel, W - M, 26, { align: "right" });

  doc.setDrawColor(...BORDER);
  doc.line(M, 38, W - M, 38);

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
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text(label, M + 8, rowY);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...INK);
    doc.text(value, W - M - 8, rowY, { align: "right" });
    rowY += 15;
  }

  // Resultado
  doc.setFillColor(...TEAL);
  doc.roundedRect(M, 108, inner, 46, 4, 4, "F");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text("RESULTADO", M + 10, 119);

  let size = 26;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(size);
  while (doc.getTextWidth(quote.resultDisplay) > inner - 20 && size > 12) {
    size -= 2;
    doc.setFontSize(size);
  }
  doc.text(quote.resultDisplay, M + 10, 133);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(226, 240, 238);
  doc.text(quote.formula, M + 10, 146, { maxWidth: inner - 20 });

  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text(
    "Documento informativo generado automáticamente. Las tasas pueden variar.",
    W / 2,
    168,
    { align: "center" }
  );

  // Pie con logos de marca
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
      doc.addImage(logo.dataUrl, "PNG", x, 255 + (13 - logo.h) / 2, widths[i], logo.h);
      x += widths[i] + gap;
    });
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text("Hecho por Juan Gerardo Zubillaga", W / 2, 278, { align: "center" });

  return doc;
}

export async function sendQuotePdf(quote) {
  const doc = await buildQuotePdf(quote);
  const fileName = `Cotizacion-${quote.fileDate}.pdf`;
  const blob = doc.output("blob");
  const file = new File([blob], fileName, { type: "application/pdf" });

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: "Cotización — ¿A cómo está?",
        text: quote.shareText,
      });
      return "shared";
    } catch (err) {
      if (err?.name === "AbortError") return "cancelled";
    }
  }

  doc.save(fileName);
  window.open(
    `https://wa.me/?text=${encodeURIComponent(quote.shareText)}`,
    "_blank"
  );
  return "fallback";
}