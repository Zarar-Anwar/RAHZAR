import Link from "next/link";
import { ChatOptions } from "@/components/chatbot/ChatOptions";
import type { ChatMessage as ChatMessageType, ChatOption } from "@/lib/chatbot/types";

export function ChatMessage({
  message,
  onSelect,
  onNavigate,
}: {
  message: ChatMessageType;
  onSelect: (option: ChatOption) => void;
  onNavigate: () => void;
}) {
  const mine = message.role === "user";

  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[92%] px-3 py-2 text-sm leading-6 break-words sm:max-w-[88%] ${
          mine ? "bg-gold text-ink" : "border border-gold/20 bg-ink text-ivory"
        }`}
      >
        <p className="whitespace-pre-line">{message.text}</p>
        {message.links && message.links.length > 0 ? (
          <div className="mt-3 flex flex-col gap-2">
            {message.links.map((link) =>
              link.href.startsWith("/") ? (
                <Link
                  key={link.href + link.label}
                  href={link.href}
                  onClick={onNavigate}
                  className="border border-gold/40 px-3 py-2 text-center text-[11px] uppercase tracking-[0.16em] text-gold hover:bg-gold hover:text-ink"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.href + link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-gold/40 px-3 py-2 text-center text-[11px] uppercase tracking-[0.16em] text-gold hover:bg-gold hover:text-ink"
                >
                  {link.label}
                </a>
              ),
            )}
          </div>
        ) : null}
        {!mine && message.options && message.options.length > 0 ? (
          <ChatOptions options={message.options} onSelect={onSelect} />
        ) : null}
      </div>
    </div>
  );
}
