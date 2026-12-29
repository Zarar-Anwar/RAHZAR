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

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (form.name.trim().length < 2 || !form.email.includes("@") || form.message.trim().length < 8) {
      setError("Enter your name, a valid email, and a short message.");
      return;
    }
    setError("");
    const whatsapp = whatsappHref(
      `Hello RAHZAR, my name is ${form.name.trim()}. Email: ${form.email.trim()}. ${form.message.trim()}`,
    );
    if (!whatsapp) {
      setError("WhatsApp is not available right now. Please use the number on this page.");
      return;
    }
    window.open(whatsapp, "_blank", "noopener,noreferrer");
  }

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
        {siteConfig.whatsappNumber ? "Send on WhatsApp" : "Send message"}
      </button>
    </form>
  );
}