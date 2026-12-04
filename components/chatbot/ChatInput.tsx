import { Send } from "lucide-react";
import { useState } from "react";

export function ChatInput({ onSend }: { onSend: (text: string) => void }) {
  const [value, setValue] = useState("");

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = value.trim();
    if (!text) return;
    onSend(text);
    setValue("");
  }

  return (
    <form onSubmit={submit} className="flex gap-2 border-t border-gold/20 p-3">
      <label className="sr-only" htmlFor="rahzar-chat-input">
        Message
      </label>
      <input
        id="rahzar-chat-input"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Write a message"
        className="field py-2"
      />
      <button type="submit" aria-label="Send message" className="btn-gold px-3">
        <Send className="h-4 w-4" strokeWidth={1.5} />
      </button>
    </form>
  );
}
