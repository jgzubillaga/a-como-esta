const words = [
  { word: "ÑEREÑERE", def: "Dinero" },
  { word: "ALCANZAO", def: "Corto de dinero" },
  { word: "AGARRAO", def: "Pichirre" },
  { word: "BOTARATA", def: "Desperdiciar el dinero" },
  { word: "CHUCO", def: "Que no paga" },
  { word: "LECHUO", def: "Persona con mucha suerte" },
  { word: "BORONITA", def: "Cosa poquita" },
  { word: "BOJOTE", def: "Muchos" },
];

export default function Footer() {
  return (
    <footer className="mt-8 pt-6 border-t border-border">
      <h3 className="text-sm font-medium mb-1">Diccionario caroreño — edición económica</h3>
      <p className="text-xs text-muted-foreground mb-4">
        Para entender la brecha en cristiano (bueno, en caroreño)
      </p>
      <div className="space-y-1.5">
        {words.map(({ word, def }) => (
          <div key={word} className="text-xs">
            <span className="font-medium">{word}:</span>{" "}
            <span className="text-muted-foreground">{def}</span>
          </div>
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground mt-5 uppercase tracking-wider">
        Juan Gerardo Zubillaga
      </p>
    </footer>
  );
}