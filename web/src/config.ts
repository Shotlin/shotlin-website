import cfg from "../site.config.json";

export const SITE = cfg;
export const EMAIL = cfg.email;

/** WhatsApp chat with the company number, message pre-filled */
export const waLink = (text = "") => `https://wa.me/${cfg.wa}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

/** Opens Gmail's compose window with To / Subject / Body already written (works for any visitor signed in to Gmail). */
export const gmailLink = (subject: string, body: string) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(cfg.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

/** Same message for visitors who use another mail app */
export const mailtoLink = (subject: string, body: string) =>
  `mailto:${cfg.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
