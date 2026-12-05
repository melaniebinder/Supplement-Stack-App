import { kb } from "../kb";

// Live numbers from the knowledge base, so the page can't drift out of date.
const verifiedSources = Object.values(kb.sources).filter((s) => s.verified).length;
const quotes = new Set(Object.values(kb.evidence).flat().map((e) => `${e.source}|${e.quote}`)).size;
const habits = kb.lifestyle.goals.reduce((n, g) => n + g.habits.length, 0);

const FEATURES = [
  {
    title: "Supplements and medications, checked together",
    body: "Most checkers look at drugs or at supplements. This looks at both, plus combinations that only matter together, like several products that each nudge bleeding risk.",
  },
  {
    title: "A daily schedule that just works",
    body: "Iron four hours after thyroid medication. Calcium away from iron. Everything is placed into one realistic day, with the reason for each gap, and exported to your calendar.",
  },
  {
    title: "“You probably don't need this”",
    body: "When food covers a nutrient, or a habit has stronger evidence for your goal, you'll hear it plainly, with what you'd save each month. Never a reason to stop something your doctor prescribed.",
  },
  {
    title: "The evidence behind every answer",
    body: "Each flag and suggestion opens to the exact quote from the trial, review, guideline or drug label it rests on, with a link and the date it was checked.",
  },
];

const PRINCIPLES = [
  { title: "Food and habits first", body: "A supplement is only suggested when food and habits can't plausibly cover it and the evidence is moderate or strong." },
  { title: "Nothing to sell", body: "No affiliate links, no brands, no private label. The answer is never designed to sell you a product." },
  { title: "No source, no claim", body: "If a claim can't be traced to a verified source, it isn't shown. Weak evidence is labeled as weak." },
  { title: "Your data stays with you", body: "No account. Your stack lives in your browser and is never sent anywhere." },
];

const FAQ = [
  { q: "Is this medical advice?", a: "No. It's a prototype that summarizes published evidence to help you have a better conversation with your pharmacist or doctor. Don't start, stop or change anything without them." },
  { q: "Where does the evidence come from?", a: "Randomized trials, Cochrane and other systematic reviews, clinical guidelines (such as USPSTF and the American Academy of Sleep Medicine), FDA drug labels and NIH resources. Every quote is stored and re-checked automatically against its source." },
  { q: "Has a professional reviewed it?", a: "Not yet, which is why it's labeled draft. Every claim is sourced, but a pharmacist and a dietitian still need to sign off before it's ready for real-world use." },
  { q: "Which supplements are covered?", a: `It covers ${kb.ingredients.length} of the most commonly used supplements: vitamins, minerals, botanicals, protein and greens powders, electrolytes and pre-workouts. More will be added the same way: sourced, graded and verified first.` },
  { q: "What about multivitamins, greens powders or pre-workouts?", a: "Start from a typical multivitamin, greens powder, electrolyte mix or pre-workout and edit the amounts to match your label. Photo scanning of the Supplement Facts panel is planned." },
];

