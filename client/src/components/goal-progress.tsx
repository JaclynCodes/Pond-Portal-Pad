import { Target } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import type { Goal } from "@shared/schema";

export default function GoalProgress() {
  const { data: goals = [], isLoading } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900 flex items-center">
            <Target className="text-primary mr-2 h-5 w-5" />
            Goals Progress
          </h3>
          <Skeleton className="h-4 w-16" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-2 w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-900 flex items-center">
          <Target className="text-primary mr-2 h-5 w-5" />
          Goals Progress
        </h3>
        <Button variant="link" className="text-sm text-slate-500 hover:text-slate-700 transition-colors p-0">
          Manage
        </Button>
      </div>
      
      {goals.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-slate-500">No goals set yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {goals.map((goal) => (
            <div key={goal.id}>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-slate-900">{goal.title}</span>
                <span className="text-sm text-slate-500">{goal.progress}%</span>
              </div>
              <Progress 
                value={goal.progress} 
                className="w-full h-2"
                style={{
                  // @ts-ignore
                  '--progress-foreground': goal.color
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
