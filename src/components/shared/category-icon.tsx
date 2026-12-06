import {
  Atom,
  BookOpen,
  Briefcase,
  Calculator,
  Code2,
  FlaskConical,
  Globe,
  GraduationCap,
  Languages,
  LineChart,
  Music,
  Palette,
  PenTool,
  Sparkles,
} from "lucide-react";

interface CategoryIconProps {
  icon?: string | null;
  slug?: string;
  className?: string;
}

export function CategoryIcon({ icon, slug, className = "size-5" }: CategoryIconProps) {
  const key = (icon || slug || "").toLowerCase();

  if (key.includes("calc") || key.includes("math")) {
    return <Calculator className={className} aria-hidden="true" />;
  }
  if (key.includes("code") || key.includes("comp") || key.includes("tech") || key.includes("prog")) {
    return <Code2 className={className} aria-hidden="true" />;
  }
  if (key.includes("trans") || key.includes("lang") || key.includes("span") || key.includes("eng")) {
    return <Languages className={className} aria-hidden="true" />;
  }
  if (key.includes("chem") || key.includes("bio")) {
    return <FlaskConical className={className} aria-hidden="true" />;
  }
  if (key.includes("sci") || key.includes("phys")) {
    return <Atom className={className} aria-hidden="true" />;
  }
  if (key.includes("analyt") || key.includes("stat") || key.includes("data") || key.includes("econ")) {
    return <LineChart className={className} aria-hidden="true" />;
  }
  if (key.includes("bus") || key.includes("fin")) {
    return <Briefcase className={className} aria-hidden="true" />;
  }
  if (key.includes("pal") || key.includes("art") || key.includes("design")) {
    return <Palette className={className} aria-hidden="true" />;
  }
  if (key.includes("writ") || key.includes("pen") || key.includes("lit")) {
    return <PenTool className={className} aria-hidden="true" />;
  }
  if (key.includes("mus")) {
    return <Music className={className} aria-hidden="true" />;
  }
  if (key.includes("geo") || key.includes("hist") || key.includes("globe")) {
    return <Globe className={className} aria-hidden="true" />;
  }
  if (key.includes("spark")) {
    return <Sparkles className={className} aria-hidden="true" />;
  }
  if (key.includes("school")) {
    return <GraduationCap className={className} aria-hidden="true" />;
  }

  return <BookOpen className={className} aria-hidden="true" />;
}
