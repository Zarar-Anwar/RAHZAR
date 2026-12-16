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
        className={`max-w-[92%] rounded-sm px-3.5 py-2.5 text-sm leading-6 break-words shadow-sm sm:max-w-[88%] ${
          mine
            ? "bg-gradient-to-br from-gold-light via-gold to-gold-deep text-matte"
            : "border border-gold/25 bg-ivory/95 text-ink"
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
                  className="rounded-sm border border-gold/40 bg-matte/80 px-3 py-2 text-center text-[11px] uppercase tracking-[0.16em] text-gold transition hover:border-gold hover:bg-gold hover:text-matte"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.href + link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-sm border border-gold/40 bg-matte/80 px-3 py-2 text-center text-[11px] uppercase tracking-[0.16em] text-gold transition hover:border-gold hover:bg-gold hover:text-matte"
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
