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
          className="min-h-11 border border-gold/30 px-3 py-2 text-left text-sm leading-5 break-words text-ivory transition duration-300 hover:border-gold hover:text-gold"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
