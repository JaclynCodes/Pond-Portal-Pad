import { Sprout, Dot, Flower, TreePine, Wind, Archive } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface GrowthStageIndicatorProps {
  stage: string;
  size?: "sm" | "default";
}

const growthStages = [
  {
    value: "pre-seed",
    label: "Pre-seed",
    icon: Sprout,
    color: "bg-slate-100 text-slate-600 border-slate-200"
  },
  {
    value: "bud",
    label: "Bud",
    icon: Dot,
    color: "bg-green-100 text-green-700 border-green-200"
  },
  {
    value: "bloom",
    label: "Bloom",
    icon: Flower,
    color: "bg-pink-100 text-pink-700 border-pink-200"
  },
  {
    value: "drift",
    label: "Drift",
    icon: Wind,
    color: "bg-amber-100 text-amber-700 border-amber-200"
  },
  {
    value: "trace",
    label: "Trace",
    icon: Archive,
    color: "bg-purple-100 text-purple-700 border-purple-200"
  }
];

export default function GrowthStageIndicator({ stage, size = "default" }: GrowthStageIndicatorProps) {
  const stageData = growthStages.find(s => s.value === stage) || growthStages[0];
  const Icon = stageData.icon;

  return (
    <Badge className={`bg-gradient-to-r from-slate-800 to-slate-700 text-yellow-300 border border-yellow-400/50 flex items-center space-x-1 ${size === "sm" ? "px-1 py-0.5" : "px-2 py-1"} font-mono`}>
      <Icon className={`${size === "sm" ? "h-2.5 w-2.5" : "h-3 w-3"} text-purple-400`} />
      <span className={size === "sm" ? "text-xs" : "text-xs"}>{stageData.label}</span>
    </Badge>
  );
}

export { growthStages };