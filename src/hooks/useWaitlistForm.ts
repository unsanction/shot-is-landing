import { FormEvent, useState } from 'react';
import { trackWaitlist, type CtaLocation } from '../lib/track';
import { joinWaitlist, WaitlistError } from '../lib/waitlist';

export type WaitlistStatus = 'idle' | 'submitting' | 'joined' | 'error';
export type WaitlistLang = 'en' | 'es';

/* Matches what the backend mails right after: "You're on the list. We'll email
 * you when a slot opens." Promise nothing the confirmation does not. */
const messages: Record<WaitlistLang, { joined: string; alreadyJoined: string; failed: string }> = {
  en: {
    joined: 'You are on the list. We will email you when a Studio slot opens.',
    alreadyJoined: 'You are already on the list. We will email you when a Studio slot opens.',
    failed: 'Something broke on our side. Email hello@shot.is and we will add you manually.',
  },
  es: {
    joined: 'Ya estás en la lista. Te escribiremos cuando se abra una plaza en Studio.',
    alreadyJoined: 'Ya estabas en la lista. Te escribiremos cuando se abra una plaza en Studio.',
    failed: 'Algo falló de nuestro lado. Escribe a hello@shot.is y te añadimos a mano.',
  },
};

/**
 * One Studio early-access form: the email, the honeypot, and the round trip to
 * the waitlist endpoint. The home page's join section and the CTA bands render
 * their own markup on top of it, so the copy can differ per surface while the
 * submit path and the GA4 waitlist_join event stay the same everywhere.
 */
export function useWaitlistForm(location: CtaLocation, lang: WaitlistLang = 'en') {
  const [email, setEmail] = useState('');
  /** Honeypot — hidden from humans, so a filled value means a bot. */
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<WaitlistStatus>('idle');
  const [message, setMessage] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'submitting') return;

    const t = messages[lang];
    setStatus('submitting');
    setMessage('');

    try {
      const result = await joinWaitlist(email, location, website);
      setMessage(result.alreadyJoined ? t.alreadyJoined : t.joined);
      setStatus('joined');
      setEmail('');
      trackWaitlist(location, result.alreadyJoined ? 'already_joined' : 'joined');
    } catch (error) {
      setMessage(error instanceof WaitlistError ? error.message : t.failed);
      setStatus('error');
      trackWaitlist(location, 'error');
    }
  };

  return { email, setEmail, website, setWebsite, status, message, submit };
}
