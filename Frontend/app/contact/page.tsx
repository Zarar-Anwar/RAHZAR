import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import { PageIntro } from "@/components/PageIntro";
import { SocialLinks } from "@/components/SocialLinks";
import { siteConfig } from "@/config/site";
import { breadcrumbJsonLd, pageMetadata, storeJsonLd } from "@/lib/seo";
import { whatsappHref } from "@/lib/whatsapp";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Contact RAHZAR Perfumes for original perfume decants in Pakistan. WhatsApp, Instagram, Facebook, and TikTok for orders, sizing, and delivery questions.",
  path: "/contact",
});

export default function ContactPage() {
  const whatsapp = whatsappHref("Hello RAHZAR, I would like to ask about a perfume.");
  const channels = [
    {
      label: "WhatsApp",
      href: whatsapp,
      value: siteConfig.whatsappNumber || "WhatsApp number coming soon",
    },
    {
      label: "Instagram",
      href: siteConfig.social.instagram,
      value: "@0fficialrahzar",
    },
    {
      label: "Facebook",
      href: siteConfig.social.facebook,
      value: "RAHZAR on Facebook",
    },
    {
      label: "TikTok",
      href: siteConfig.social.tiktok,
      value: "@0fficialrahzar",
    },
  ];

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "RAHZAR Perfumes", path: "/" },
            { name: "Contact", path: "/contact" },
          ]),
          storeJsonLd(),
        ]}
      />
      <PageIntro
        eyebrow="Talk to the house"
        title="Contact RAHZAR Perfumes"
        text="Ask about a perfume, confirm an order, or send your payment screenshot on WhatsApp."
      />
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-12 sm:px-5 sm:py-14 md:px-8 lg:grid-cols-2">
        <section>
          <ul className="surface-panel divide-y divide-gold/15">
            {channels.map((channel) => (
              <li
                key={channel.label}
                className="flex flex-col items-start gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-gold">{channel.label}</p>
                  <p className="mt-1 text-sm break-all text-ink/70">{channel.value}</p>
                </div>
                {channel.href ? (
                  <a
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-line min-h-10 px-4 py-2 text-[10px]"
                  >
                    Open
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
          <SocialLinks className="mt-6" />
        </section>
        <section>
          <h2 className="title-serif text-3xl">Send a message</h2>
          <p className="mt-3 text-sm leading-7 text-ink/65">
            Write your question here. We continue the conversation on WhatsApp so a person from
            RAHZAR can reply.
          </p>
          <div className="mt-6">
            <ContactForm />
          </div>
        </section>
      </div>
    </>
  );
}