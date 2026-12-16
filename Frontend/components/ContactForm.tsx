"use client";

import { useState } from "react";
import { siteConfig } from "@/config/site";
import { whatsappHref } from "@/lib/whatsapp";

type FormState = {
  name: string;
  email: string;
  message: string;
};

const empty: FormState = { name: "", email: "", message: "" };

export function ContactForm() {
  const [form, setForm] = useState<FormState>(empty);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (form.name.trim().length < 2 || !form.email.includes("@") || form.message.trim().length < 8) {
      setReady(false);
      setError("Enter your name, a valid email, and a short message.");
      return;
    }
    setError("");
    setReady(true);
  }

  const whatsapp = whatsappHref(
    `Hello RAHZAR, my name is ${form.name.trim()}. ${form.message.trim()}`,
  );

  return (
    <form onSubmit={submit} noValidate className="surface-panel space-y-5 p-6 sm:p-7">
      <label className="block" htmlFor="contact-name">
        <span className="label">Name</span>
        <input
          id="contact-name"
          value={form.name}
          onChange={(event) => setForm({ ...form, name: event.target.value })}
          className="field"
          autoComplete="name"
        />
      </label>
      <label className="block" htmlFor="contact-email">
        <span className="label">Email</span>
        <input
          id="contact-email"
          type="email"
          value={form.email}
          onChange={(event) => setForm({ ...form, email: event.target.value })}
          className="field"
          autoComplete="email"
        />
      </label>
      <label className="block" htmlFor="contact-message">
        <span className="label">Message</span>
        <textarea
          id="contact-message"
          value={form.message}
          onChange={(event) => setForm({ ...form, message: event.target.value })}
          rows={5}
          className="field resize-y"
        />
      </label>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <button type="submit" className="btn-gold">
        Prepare message
      </button>
      {ready ? (
        <div className="border border-gold/25 p-4 text-sm leading-7 text-ink/75">
          <p>
            This form is not connected to a server yet, so the message stays on this page.
            {siteConfig.whatsappNumber
              ? " Continue the conversation on WhatsApp."
              : " Add a WhatsApp number in config/business.json, or send it once that chat is ready."}
          </p>
          {whatsapp ? (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-line mt-4">
              Open WhatsApp
            </a>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
