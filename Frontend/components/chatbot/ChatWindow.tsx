import { useEffect, useRef } from "react";
import { ChatHeader } from "@/components/chatbot/ChatHeader";
import { ChatInput } from "@/components/chatbot/ChatInput";
import { ChatMessage } from "@/components/chatbot/ChatMessage";
import type { ChatOption, Conversation } from "@/lib/chatbot/types";

export function ChatWindow({
  conversation,
  minimized,
  onMinimize,
  onClose,
  onSelect,
  onSend,
}: {
  conversation: Conversation;
  minimized: boolean;
  onMinimize: () => void;
  onClose: () => void;
  onSelect: (option: ChatOption) => void;
  onSend: (text: string) => void;
}) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!minimized) endRef.current?.scrollIntoView({ block: "end" });
  }, [conversation.messages, minimized]);

  const frame = minimized
    ? "fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-[60] sm:inset-x-auto sm:right-5 sm:w-[380px]"
    : "fixed inset-0 z-[60] flex h-[100dvh] w-full flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] sm:inset-auto sm:right-5 sm:bottom-24 sm:h-[min(560px,calc(100dvh-7rem))] sm:w-[380px] sm:pt-0 sm:pb-0";

  return (
    <section
      role="dialog"
      aria-label="RAHZAR assistant"
      className={`chat-panel flex flex-col rounded-sm border border-gold/35 bg-matte/98 shadow-[0_24px_60px_rgba(26,20,16,0.16)] ${frame}`}
    >
      <ChatHeader minimized={minimized} onMinimize={onMinimize} onClose={onClose} />
      {minimized ? null : (
        <>
          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-3 py-4">
            {conversation.messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                onSelect={onSelect}
                onNavigate={onClose}
              />
            ))}
            <div ref={endRef} />
          </div>
          <ChatInput onSend={onSend} />
        </>
      )}
    </section>
  );
}
