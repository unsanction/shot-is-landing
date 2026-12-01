import { useWaitlistForm } from '../../hooks/useWaitlistForm';
import { trackCta } from '../../lib/track';

/**
 * The home page's closing ask. Managed production is the offer anyone can buy
 * today, so it gets the big button. Studio sign-in is invite-only, so the form
 * below it is the Studio waitlist: it promises exactly what the backend's
 * confirmation email says, nothing more.
 */
export function JoinSection() {
  const { email, setEmail, website, setWebsite, status, message, submit } = useWaitlistForm('join_section');

  return (
    <section id="join" className="relative overflow-hidden bg-accent px-5 py-32 text-white md:px-8 md:py-56">
      <div className="carbon-fibre absolute inset-0 opacity-10 mix-blend-overlay" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-5xl">
        <div className="mb-16 text-center md:mb-20">
          <h2 className="mb-8 text-5xl font-black uppercase leading-[0.85] tracking-tight sm:text-6xl md:text-[88px] lg:text-[120px]">
            MAKE ONE. <br />
            <span className="mix-blend-difference">THEN SCALE IT.</span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg font-medium leading-snug text-white/85 md:text-2xl">
            Ship your first batch with our team, or claim an invite to Studio.
          </p>
        </div>

        <a
          href="/contact"
          onClick={() => trackCta('join_section', 'managed_brief')}
          className="mx-auto mb-16 flex min-h-16 max-w-2xl items-center justify-center bg-white px-8 py-5 text-center text-sm font-black uppercase tracking-[0.28em] text-black transition-all hover:-rotate-1 hover:bg-black hover:text-white md:text-base"
        >
          Brief a campaign
        </a>

        <p className="mb-8 text-center font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-white/75">
          Or join the Studio waitlist
        </p>

        <form onSubmit={submit} className="mx-auto flex max-w-2xl flex-col items-center">
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@company.com"
            required
            autoComplete="email"
            disabled={status === 'submitting'}
            aria-describedby="join-status"
            className="input-underlined mb-12 text-center font-black uppercase placeholder:text-white/30 disabled:opacity-50"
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
            className="w-full bg-black py-6 text-base font-black uppercase tracking-[0.3em] text-white transition-all hover:bg-white hover:text-black disabled:cursor-wait disabled:opacity-70 md:py-8 md:text-xl md:tracking-[0.4em]"
          >
            {status === 'submitting' ? 'Sending…' : status === 'joined' ? 'You are on the list' : 'Join waitlist'}
          </button>

          <p
            id="join-status"
            role="status"
            aria-live="polite"
            className={`mt-6 min-h-[1.5rem] text-center font-mono text-[11px] font-bold uppercase tracking-[0.24em] ${
              status === 'error' ? 'text-black' : 'text-white/85'
            }`}
          >
            {message}
          </p>

          <p className="mt-2 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-white/60">
            Invite-only launch ·{' '}
            <a href="/privacy" className="underline underline-offset-4">
              Privacy
            </a>
          </p>
        </form>
      </div>
    </section>
  );
}
