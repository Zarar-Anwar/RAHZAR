import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { PageIntro } from "@/components/PageIntro";
import { SocialLinks } from "@/components/SocialLinks";
import { siteConfig } from "@/config/site";
import { whatsappHref } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contact",
  description: "Reach RAHZAR on WhatsApp or through social channels.",
};

export default function ContactPage() {
  const whatsapp = whatsappHref("Hello RAHZAR, I would like to ask about a fragrance.");
  const channels = [
    {
      label: "WhatsApp",
      href: whatsapp,
      value: siteConfig.whatsappNumber || "Add the number in config/business.json",
    },
    {
      label: "Instagram",
      href: siteConfig.social.instagram,
      value: siteConfig.social.instagram || "Add the link in config/business.json",
    },
    {
      label: "Facebook",
      href: siteConfig.social.facebook,
      value: siteConfig.social.facebook || "Add the link in config/business.json",
    },
    {
      label: "TikTok",
      href: siteConfig.social.tiktok,
      value: siteConfig.social.tiktok || "Add the link in config/business.json",
    },
  ];

  return (
    <>
      <PageIntro
        eyebrow="Write to the house"
        title="Contact"
        text="Orders are confirmed on WhatsApp after payment. Social links and the business number live in one configuration file."
      />
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-12 sm:px-5 sm:py-14 md:px-8 lg:grid-cols-2">
        <section>
          <ul className="divide-y divide-gold/15 border-y border-gold/15">
            {channels.map((channel) => (
              <li key={channel.label} className="flex flex-col items-start gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-gold">{channel.label}</p>
                  <p className="mt-1 text-sm break-all text-ivory/70">{channel.value}</p>
                </div>
                {channel.href ? (
                  <a
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center text-[11px] uppercase tracking-[0.16em] text-ivory hover:text-gold"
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
          <h2 className="font-serif text-3xl text-ivory">Message</h2>
          <p className="mt-3 text-sm leading-7 text-ivory/65">
            The form checks your details on this page. It does not send mail until a backend is added.
          </p>
          <div className="mt-6">
            <ContactForm />
          </div>
        </section>
      </div>
    </>
  );
}
