import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { LiquidGlass, LiquidButton } from "@/components/ui/liquid-glass";
import { Input } from "@/components/ui/input";
import { useTelegramContext } from "@/components/telegram/telegram-provider";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { ChatMessage } from "@shared/schema";

interface SupportChatProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SupportChat({ isOpen, onClose }: SupportChatProps) {
  const { user, hapticFeedback } = useTelegramContext();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch chat messages
  const { data: messages = [], isLoading } = useQuery<ChatMessage[]>({
    queryKey: ["/api/chat/messages"],
    enabled: !!user && isOpen,
    refetchInterval: 5000, // Poll for new messages every 5 seconds
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: (messageData: any) => apiRequest("POST", "/api/chat/messages", messageData),
    onSuccess: () => {
      setNewMessage("");
      hapticFeedback('success');
      queryClient.invalidateQueries({ queryKey: ["/api/chat/messages"] });
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось отправить сообщение",
        variant: "destructive",
      });
      hapticFeedback('error');
    },
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !user) return;

    sendMessageMutation.mutate({
      userId: user.id.toString(),
      message: newMessage.trim(),
      isFromUser: true,
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickActions = [
    {
      text: "📞 Позвонить",
      action: () => {
        hapticFeedback('light');
        window.open('tel:+998901513757', '_blank');
      },
    },
    {
      text: "📧 Email",
      action: () => {
        hapticFeedback('light');
        window.open('mailto:howoparts@internet.ru', '_blank');
      },
    },
    {
      text: "🔍 Поиск товара",
      action: () => {
        hapticFeedback('light');
        // Would trigger search functionality
        onClose();
      },
    },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end justify-center p-4">
      <div className="w-full max-w-lg h-96 animate-slide-up">
        <LiquidGlass className="rounded-t-3xl h-full flex flex-col">
          <div className="p-6 h-full flex flex-col">
            {/* Chat Header */}
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-semibold text-sm">
                  HP
                </div>
                <div>
                  <h3 className="font-semibold text-tg-text">Поддержка Howo Parts</h3>
                  <p className="text-xs text-green-600 flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span>
                    Онлайн
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 glass-effect rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                data-testid="close-support-chat"
              >
                ✕
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto space-y-3 mb-4">
              {isLoading ? (
                <div className="flex justify-center items-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : (
                <>
                  {/* Welcome message */}
                  <div className="flex">
                    <LiquidGlass className="rounded-2xl rounded-bl-md px-4 py-2 max-w-xs">
                      <p className="text-sm text-tg-text">
                        Здравствуйте! Как могу помочь с автозапчастями HOWO?
                      </p>
                      <p className="text-xs text-tg-hint mt-1">
                        {new Date().toLocaleTimeString('ru-RU', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </LiquidGlass>
                  </div>

                  {/* User messages */}
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.isFromUser ? 'justify-end' : ''}`}
                    >
                      <div
                        className={`rounded-2xl px-4 py-2 max-w-xs ${
                          message.isFromUser
                            ? 'liquid-button text-white rounded-br-md'
                            : 'glass-effect rounded-bl-md'
                        }`}
                        data-testid={`chat-message-${message.id}`}
                      >
                        <p className={`text-sm ${message.isFromUser ? 'text-white' : 'text-tg-text'}`}>
                          {message.message}
                        </p>
                        <p className={`text-xs mt-1 ${message.isFromUser ? 'text-white/70' : 'text-tg-hint'}`}>
                          {new Date(message.createdAt!).toLocaleTimeString('ru-RU', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                  ))}

                  {/* Auto-response simulation */}
                  {messages.length > 0 && messages[messages.length - 1]?.isFromUser && (
                    <div className="flex">
                      <LiquidGlass className="rounded-2xl rounded-bl-md px-4 py-2 max-w-xs">
                        <p className="text-sm text-tg-text">
                          Спасибо за ваше сообщение! Наш менеджер ответит вам в ближайшее время. 
                          Для срочных вопросов звоните: +998901513757
                        </p>
                        <p className="text-xs text-tg-hint mt-1">
                          {new Date().toLocaleTimeString('ru-RU', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </LiquidGlass>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Chat Input */}
            <div className="space-y-3">
              <div className="flex space-x-2">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Введите сообщение..."
                  className="flex-1 glass-effect border-0 focus:ring-2 focus:ring-primary/50"
                  data-testid="support-chat-input"
                />
                <LiquidButton
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || sendMessageMutation.isPending}
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  data-testid="send-support-message"
                >
                  {sendMessageMutation.isPending ? "..." : "➤"}
                </LiquidButton>
              </div>

              {/* Quick Actions */}
              <div className="flex space-x-2 overflow-x-auto pb-2">
                {quickActions.map((action, index) => (
                  <LiquidButton
                    key={index}
                    variant="secondary"
                    onClick={action.action}
                    className="px-3 py-1 text-xs whitespace-nowrap"
                    data-testid={`support-quick-action-${index}`}
                  >
                    {action.text}
                  </LiquidButton>
                ))}
              </div>
            </div>
          </div>
        </LiquidGlass>
      </div>
    </div>
  );
}
