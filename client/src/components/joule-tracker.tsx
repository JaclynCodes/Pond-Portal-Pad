import { useState, useEffect } from "react";
import { Zap, Heart, Leaf } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Task, Note, Goal } from "@shared/schema";

export default function JouleTracker() {
  const [totalJoules, setTotalJoules] = useState(0);
  const [careDeficit, setCareDeficit] = useState(0);
  const [wellBeingScore, setWellBeingScore] = useState(85);

  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const { data: notes = [] } = useQuery<Note[]>({
    queryKey: ["/api/notes"],
  });

  const { data: goals = [] } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  useEffect(() => {
    // Calculate total joules from completed tasks and notes
    const completedTaskJoules = tasks
      .filter(task => task.completed)
      .reduce((sum, task) => sum + (task.jouleValue || 1), 0);
    
    const noteJoules = notes
      .filter(note => note.filingIntent === 'bless')
      .reduce((sum, note) => sum + (note.jouleValue || 1), 0);

    const totalJouleFlow = completedTaskJoules + noteJoules;
    setTotalJoules(totalJouleFlow);

    // Calculate care deficit from overdue/drift stage items
    const overdueItems = tasks.filter(task => 
      !task.completed && task.growthStage === 'drift'
    ).length;
    
    const unfiledItems = [...tasks, ...notes].filter(item => 
      item.filingIntent === 'shimmer-unfiled'
    ).length;

    setCareDeficit(overdueItems + unfiledItems);
  }, [tasks, notes]);

  const getJouleColor = (joules: number) => {
    if (joules >= 20) return "text-emerald-600";
    if (joules >= 10) return "text-blue-600";
    if (joules >= 5) return "text-amber-600";
    return "text-slate-600";
  };

  const getCareDeficitColor = (deficit: number) => {
    if (deficit === 0) return "text-emerald-600";
    if (deficit <= 3) return "text-amber-600";
    return "text-red-600";
  };

  return (
    <Card className="bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800 border-2 border-cyan-400 hologram cute-cyber">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold text-cyan-300 flex items-center font-mono">
          <Zap className="text-yellow-400 mr-2 h-5 w-5 animate-pulse" />
          <span className="neon-text text-base">ENERGY.CORE</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Total Joules */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Leaf className="h-4 w-4 text-emerald-400" />
            <span className="text-sm font-medium text-cyan-300 font-mono">&gt; care.energy()</span>
          </div>
          <span className={`font-bold font-mono ${getJouleColor(totalJoules)} text-lg`}>
            {totalJoules}j
          </span>
        </div>

        {/* Care Deficit */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Heart className="h-4 w-4 text-pink-500" />
            <span className="text-sm font-medium text-slate-700">Care Deficit</span>
          </div>
          <span className={`font-bold ${getCareDeficitColor(careDeficit)}`}>
            {careDeficit === 0 ? "Harmonious" : `${careDeficit} items`}
          </span>
        </div>

        {/* Well-being Score */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-slate-700">Well-being Flow</span>
            <span className="text-sm font-bold text-slate-900">{wellBeingScore}%</span>
          </div>
          <Progress 
            value={wellBeingScore} 
            className="w-full h-2 bg-slate-200"
          />
        </div>

        {/* Pond Wisdom */}
        <div className="mt-4 p-3 bg-white/50 rounded-lg border border-blue-200">
          <p className="text-xs text-slate-600 italic">
            {careDeficit === 0 
              ? "Your pondspace flows with gentle harmony. Each completed task ripples through your digital garden."
              : careDeficit <= 3
              ? "A few fragments drift in the current. Consider blessing or archiving to restore flow."
              : "Your pond shows signs of conceptual dissonance. Time for some care-based filing ritual."
            }
          </p>
        </div>
      </CardContent>
    </Card>
  );
}