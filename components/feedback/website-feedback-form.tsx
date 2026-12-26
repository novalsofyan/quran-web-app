"use client";

import { useState, type FormEvent } from "react";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";

export const DEVELOPER_EMAIL = "novalsofyan.business@gmail.com";

const inputClassName =
  "mt-1 w-full rounded-xl border border-green-900/15 bg-white px-3 py-2 text-sm text-neutral-800 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:border-white/15 dark:bg-neutral-800 dark:text-neutral-100";

/**
 * Form saran website ke pengembang. Tidak ada layanan email di server
 * (tidak ada kredensial SMTP/Resend di repo, dan Workers tidak bisa SMTP),
 * jadi form menyusun `mailto:` ke novalsofyan.business@gmail.com dan
 * membukanya di aplikasi email pengguna — tidak ada yang terkirim
 * sebelum pengguna menekan kirim di aplikasi emailnya.
 */
export default function WebsiteFeedbackForm() {
  const locale = useLocale();
  const strings = dictionaries[locale];
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = encodeURIComponent(
      locale === "ja"
        ? "ウェブサイトへのご提案"
        : locale === "en"
          ? "Suggestion for the Qur'an web app"
          : "Saran untuk aplikasi web Qur'an",
    );
    const body = encodeURIComponent(
      `${name.trim() ? `${name.trim()}\n\n` : ""}${message.trim()}\n\n— ${window.location.href}`,
    );
    window.location.href = `mailto:${DEVELOPER_EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <form onSubmit={handleSubmit}>
      <label
        htmlFor="feedback-name"
        className="block text-xs font-semibold tracking-widest text-green-700 uppercase dark:text-green-400"
      >
        {strings.feedbackNameLabel}
      </label>
      <input
        id="feedback-name"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={100}
        className={inputClassName}
      />

      <label
        htmlFor="feedback-message"
        className="mt-4 block text-xs font-semibold tracking-widest text-green-700 uppercase dark:text-green-400"
      >
        {strings.feedbackMessageLabel}
      </label>
      <textarea
        id="feedback-message"
        required
        rows={4}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={strings.feedbackMessagePlaceholder}
        className={inputClassName}
      />

      <button type="submit" className="btn-primary mt-4">
        {strings.feedbackSubmit}
      </button>
      <p className="mt-3 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
        {strings.feedbackNote}
      </p>
    </form>
  );
}
