import { Image } from "@/components/ui/image";
import InstallButton from "./InstallButton";

const LOGO_URL =
  "https://media.base44.com/images/public/6ac0fc28989c2134a557b9fd/fd74ab23c_JGZ_LOGO__500_x_500_px_-removebg-preview.ico";

const CARORA_LOGO_URL =
  "https://media.base44.com/images/public/6ac0fc28989c2134a557b9fd/cca5cd333_4.png";

export default function Footer() {
  return (
    <footer className="mt-2 pt-1.5 border-t border-border flex flex-col items-center gap-1">
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 rounded-md overflow-hidden dark:bg-white/90">
          <Image
            src={LOGO_URL}
            alt="JGZ"
            className="h-full w-full object-contain"
          />
        </div>
        <img
          src={CARORA_LOGO_URL}
          alt="Carora"
          className="h-8 w-8 opacity-80 object-contain"
        />
      </div>
      <InstallButton />
    </footer>
  );
}