export function About({ onStart, onExample }: { onStart: () => void; onExample: (id: string) => void }) {
  return (
    <div className="about-page">
      <header className="hero about-hero">
        <p className="eyebrow">About Supplement Stack</p>
        <h1>A second opinion on your supplement shelf.</h1>
        <p className="tagline">
          Check what you take against your medications, see what the evidence actually says, and find out what food or habits could do instead, in a couple of minutes.
        </p>
        <div className="about-cta">
          <button className="primary big" onClick={onStart}>Check my stack</button>
          <button className="ghost" onClick={() => onExample("FX-003")}>See an example</button>
        </div>
      </header>

      <section className="about-sec">
        <h2>The problem</h2>
        <div className="problem-grid">
          <p><strong>Everyone is selling one more pill.</strong> Supplement advice mostly comes from people who profit from it, so “eat more beans” rarely makes the list.</p>
          <p><strong>Interactions are hidden.</strong> Some common supplements change how medications work, and that information lives in clinical databases, not on labels.</p>
          <p><strong>Evidence is invisible.</strong> A claim backed by large trials looks exactly like one backed by a single small study.</p>
        </div>
      </section>

      <section className="about-sec">
        <h2>What you get</h2>
        <div className="feature-grid">
          {FEATURES.map((f, i) => (
            <article key={f.title} className="feature">
              <span className="feature-num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about-sec preview-sec">
        <div>
          <h2>One realistic day</h2>
          <p className="tagline">
            Someone taking thyroid medication, iron and calcium gets a schedule where every rule from the drug label is met, and an explanation for each gap.
          </p>
          <button className="link" onClick={() => onExample("FX-003")}>See the full example →</button>
        </div>
        <ol className="schedule preview" aria-label="Example schedule">
          <li><div className="time"><span className="num">7:00</span><span className="slot">On waking</span></div><div><strong>Thyroid medication</strong><ul className="reasons"><li>Empty stomach, 30–60 minutes before breakfast</li></ul></div></li>
          <li><div className="time"><span className="num">15:30</span><span className="slot">Mid-afternoon</span></div><div><strong>Iron</strong><ul className="reasons"><li>At least 4 h after thyroid medication</li></ul></div></li>
          <li><div className="time"><span className="num">18:30</span><span className="slot">Dinner</span></div><div><strong>Calcium</strong><ul className="reasons"><li>At least 2 h away from iron</li></ul></div></li>
        </ol>
      </section>

      <section className="about-sec">
        <h2>How it works</h2>
        <ol className="steps">
          <li><span className="feature-num">01</span><div><h3>Add what you take</h3><p>Search by name or nickname, add amounts if you know them, or start from a typical multivitamin.</p></div></li>
          <li><span className="feature-num">02</span><div><h3>Add your medications</h3><p>Pick from a short list in everyday language, from birth control to thyroid medication to acid reducers.</p></div></li>
          <li><span className="feature-num">03</span><div><h3>Get answers you can act on</h3><p>What to discuss with a pharmacist, when to take each thing, what you're getting too much of, and what you might not need.</p></div></li>
        </ol>
      </section>

      <section className="about-sec">
        <h2>What we stand for</h2>
        <div className="principles">
          {PRINCIPLES.map((p) => (
            <div key={p.title}><h3>{p.title}</h3><p>{p.body}</p></div>
          ))}
        </div>
      </section>

      <section className="about-sec">
        <h2>Built on evidence you can check</h2>
        <dl className="stats about-stats">
          <div><dt>Supplements covered</dt><dd>{kb.ingredients.length}</dd></div>
          <div><dt>Interactions mapped</dt><dd>{kb.interactions.length}</dd></div>
          <div><dt>Verified sources</dt><dd>{verifiedSources}</dd></div>
          <div><dt>Stored quotes</dt><dd>{quotes}</dd></div>
        </dl>
        <p className="fine">Plus {habits} graded food and habit alternatives. Every number on this page comes from the live dataset.</p>
      </section>

      <section className="about-sec founder">
        <h2>Why I built this</h2>
        <blockquote>
          <p>Everywhere I looked, someone was selling one more supplement, when for most people, food already covers what they need. Then I started taking thyroid medication, and my pharmacist warned me that some of the supplements I took could interfere with it, something no supplement label or app had ever mentioned.</p>
          <p>So I built the tool I wanted: one that checks supplements and medications together, tells you plainly when you probably don't need something, and shows the evidence behind every answer instead of asking you to trust it.</p>
        </blockquote>
        <p className="fine">Melanie Binder, creator</p>
      </section>

      <section className="about-sec">
        <h2>Questions</h2>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
          ))}
        </div>
      </section>

      <section className="about-sec closing">
        <h2>Take two minutes to check your stack.</h2>
        <div className="about-cta">
          <button className="primary big" onClick={onStart}>Check my stack</button>
        </div>
        <p className="fine">Prototype with draft data. Not medical advice.</p>
      </section>
    </div>
  );
}
