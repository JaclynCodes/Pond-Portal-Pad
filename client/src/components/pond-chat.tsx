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
          className="rounded-full w-14 h-14 shadow-lg bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 transition-all duration-300 shimmer-pulse-basic"
        >
          <MessageCircle className="h-6 w-6 text-white" />
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-80 h-96">
      <Card className="h-full flex flex-col shadow-xl border-0 bg-gradient-to-br from-white to-blue-50">
        <CardHeader className="pb-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-t-lg">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold flex items-center">
              <MessageCircle className="mr-2 h-5 w-5" />
              Pond Dialogue
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-white/20 h-8 w-8 p-0"
            >
              ×
            </Button>
          </div>
          <p className="text-sm text-blue-100">
            Converse with your digital garden
          </p>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-0">
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg px-3 py-2 ${
                      message.sender === "user"
                        ? "bg-blue-500 text-white"
                        : "bg-slate-100 text-slate-800"
                    }`}
                  >
                    <div className="flex items-start space-x-2">
                      {message.sender === "pond" && getMessageIcon(message.messageType || "chat", message.sender)}
                      <div className="flex-1">
                        <p className="text-sm">{message.content}</p>
                        <div className="flex items-center justify-between mt-1">
                          <span className={`text-xs ${
                            message.sender === "user" ? "text-blue-100" : "text-slate-500"
                          }`}>
                            {formatTime(message.timestamp)}
                          </span>
                          {message.jouleValue && message.jouleValue > 0 && (
                            <Badge variant="secondary" className="text-xs px-1 py-0">
                              +{message.jouleValue}j
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          <form onSubmit={handleSubmit} className="p-4 border-t border-slate-200">
            <div className="flex space-x-2">
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Share your thoughts with the pond..."
                className="flex-1 text-sm"
                disabled={createMessageMutation.isPending}
              />
              <Button
                type="submit"
                disabled={!newMessage.trim() || createMessageMutation.isPending}
                className="bg-blue-500 hover:bg-blue-600 px-3"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}