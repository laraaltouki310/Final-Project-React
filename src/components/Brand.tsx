import { Leaf } from "lucide-react";
import { Link } from "react-router-dom";

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className={`inline-flex items-center gap-2.5 ${light ? "text-white" : "text-forest dark:text-cream"}`}>
      <span className="brand-mark"><Leaf size={22} strokeWidth={2.2} /></span>
      <span>
        <span className="block text-xl font-bold leading-5">نماء</span>
        <span className={`text-[10px] tracking-wide ${light ? "text-white/65" : "text-ink-muted dark:text-white/55"}`}>أموالك تنمو بوعي</span>
      </span>
    </Link>
  );
}
