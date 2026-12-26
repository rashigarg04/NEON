import {
  Armchair,
  Car,
  Cog,
  Cpu,
  FlaskConical,
  HardHat,
  Layers,
  Package,
  ShieldCheck,
  Ship,
  Shirt,
  ShoppingBag,
  Sprout,
  Stethoscope,
  Sun,
  UtensilsCrossed,
} from 'lucide-react';

const ICON_MAP = {
  Cog,
  Cpu,
  Sprout,
  UtensilsCrossed,
  Stethoscope,
  Car,
  FlaskConical,
  Layers,
  Shirt,
  Armchair,
  HardHat,
  Package,
  ShoppingBag,
  Sun,
  ShieldCheck,
  Ship,
};

function CategoryIcon({ name, className = 'h-6 w-6' }) {
  const Icon = ICON_MAP[name] || Package;
  return <Icon className={className} />;
}

export default CategoryIcon;
