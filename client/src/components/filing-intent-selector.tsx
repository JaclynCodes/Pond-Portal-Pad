import { Sprout, Archive, Heart, Sparkles, Eye, Trash2, Star, HelpCircle, FileQuestion, Clock, Recycle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface FilingIntentSelectorProps {
  value: string;
  onChange: (value: string) => void;
  size?: "sm" | "default";
}

const filingIntents = [
  {
    value: "seed",
    label: "Seed",
    description: "New growth potential",
    icon: Sprout,
    color: "bg-emerald-100 text-emerald-800 border-emerald-200"
  },
  {
    value: "preserve",
    label: "Preserve",
    description: "Keep safe and cherished",
    icon: Heart,
    color: "bg-rose-100 text-rose-800 border-rose-200"
  },
  {
    value: "ripple-downstream",
    label: "Ripple",
    description: "Share and spread",
    icon: Sparkles,
    color: "bg-blue-100 text-blue-800 border-blue-200"
  },
  {
    value: "bless",
    label: "Bless",
    description: "Gratitude and completion",
    icon: Star,
    color: "bg-amber-100 text-amber-800 border-amber-200"
  },
  {
    value: "archive",
    label: "Archive",
    description: "Store for future reference",
    icon: Archive,
    color: "bg-slate-100 text-slate-800 border-slate-200"
  },
  {
    value: "compost",
    label: "Compost",
    description: "Transform and recycle",
    icon: Recycle,
    color: "bg-green-100 text-green-800 border-green-200"
  },
  {
    value: "shimmer-unfiled",
    label: "Unfiled",
    description: "Awaiting care and attention",
    icon: FileQuestion,
    color: "bg-purple-100 text-purple-800 border-purple-200"
  },
  {
    value: "forget-me-not",
    label: "Remember",
    description: "Never let drift away",
    icon: Clock,
    color: "bg-indigo-100 text-indigo-800 border-indigo-200"
  }
];

export default function FilingIntentSelector({ value, onChange, size = "default" }: FilingIntentSelectorProps) {
  const selectedIntent = filingIntents.find(intent => intent.value === value);

  if (size === "sm" && selectedIntent) {
    const Icon = selectedIntent.icon;
    return (
      <Badge className="bg-gradient-to-r from-slate-800 to-slate-700 text-cyan-300 border border-cyan-400/50 flex items-center space-x-1 px-2 py-1 font-mono">
        <Icon className="h-3 w-3 text-pink-400" />
        <span className="text-xs">{selectedIntent.label}</span>
      </Badge>
    );
  }

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Choose filing intent..." />
      </SelectTrigger>
      <SelectContent>
        {filingIntents.map((intent) => {
          const Icon = intent.icon;
          return (
            <SelectItem key={intent.value} value={intent.value}>
              <div className="flex items-center space-x-2">
                <div className={`p-1 rounded ${intent.color}`}>
                  <Icon className="h-3 w-3" />
                </div>
                <div>
                  <div className="font-medium">{intent.label}</div>
                  <div className="text-xs text-slate-500">{intent.description}</div>
                </div>
              </div>
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}

export { filingIntents };