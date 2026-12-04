"use client";

import { Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { ChatWindow } from "@/components/chatbot/ChatWindow";
import { useCart } from "@/context/CartProvider";
import { applyAction, createConversation, actionFromText, loadConversation, saveConversation } from "@/lib/chatbot/engine";
import { CHAT_STORAGE_KEY, type ChatOption, type Conversation } from "@/lib/chatbot/types";

export function ChatbotWidget() {
  const { items, addItem } = useCart();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [conversation, setConversation] = useState<Conversation>(createConversation);

  useEffect(() => {
    setConversation(loadConversation(localStorage.getItem(CHAT_STORAGE_KEY)));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    saveConversation(conversation);
  }, [conversation, ready]);

  useEffect(() => {
    if (!open || minimized) return;
    const narrow = window.matchMedia("(max-width: 639px)").matches;
    if (!narrow) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open, minimized]);

  function selectOption(option: ChatOption) {
    if (option.action.type === "add-cart") {
      addItem(option.action.productId, option.action.size, 1);
    }
    setConversation((current) => applyAction(current, option.action, items, option.label));
  }

  function sendText(text: string) {
    setConversation((current) => applyAction(current, actionFromText(current, text), items, text));
  }

  return (
    <>
      {open ? (
        <ChatWindow
          conversation={conversation}
          minimized={minimized}
          onMinimize={() => setMinimized((value) => !value)}
          onClose={() => {
            setOpen(false);
            setMinimized(false);
          }}
          onSelect={selectOption}
          onSend={sendText}
        />
      ) : null}
      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? "Hide RAHZAR assistant" : "Open RAHZAR assistant"}
        onClick={() => {
          setOpen((value) => !value);
          setMinimized(false);
        }}
        className={`fixed right-4 z-[60] flex h-14 w-14 items-center justify-center border border-gold bg-ink text-gold shadow-xl transition duration-300 hover:bg-gold hover:text-ink bottom-[calc(1rem+env(safe-area-inset-bottom))] sm:right-5 ${
          open ? "max-sm:hidden" : ""
        }`}
      >
        <Sparkles className="h-6 w-6" strokeWidth={1.5} />
      </button>
    </>
  );
}
