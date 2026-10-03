import { Image } from "@/components/ui/image";

const LOGO_URL =
  "https://media.base44.com/images/public/6ac0fc28989c2134a557b9fd/b59fd7337_Gemini_Generated_Image_vdtfdrvdtfdrvdtf.jpg";

export default function Footer() {
  return (
    <footer className="mt-8 pt-6 border-t border-border flex items-center justify-center gap-2">
      <div className="h-5 w-5 rounded-md overflow-hidden">
        <Image
          src={LOGO_URL}
          alt="JGZ"
          className="h-full w-full object-contain"
        />
      </div>
      <span className="text-xs text-muted-foreground">
        Hecho por Juan Gerardo Zubillaga
      </span>
    </footer>
  );
}