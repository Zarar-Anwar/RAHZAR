import type { ChatOption } from "@/lib/chatbot/types";

export function ChatOptions({
  options,
  onSelect,
}: {
  options: ChatOption[];
  onSelect: (option: ChatOption) => void;
}) {
  return (
    <div className="mt-3 flex flex-col gap-2">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          onClick={() => onSelect(option)}
          className="min-h-11 rounded-sm border border-gold/30 bg-matte/90 px-3 py-2.5 text-left text-sm leading-5 break-words text-ink shadow-sm transition duration-300 hover:border-gold hover:bg-soft hover:text-gold-deep"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
