import { useState } from "react";
import { StickyNote, Sparkles, Heart } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import FilingIntentSelector from "./filing-intent-selector";
import GrowthStageIndicator from "./growth-stage-indicator";
import type { Note } from "@shared/schema";

interface QuickNotesProps {
  searchQuery: string;
}

export default function QuickNotes({ searchQuery }: QuickNotesProps) {
  const [newNote, setNewNote] = useState("");
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: notes = [], isLoading } = useQuery<Note[]>({
    queryKey: ["/api/notes"],
  });

  const createNoteMutation = useMutation({
    mutationFn: async (data: { content: string; color: string; createdAt: string }) => {
      return await apiRequest("POST", "/api/notes", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
      setNewNote("");
      toast({ title: "Note created successfully" });
    },
  });

  const filteredNotes = notes.filter(note =>
    note.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const recentNotes = filteredNotes.slice(0, 2);

  const getColorClass = (color: string) => {
    switch (color) {
      case 'yellow': return 'bg-yellow-50 border-l-4 border-yellow-400';
      case 'blue': return 'bg-blue-50 border-l-4 border-blue-400';
      case 'green': return 'bg-green-50 border-l-4 border-green-400';
      case 'pink': return 'bg-pink-50 border-l-4 border-pink-400';
      default: return 'bg-yellow-50 border-l-4 border-yellow-400';
    }
  };

  // Check if note is blessed (high care value)
  const isBlessedNote = (note: Note) => {
    return note.filingIntent === 'bless';
  };

  // Check if note needs care attention
  const needsCareAttention = (note: Note) => {
    return note.filingIntent === 'shimmer-unfiled' || note.growthStage === 'drift';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));
    
    if (diffHours < 1) {
      return 'Just now';
    } else if (diffHours < 24) {
      return `${diffHours} hours ago`;
    } else if (diffHours < 48) {
      return 'Yesterday';
    } else {
      return `${Math.ceil(diffHours / 24)} days ago`;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newNote.trim()) {
      createNoteMutation.mutate({
        content: newNote.trim(),
        color: 'yellow',
        createdAt: new Date().toISOString(),
        growthStage: 'pre-seed',
        filingIntent: 'shimmer-unfiled',
        jouleValue: 1
      });
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900 flex items-center">
            <StickyNote className="text-primary mr-2 h-5 w-5" />
            Quick Notes
          </h3>
          <Skeleton className="h-4 w-16" />
        </div>
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800 rounded-xl shadow-2xl border-2 border-cyan-500/50 p-6 hologram cute-cyber">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-pink-300 flex items-center font-mono">
          <StickyNote className="text-yellow-400 mr-2 h-5 w-5 animate-pulse" />
          <span className="neon-text text-base">NOTES.SYS</span>
        </h3>
        <Button variant="link" className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors p-0 font-mono">
          &gt; view_all()
        </Button>
      </div>
      
      {recentNotes.length === 0 ? (
        <div className="text-center py-4">
          <p className="text-slate-500">No notes yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {recentNotes.map((note) => {
            const shimmerClass = isBlessedNote(note) ? "gentle-glow" : 
                               needsCareAttention(note) ? "shimmer-pulse-basic" : "";
            
            return (
              <div 
                key={note.id}
                className={`relative p-3 rounded-r-lg ${getColorClass(note.color)} ${shimmerClass}`}
              >
                {isBlessedNote(note) && (
                  <div className="absolute top-2 right-2 opacity-50">
                    <Heart className="h-3 w-3 text-rose-400" />
                  </div>
                )}
                
                <div className="flex items-start justify-between mb-2">
                  <p className="text-sm text-slate-800 flex-1 pr-4">{note.content}</p>
                  {needsCareAttention(note) && (
                    <Sparkles className="h-3 w-3 text-purple-400 mt-0.5 opacity-60" />
                  )}
                </div>
                
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{formatDate(note.createdAt)}</span>
                  <div className="flex items-center space-x-1">
                    <GrowthStageIndicator stage={note.growthStage || "pre-seed"} size="sm" />
                    <FilingIntentSelector 
                      value={note.filingIntent || "shimmer-unfiled"} 
                      onChange={() => {}} 
                      size="sm" 
                    />
                    {note.jouleValue && note.jouleValue > 1 && (
                      <span className="bg-amber-100 text-amber-700 px-1 rounded">
                        j{note.jouleValue}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      
      <div className="mt-4">
        <form onSubmit={handleSubmit}>
          <Textarea 
            placeholder="Add a quick note..."
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            className="w-full p-3 border border-slate-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
            rows={2}
          />
          {newNote.trim() && (
            <Button 
              type="submit" 
              size="sm" 
              className="mt-2"
              disabled={createNoteMutation.isPending}
            >
              {createNoteMutation.isPending ? "Saving..." : "Save Note"}
            </Button>
          )}
        </form>
      </div>
    </div>
  );
}
