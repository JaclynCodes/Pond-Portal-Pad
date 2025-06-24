import { useState, useEffect, useRef } from "react";
import { Send, MessageCircle, Sparkles, Heart, Leaf } from "lucide-react";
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
  const [isOpen, setIsOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: messages = [], isLoading } = useQuery<Message[]>({
    queryKey: ["/api/messages"],
    refetchInterval: 2000, // Poll for new messages every 2 seconds
  });

  const createMessageMutation = useMutation({
    mutationFn: async (data: { content: string; sender: string; timestamp: string; messageType?: string }) => {
      return await apiRequest("POST", "/api/messages", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      setNewMessage("");
      
      // Simulate pond response after a short delay
      setTimeout(() => {
        generatePondResponse();
      }, 1000 + Math.random() * 2000);
    },
  });

  const generatePondResponse = () => {
    const responses = [
      {
        content: "Your words ripple gently through the digital waters. What would you like to tend to today?",
        messageType: "chat"
      },
      {
        content: "I sense the flow of your thoughts. The pond reflects your care back to you.",
        messageType: "wisdom"
      },
      {
        content: "Each interaction adds joules to your well-being. Your digital garden grows stronger.",
        messageType: "blessing"
      },
      {
        content: "The ecosystem whispers of balance. How can we nurture what matters most?",
        messageType: "care-reminder"
      }
    ];

    const response = responses[Math.floor(Math.random() * responses.length)];
    
    createMessageMutation.mutate({
      content: response.content,
      sender: "pond",
      timestamp: new Date().toISOString(),
      messageType: response.messageType
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim()) {
      createMessageMutation.mutate({
        content: newMessage.trim(),
        sender: "user",
        timestamp: new Date().toISOString(),
        messageType: "chat"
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

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={() => setIsOpen(true)}
          className="rounded-full w-16 h-16 shadow-2xl bg-gradient-to-r from-pink-600 via-purple-600 to-cyan-500 hover:from-pink-700 hover:via-purple-700 hover:to-cyan-600 transition-all duration-300 cyber-border cute-cyber relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-black/20"></div>
          <MessageCircle className="h-7 w-7 text-white relative z-10 animate-pulse" />
          <div className="absolute top-1 right-1 w-2 h-2 bg-yellow-400 rounded-full animate-ping"></div>
          <div className="absolute bottom-1 left-1 text-xs font-mono text-cyan-300">AI</div>
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="retro-monitor-container">
        <Card className="retro-monitor bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800 border-4 border-green-400/80 shadow-2xl crt-screen">
        <CardHeader className="pb-3 bg-gradient-to-r from-green-800 to-green-600 text-green-100 rounded-t-lg relative overflow-hidden retro-header">
          <div className="absolute inset-0 bg-black/40"></div>
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
              <CardTitle className="text-xl font-semibold flex items-center font-mono tracking-wider">
                <span className="retro-glow text-green-300">◈ POND.COPILOT ◈</span>
              </CardTitle>
            </div>
            <div className="flex items-center space-x-2">
              <div className="text-xs font-mono text-green-300">READY</div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="text-green-300 hover:bg-green-400/20 h-8 w-8 p-0 border border-green-400/50 rounded-none"
              >
                ✕
              </Button>
            </div>
          </div>
          <div className="text-sm text-green-200 font-mono relative z-10 mt-2">
            &gt; NEURAL_INTERFACE_V2.1 :: CONNECTION_STABLE
          </div>
          <div className="text-xs text-green-400 font-mono relative z-10 opacity-70">
            // Your digital garden companion system
          </div>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-0 bg-black/95 terminal-bg">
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
                        : "bg-gradient-to-r from-green-900/60 to-green-800/60 text-green-200 border-green-400/60"
                    } retro-message`}
                  >
                    <div className="flex items-start space-x-2">
                      {message.sender === "pond" && getMessageIcon(message.messageType || "chat", message.sender)}
                      <div className="flex-1">
                        <div className="flex items-start space-x-2">
                          <span className={`text-xs ${
                            message.sender === "user" ? "text-blue-400" : "text-green-400"
                          } mt-1`}>
                            {message.sender === "user" ? "USER>" : "POND>"}
                          </span>
                          <div className="flex-1">
                            <p className="text-sm leading-relaxed">{message.content}</p>
                            <div className="flex items-center justify-between mt-2">
                              <span className={`text-xs font-mono ${
                                message.sender === "user" ? "text-blue-300/70" : "text-green-300/70"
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

          <form onSubmit={handleSubmit} className="p-6 border-t-2 border-green-400/50 bg-black/90">
            <div className="flex space-x-3">
              <div className="text-green-400 font-mono text-sm pt-2">&gt;</div>
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="ENTER_COMMAND_OR_QUERY..."
                className="flex-1 bg-black border-2 border-green-400/60 text-green-300 font-mono placeholder:text-green-500/50 rounded-none focus:border-green-300 focus:ring-2 focus:ring-green-400/30 retro-input"
                disabled={createMessageMutation.isPending}
              />
              <Button
                type="submit"
                disabled={!newMessage.trim() || createMessageMutation.isPending}
                className="bg-gradient-to-r from-green-700 to-green-600 hover:from-green-600 hover:to-green-500 px-4 border-2 border-green-400/60 rounded-none text-green-100 font-mono"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <div className="text-xs text-green-500/70 font-mono mt-2">
              STATUS: {createMessageMutation.isPending ? "PROCESSING..." : "AWAITING_INPUT"}
            </div>
          </form>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}