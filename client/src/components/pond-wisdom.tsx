import { Leaf, Droplets, Sun } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import type { Task, Note, File } from "@shared/schema";

export default function PondWisdom() {
  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ['/api/tasks'],
  });

  const { data: notes = [] } = useQuery<Note[]>({
    queryKey: ['/api/notes'],
  });

  const { data: files = [] } = useQuery<File[]>({
    queryKey: ['/api/files'],
  });

  // Calculate pond ecosystem health
  const totalItems = tasks.length + notes.length + files.length;
  const unfiledItems = [...tasks, ...notes, ...files].filter(item => 
    item.filingIntent === 'shimmer-unfiled'
  ).length;
  const driftingItems = [...tasks, ...notes].filter(item => 
    item.growthStage === 'drift'
  ).length;
  const blessedItems = [...tasks, ...notes].filter(item => 
    item.filingIntent === 'bless'
  ).length;

  const ecosystemHealth = totalItems > 0 ? 
    Math.max(0, 100 - ((unfiledItems + driftingItems) / totalItems) * 100) : 100;

  const getWisdomMessage = () => {
    if (ecosystemHealth >= 90) {
      return {
        message: "Your digital garden flourishes with intentional care. Each fragment finds its place in the gentle flow of your pondspace.",
        icon: Sun,
        color: "text-emerald-600",
        bgColor: "bg-emerald-50",
        borderColor: "border-emerald-200"
      };
    } else if (ecosystemHealth >= 70) {
      return {
        message: "Your pondspace shows healthy ripples. A few fragments seek their intended filing, creating gentle movement in your digital waters.",
        icon: Droplets,
        color: "text-blue-600",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200"
      };
    } else if (ecosystemHealth >= 50) {
      return {
        message: "Your pond reflects some conceptual dissonance. Consider a care-ritual: blessing completed work and archiving what no longer serves.",
        icon: Leaf,
        color: "text-amber-600",
        bgColor: "bg-amber-50",
        borderColor: "border-amber-200"
      };
    } else {
      return {
        message: "Your digital waters call for deep tending. Many fragments drift unfiled, seeking the warmth of intentional care and purposeful placement.",
        icon: Droplets,
        color: "text-rose-600",
        bgColor: "bg-rose-50",
        borderColor: "border-rose-200"
      };
    }
  };

  const wisdom = getWisdomMessage();
  const Icon = wisdom.icon;

  if (totalItems === 0) {
    return (
      <Card className="bg-gradient-to-br from-slate-50 to-blue-50 border-slate-200">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <div className="p-2 rounded-full bg-slate-100">
              <Sun className="h-4 w-4 text-slate-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-slate-700 italic leading-relaxed">
                "Welcome to your personal pondspace. This isn't just a planner; it's your digital garden, where thoughts grow with care."
              </p>
              <p className="text-xs text-slate-500 mt-2">
                — The waters await your first fragments
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-r from-slate-900 via-purple-900 to-slate-900 border-2 border-yellow-400/70 shadow-2xl hologram cute-cyber">
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <div className="p-2 rounded-full bg-gradient-to-r from-yellow-400/20 to-pink-400/20 border border-yellow-400/50">
            <Icon className={`h-4 w-4 text-yellow-400 animate-pulse`} />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-cyan-300 font-mono">
                &gt; ecosystem.health(): {Math.round(ecosystemHealth)}%
              </span>
              {blessedItems > 0 && (
                <span className="text-xs bg-gradient-to-r from-pink-500/20 to-purple-500/20 text-pink-300 px-2 py-0.5 rounded border border-pink-400/30 font-mono">
                  [{blessedItems}] blessed
                </span>
              )}
            </div>
            <p className="text-sm text-pink-300 italic leading-relaxed font-mono">
              {wisdom.message}
            </p>
            {(unfiledItems > 0 || driftingItems > 0) && (
              <div className="text-xs text-yellow-400 mt-2 space-x-3 font-mono">
                {unfiledItems > 0 && <span>// {unfiledItems} unfiled</span>}
                {driftingItems > 0 && <span>// {driftingItems} drifting</span>}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}