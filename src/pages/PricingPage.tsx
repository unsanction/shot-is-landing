import { HomeFooter } from '../components/home/HomeFooter';
import { HomeNav } from '../components/home/HomeNav';
import { PricingCards } from '../components/home/PricingSection';
import { launchOffer } from '../data/pricing';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';

const pricingFacts = [
  {
    title: 'What $4.99 buys',
    body: 'One real AI video generation in SHOT.IS Studio — no monthly subscription. Model, duration, and credit cost are shown before you hit run.',
  },
  {
    title: 'Why video packs exist',
    body: 'One video is rarely enough for paid social. Packs are for teams testing 10+ hooks, creators, or product angles a week.',
  },
  {
    title: 'When managed production wins',
    body: 'When you want finished, test-ready ad variants — direction, references, human QA, and final edits — without operating another tool.',
  },
];

export function PricingPage() {
  useRevealOnScroll();

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="grain" aria-hidden="true" />
      <HomeNav />

      <main>
        <section className="px-5 pb-20 pt-36 md:px-8 md:pb-28 md:pt-44">
          <div className="mx-auto max-w-6xl">
            <h1 className="max-w-6xl text-[clamp(2.4rem,7vw,6.5rem)] font-extrabold uppercase leading-[0.88] tracking-tight">
              Simple pricing. No mystery math.
            </h1>
            <p className="mt-10 max-w-2xl text-lg font-medium leading-relaxed text-white/65 md:text-xl">
              Let our managed team produce your next batch, quoted per brief — or join the Studio waitlist at{' '}
              {launchOffer.price} per video.
            </p>
          </div>
        </section>

        <section className="bg-[#050505] px-5 py-20 md:px-8 md:py-28">
          <div className="mx-auto max-w-7xl">
            <PricingCards location="pricing_page" />
          </div>
        </section>

        <section className="bg-white px-5 py-24 text-black md:px-8 md:py-32">
          <div className="mx-auto max-w-6xl">
            <div className="mb-14 max-w-4xl">
              <h2 className="text-4xl font-black uppercase leading-[0.92] tracking-tight sm:text-5xl md:text-[68px]">
                One render is not a campaign.
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {pricingFacts.map((fact, index) => (
                <article
                  key={fact.title}
                  data-reveal
                  className="reveal-text rounded-[4px] border border-black/10 p-6 md:p-8"
                  style={{ transitionDelay: `${index * 0.08}s` }}
                >
                  <h3 className="text-2xl font-black uppercase leading-none tracking-tight">{fact.title}</h3>
                  <p className="mt-5 text-base font-medium leading-relaxed text-black/60">{fact.body}</p>
                </article>
              ))}
            </div>
            <p className="mt-12 max-w-3xl text-base font-medium leading-relaxed text-black/60 md:text-lg">
              Budgeting across vendors? See{' '}
              <a href="/blog/ai-ugc-ads-cost" className="underline underline-offset-4 hover:text-accent">
                what AI UGC ads cost
              </a>{' '}
              with tools, studios, and human creators, and the{' '}
              <a href="/compare/ai-ugc-ad-tools" className="underline underline-offset-4 hover:text-accent">
                AI UGC ad tools compared
              </a>
              .
            </p>
          </div>
        </section>
      </main>

      <HomeFooter />
    </div>
  );
}

export default PricingPage;
