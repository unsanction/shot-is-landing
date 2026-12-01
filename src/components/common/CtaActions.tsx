import { useId } from 'react';
import { useWaitlistForm, type WaitlistLang } from '../../hooks/useWaitlistForm';
import { trackCta, type CtaLocation } from '../../lib/track';

const strings: Record<
  WaitlistLang,
  { brief: string; waitlistLabel: string; placeholder: string; join: string; sending: string; consent: string; privacy: string }
> = {
  en: {
    brief: 'Brief a campaign',
    waitlistLabel: 'Or join the Studio waitlist:',
    placeholder: 'you@company.com',
    join: 'Join',
    sending: 'Sending…',
    consent: 'Invite-only launch.',
    privacy: 'Privacy',
  },
  es: {
    brief: 'Encargar una campaña',
    waitlistLabel: 'O únete a la lista de Studio:',
    placeholder: 'tu@empresa.com',
    join: 'Unirme',
    sending: 'Enviando…',
    consent: 'Acceso por invitación.',
    privacy: 'Privacidad',
  },
};

type CtaActionsProps = {
  location: CtaLocation;
  lang?: WaitlistLang;
  /** Label for the managed-production button; defaults to "Brief a campaign". */
  briefLabel?: string;
};

/**
 * The two actions every page ends on while Studio sign-in is invite-only.
 *
 * Primary: brief the managed studio, the one offer anyone can buy today.
 * Secondary: join the Studio waitlist right here. A Studio link would only lead
 * to a sign-in that answers "waitlisted" after the visitor has already verified
 * their email, so we skip that dead end. Sits inside the accent CTA bands, under
 * each band's own heading and copy.
 */
export function CtaActions({ location, lang = 'en', briefLabel }: CtaActionsProps) {
  const t = strings[lang];
  const { email, setEmail, website, setWebsite, status, message, submit } = useWaitlistForm(location, lang);
  const inputId = useId();
  const statusId = useId();

  return (
    <div className="mt-8">
      <a
        href="/contact"
        onClick={() => trackCta(location, 'managed_brief')}
        className="inline-flex items-center justify-center bg-white px-9 py-5 text-xs font-black uppercase tracking-[0.26em] text-black transition-all hover:-rotate-1 hover:bg-black hover:text-white"
      >
        {briefLabel ?? t.brief}
      </a>

      <form onSubmit={submit} className="relative mt-10 max-w-xl">
        <label
          htmlFor={inputId}
          className="block font-mono text-[10px] font-bold uppercase leading-relaxed tracking-[0.24em] text-white/80"
        >
          {t.waitlistLabel}
        </label>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            id={inputId}
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder={t.placeholder}
            required
            autoComplete="email"
            disabled={status === 'submitting'}
            aria-describedby={statusId}
            className="min-h-12 flex-1 border-b border-white/60 bg-transparent px-1 text-sm font-bold uppercase tracking-[0.12em] text-white placeholder:text-white/45 focus:border-white focus:outline-none disabled:opacity-50"
          />

          {/* Honeypot: off-screen, never announced, never tab-reachable. */}
          <input
            type="text"
            name="website"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="pointer-events-none absolute left-[-9999px] h-0 w-0 opacity-0"
          />

          <button
            type="submit"
            disabled={status === 'submitting'}
            className="min-h-12 bg-black px-7 text-[11px] font-black uppercase tracking-[0.24em] text-white transition-colors hover:bg-white hover:text-black disabled:cursor-wait disabled:opacity-70"
          >
            {status === 'submitting' ? t.sending : t.join}
          </button>
        </div>

        <p
          id={statusId}
          role="status"
          aria-live="polite"
          className="mt-3 min-h-[1.25rem] font-mono text-[10px] font-bold uppercase leading-relaxed tracking-[0.22em] text-white"
        >
          {message}
        </p>
        <p className="mt-1 font-mono text-[10px] uppercase leading-relaxed tracking-[0.2em] text-white/60">
          {t.consent}{' '}
          <a href="/privacy" className="underline underline-offset-4 hover:text-white">
            {t.privacy}
          </a>
        </p>
      </form>
    </div>
  );
}
