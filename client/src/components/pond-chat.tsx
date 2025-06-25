import { useState, useEffect, useRef } from "react";
import { Send, MessageCircle, Sparkles, Heart, Leaf, Clock, Globe, FileText, Target, Lightbulb, Settings } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Message } from "@shared/schema";

export default function PondChat() {
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: ["/api/messages"],
    refetchInterval: 3000, // Poll every 3 seconds to catch Jewel's responses
  });

  const createMessageMutation = useMutation({
    mutationFn: async (data: { content: string; sender: string; timestamp: string; messageType?: string; jouleValue?: number }) => {
      return await apiRequest("POST", "/api/messages", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      setNewMessage("");
      
      // Pond will respond automatically via server-side Jewel system
      // No need for client-side response generation
    },
  });



  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim()) {
      createMessageMutation.mutate({
        content: newMessage.trim(),
        sender: "user",
        timestamp: new Date().toISOString(),
        messageType: "chat",
        jouleValue: 1
      });
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getMessageIcon = (messageType: string, sender: string) => {
    if (sender === "pond") {
      switch (messageType) {
        case "wisdom":
          return <Leaf className="h-3 w-3 text-emerald-500" />;
        case "blessing":
          return <Sparkles className="h-3 w-3 text-amber-500" />;
        case "care-reminder":
          return <Heart className="h-3 w-3 text-rose-500" />;
        default:
          return <MessageCircle className="h-3 w-3 text-blue-500" />;
      }
    }
    return null;
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <Card className="w-full bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800 border-4 border-cyan-400/80 shadow-2xl crt-screen">
      <CardHeader className="pb-3 bg-gradient-to-r from-cyan-800 to-cyan-600 text-cyan-100 rounded-t-lg relative overflow-hidden retro-header">
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-cyan-400 rounded-full animate-pulse"></div>
            <CardTitle className="text-xl font-semibold flex items-center font-mono tracking-wider">
              <span className="cyber-glow text-cyan-300">◈ POND.COPILOT ◈</span>
            </CardTitle>
          </div>
          <div className="flex items-center space-x-2">
            <div className="text-xs font-mono text-cyan-300">READY</div>
          </div>
        </div>
        <div className="text-sm text-cyan-200 font-mono relative z-10 mt-2">
          &gt; NEURAL_INTERFACE_V2.1 :: CONNECTION_STABLE
        </div>
        <div className="text-xs text-cyan-400 font-mono relative z-10 opacity-70">
          // Your digital garden companion system
        </div>
      </CardHeader>

      <CardContent className="flex flex-col p-0 bg-black/95 terminal-bg h-[520px]">
        <ScrollArea className="flex-1 p-6">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] px-4 py-3 font-mono text-sm border-2 rounded-none ${
                    message.sender === "user"
                      ? "bg-gradient-to-r from-blue-900/80 to-purple-900/80 text-blue-200 border-blue-400/60"
                      : "bg-gradient-to-r from-cyan-900/60 to-cyan-800/60 text-cyan-200 border-cyan-400/60"
                  } retro-message`}
                >
                  <div className="flex items-start space-x-2">
                    {message.sender === "pond" && getMessageIcon(message.messageType || "chat", message.sender)}
                    <div className="flex-1">
                      <div className="flex items-start space-x-2">
                        <span className={`text-xs ${
                          message.sender === "user" ? "text-blue-400" : "text-cyan-400"
                        } mt-1`}>
                          {message.sender === "user" ? "USER>" : "POND>"}
                        </span>
                        <div className="flex-1">
                          <p className="text-sm leading-relaxed">{message.content}</p>
                          <div className="flex items-center justify-between mt-2">
                            <span className={`text-xs font-mono ${
                              message.sender === "user" ? "text-blue-300/70" : "text-cyan-300/70"
                            }`}>
                              [{formatTime(message.timestamp)}]
                            </span>
                            {message.jouleValue && message.jouleValue > 0 && (
                              <Badge className="text-xs px-2 py-0 bg-yellow-900/60 text-yellow-300 border border-yellow-400/50 font-mono">
                                +{message.jouleValue}j
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        <form onSubmit={handleSubmit} className="p-6 border-t-2 border-cyan-400/50 bg-black/90">
          {/* Quick Action Buttons */}
          <div className="mb-4">
            <div className="text-xs text-cyan-500/70 font-mono mb-2">QUICK_ACTIONS:</div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setNewMessage("What's happening in the world today?")}
                className="h-8 px-3 bg-black/60 border border-cyan-400/40 text-cyan-300 hover:border-cyan-300 hover:bg-cyan-900/20 font-mono text-xs transition-all duration-200 hover:shadow-lg hover:shadow-cyan-400/20"
              >
                <Globe className="h-3 w-3 mr-1" />
                World
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setNewMessage("Please file and organize my unfiled items")}
                className="h-8 px-3 bg-black/60 border border-cyan-400/40 text-cyan-300 hover:border-cyan-300 hover:bg-cyan-900/20 font-mono text-xs transition-all duration-200 hover:shadow-lg hover:shadow-cyan-400/20"
              >
                <FileText className="h-3 w-3 mr-1" />
                File
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setNewMessage("Show me pond wisdom for productivity")}
                className="h-8 px-3 bg-black/60 border border-cyan-400/40 text-cyan-300 hover:border-cyan-300 hover:bg-cyan-900/20 font-mono text-xs transition-all duration-200 hover:shadow-lg hover:shadow-cyan-400/20"
              >
                <Lightbulb className="h-3 w-3 mr-1" />
                Wisdom
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setNewMessage("Help me set meaningful goals")}
                className="h-8 px-3 bg-black/60 border border-cyan-400/40 text-cyan-300 hover:border-cyan-300 hover:bg-cyan-900/20 font-mono text-xs transition-all duration-200 hover:shadow-lg hover:shadow-cyan-400/20"
              >
                <Target className="h-3 w-3 mr-1" />
                Goals
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setNewMessage("Explain the pond metaphor")}
                className="h-8 px-3 bg-black/60 border border-cyan-400/40 text-cyan-300 hover:border-cyan-300 hover:bg-cyan-900/20 font-mono text-xs transition-all duration-200 hover:shadow-lg hover:shadow-cyan-400/20"
              >
                <Heart className="h-3 w-3 mr-1" />
                Pond
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setNewMessage("What are joules and how do they work?")}
                className="h-8 px-3 bg-black/60 border border-cyan-400/40 text-cyan-300 hover:border-cyan-300 hover:bg-cyan-900/20 font-mono text-xs transition-all duration-200 hover:shadow-lg hover:shadow-cyan-400/20"
              >
                <Sparkles className="h-3 w-3 mr-1" />
                Joules
              </Button>
            </div>
          </div>

          <div className="flex space-x-3">
            <div className="text-cyan-400 font-mono text-sm pt-2">&gt;</div>
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="ENTER_COMMAND_OR_QUERY..."
              className="flex-1 bg-black border-2 border-cyan-400/60 text-cyan-300 font-mono placeholder:text-cyan-500/50 rounded-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-400/30 retro-input"
              disabled={createMessageMutation.isPending}
              autoFocus
            />
            <Button
              type="submit"
              disabled={!newMessage.trim() || createMessageMutation.isPending}
              className="bg-gradient-to-r from-cyan-700 to-cyan-600 hover:from-cyan-600 hover:to-cyan-500 px-4 border-2 border-cyan-400/60 rounded-none text-cyan-100 font-mono"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <div className="text-xs text-cyan-500/70 font-mono mt-2">
            STATUS: {createMessageMutation.isPending ? "PROCESSING..." : "AWAITING_INPUT"}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}