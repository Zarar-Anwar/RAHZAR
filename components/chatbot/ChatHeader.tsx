import { Minus, X } from "lucide-react";
import { RobotMark } from "@/components/chatbot/RobotMark";

export function ChatHeader({
  minimized,
  onMinimize,
  onClose,
}: {
  minimized: boolean;
  onMinimize: () => void;
  onClose: () => void;
}) {
  return (
    <header className="flex items-center justify-between border-b border-gold/20 bg-ink px-4 py-3">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center border border-gold/40 text-gold">
          <RobotMark className="h-6 w-6" />
        </span>
        <div>
          <p className="font-serif text-lg tracking-[0.28em] text-gold">RAHZAR</p>
          <p className="text-[10px] uppercase tracking-[0.18em] text-ivory/50">Fragrance assistant</p>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onMinimize}
          aria-label={minimized ? "Expand chat" : "Minimize chat"}
          className="flex h-11 w-11 items-center justify-center text-ivory/70 hover:text-gold"
        >
          <Minus className="h-4 w-4" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close chat"
          className="flex h-11 w-11 items-center justify-center text-ivory/70 hover:text-gold"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>
    </header>
  );
}
