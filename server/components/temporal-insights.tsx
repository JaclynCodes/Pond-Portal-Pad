// Component for displaying temporal attunement insights in the dashboard
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Clock, Globe, Sparkles } from "lucide-react";

interface TemporalInsightsProps {
  insights?: {
    content: string;
    messageType: string;
    hasNewsData: boolean;
    articles?: Array<{
      title: string;
      description: string;
      url: string;
      publishedAt: string;
    }>;
  };
}

export default function TemporalInsights({ insights }: TemporalInsightsProps) {
  if (!insights?.hasNewsData) {
    return (
      <Card className="w-full bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800 border-4 border-cyan-400/80 shadow-2xl crt-screen">
        <CardHeader className="pb-3 bg-gradient-to-r from-cyan-800 to-cyan-600 text-cyan-100 rounded-t-lg relative overflow-hidden retro-header">
          <div className="absolute inset-0 bg-black/40"></div>
          <div className="flex items-center space-x-3 relative z-10">
            <Clock className="h-5 w-5 text-cyan-400 animate-pulse" />
            <CardTitle className="text-lg font-semibold font-mono tracking-wider">
              <span className="retro-glow text-cyan-300">◈ TEMPORAL.STREAMS ◈</span>
            </CardTitle>
          </div>
          <div className="text-sm text-cyan-200 font-mono relative z-10 mt-2">
            &gt; ETHICALLY_FILTERED :: AWAITING_ATTUNEMENT
          </div>
        </CardHeader>
        <CardContent className="p-6 bg-black/95 terminal-bg">
          <div className="text-cyan-300 font-mono text-sm">
            <Globe className="h-4 w-4 inline mr-2" />
            Temporal streams flowing quietly. Ask about "news" or "world" to initiate attunement.
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800 border-4 border-cyan-400/80 shadow-2xl crt-screen">
      <CardHeader className="pb-3 bg-gradient-to-r from-cyan-800 to-cyan-600 text-cyan-100 rounded-t-lg relative overflow-hidden retro-header">
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center space-x-3">
            <Sparkles className="h-5 w-5 text-cyan-400 animate-pulse" />
            <CardTitle className="text-lg font-semibold font-mono tracking-wider">
              <span className="retro-glow text-cyan-300">◈ TEMPORAL.INSIGHTS ◈</span>
            </CardTitle>
          </div>
          <Badge className="bg-cyan-900/60 text-cyan-300 border border-cyan-400/50 font-mono text-xs">
            ATTUNED
          </Badge>
        </div>
        <div className="text-sm text-cyan-200 font-mono relative z-10 mt-2">
          &gt; ETHICALLY_FILTERED :: {insights.articles?.length || 0} FRAGMENTS
        </div>
      </CardHeader>
      
      <CardContent className="p-6 bg-black/95 terminal-bg">
        <div className="space-y-4">
          <div className="text-cyan-300 font-mono text-sm leading-relaxed">
            {insights.content}
          </div>
          
          {insights.articles && insights.articles.length > 0 && (
            <ScrollArea className="h-32">
              <div className="space-y-2">
                {insights.articles.map((article, index) => (
                  <div 
                    key={index}
                    className="border border-cyan-400/30 p-3 bg-cyan-900/20 rounded-none"
                  >
                    <div className="text-xs text-cyan-400 font-mono mb-1">
                      FRAGMENT_{index + 1}
                    </div>
                    <div className="text-sm text-cyan-300 font-mono">
                      {article.title}
                    </div>
                    <div className="text-xs text-cyan-500 mt-1">
                      {new Date(article.publishedAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>
      </CardContent>
    </Card>
  );
}