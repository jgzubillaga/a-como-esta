export function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)")?.matches === true ||
    window.navigator.standalone === true
  );
}

export function detectPlatform() {
  const ua = navigator.userAgent || "";
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isIOS) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}

export function installSteps(platform) {
  if (platform === "ios") {
    return {
      title: "Instalar en iPhone o iPad",
      steps: [
        "Toca el botón Compartir (el cuadro con la flecha hacia arriba).",
        "Elige «Añadir a pantalla de inicio».",
        "Confirma con «Añadir» y abrirá como app, sin navegador.",
      ],
    };
  }
  if (platform === "android") {
    return {
      title: "Instalar en Android o tablet",
      steps: [
        "Abre el menú del navegador (⋮).",
        "Toca «Instalar app» o «Añadir a pantalla de inicio».",
        "Confirma y tendrás el ícono junto a tus apps.",
      ],
    };
  }
  return {
    title: "Instalar en tu computadora",
    steps: [
      "En Chrome o Edge: pulsa el ícono de instalar en la barra de direcciones, o menú ⋮ → «Instalar app».",
      "En Safari: menú Compartir → «Añadir al Dock».",
      "En Firefox: menú → «Añadir a marcadores» para tenerla a un clic.",
    ],
  };
}