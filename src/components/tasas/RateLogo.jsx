import { Banknote } from "lucide-react";
import { Image } from "@/components/ui/image";

const LOGOS = {
  bcv: "https://media.base44.com/images/public/6ac0fc28989c2134a557b9fd/67b4d915c_images-removebg-preview.png",
  binance: "https://media.base44.com/images/public/6ac0fc28989c2134a557b9fd/fa8461315_generated_image.png",
};

export default function RateLogo({ type, className = "h-7 w-7" }) {
  if (type === "paralelo") {
    return <Banknote className={`${className} text-muted-foreground`} />;
  }
  const src = LOGOS[type];
  if (!src) return null;
  return (
    <div className={`${className} rounded-md bg-white flex items-center justify-center overflow-hidden shrink-0`}>
      <Image
        src={src}
        alt={`Logo ${type}`}
        className="h-full w-full object-contain"
        fittingType="fit"
      />
    </div>
  );
}