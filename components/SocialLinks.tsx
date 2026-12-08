import { siteConfig } from "@/config/site";
import { whatsappHref } from "@/lib/whatsapp";

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-none stroke-current">
      <rect x="3" y="3" width="18" height="18" rx="5" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="4" strokeWidth="1.5" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
      <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1Z" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
      <path d="M14 4c.4 2.4 1.8 4 4.2 4.3v2.4c-1.5 0-2.9-.5-4.2-1.4v6.5c0 3.2-2.4 5.7-5.6 5.7S3 19 3 15.8 5.4 10 8.6 10c.3 0 .7 0 1 .1v2.6c-.3-.1-.6-.2-1-.2-1.8 0-3.2 1.5-3.2 3.3s1.4 3.3 3.2 3.3 3.1-1.4 3.1-3.2V4H14Z" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
      <path d="M12.1 3.2A8.7 8.7 0 0 0 4.6 16.3L3.4 20.6l4.4-1.1A8.7 8.7 0 1 0 12.1 3.2Zm4.8 12.3c-.2.6-1.2 1.1-1.7 1.2-.4.1-.9.1-1.5-.1-.3-.1-.8-.3-1.3-.5-2.3-1-3.8-3.3-3.9-3.5-.1-.2-1-1.3-1-2.5s.6-1.8.9-2c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .5.4.2.6.7 2 .7 2.1.1.1 0 .3-.1.4l-.3.4c-.1.1-.3.3-.1.5.2.3.7 1.2 1.6 1.9 1.1.9 2 1.1 2.3 1.3.2.1.4.1.5-.1l.5-.6c.1-.2.3-.1.5-.1.2.1 1.4.7 1.6.8.2.1.4.2.4.3.1.3 0 .9-.2 1.1Z" />
    </svg>
  );
}

const icons = {
  instagram: InstagramIcon,
  facebook: FacebookIcon,
  tiktok: TikTokIcon,
  whatsapp: WhatsAppIcon,
};

export function SocialLinks({ className = "" }: { className?: string }) {
  const links = [
    { id: "instagram", label: "Instagram", href: siteConfig.social.instagram },
    { id: "facebook", label: "Facebook", href: siteConfig.social.facebook },
    { id: "tiktok", label: "TikTok", href: siteConfig.social.tiktok },
    { id: "whatsapp", label: "WhatsApp", href: whatsappHref() },
  ] as const;

  return (
    <ul className={`flex items-center gap-3 ${className}`}>
      {links.map((link) => {
        const Icon = icons[link.id];
        const classNames =
          "flex h-11 w-11 items-center justify-center border border-gold/25 text-ivory transition duration-300 hover:border-gold hover:text-gold";

        return (
          <li key={link.id}>
            {link.href ? (
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={link.label}
                className={classNames}
              >
                <Icon />
              </a>
            ) : (
              <span
                aria-label={`${link.label} is not configured yet`}
                title={`Add the ${link.label} link in config/business.json`}
                className={`${classNames} cursor-not-allowed opacity-40 hover:border-gold/25 hover:text-ivory`}
              >
                <Icon />
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
