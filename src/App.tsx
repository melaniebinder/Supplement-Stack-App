import { useEffect, useMemo, useState } from "react";
import { check } from "./engine/check";
import { kb } from "./kb";
import { About } from "./ui/About";
import { Results } from "./ui/Results";
import { FormState, StackForm, newKey } from "./ui/StackForm";

const EMPTY: FormState = { products: [], drugs: [], otherMed: false, noMeds: false, profile: {} };
const STORE = "stack-v1";
const load = (): FormState => {
  try { const s = localStorage.getItem(STORE); return s ? { ...EMPTY, ...JSON.parse(s) } : EMPTY; } catch { return EMPTY; }
};

// Hash routes keep GitHub Pages happy (no server rewrites): #/ is the checker, #/about the About page.
type Route = "check" | "about";
const routeFromHash = (): Route => (location.hash.replace(/^#\/?/, "") === "about" ? "about" : "check");

export default function App() {
  const [route, setRoute] = useState<Route>(routeFromHash);
  useEffect(() => {
    const on = () => { setRoute(routeFromHash()); window.scrollTo({ top: 0 }); };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  useEffect(() => { document.title = route === "about" ? "About · Supplement Stack" : "Supplement Stack"; }, [route]);
  const go = (r: Route) => { location.hash = r === "about" ? "#/about" : "#/"; };
  const [state, setState] = useState<FormState>(load);
  const [showResults, setShowResults] = useState(false);
  useEffect(() => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { /* storage unavailable: fine */ } }, [state]);

  const result = useMemo(
    () => (showResults ? check(kb, { products: state.products, drug_classes: state.drugs, other_medication: state.otherMed, profile: state.profile }) : null),
    [showResults, state],
  );
  const tryExample = (id: string) => {
    const ex = kb.examples.find((e) => e.id === id)!;
    setState({ products: ex.products.map((p) => ({ ...p, key: newKey() })), drugs: ex.drug_classes, otherMed: false, noMeds: ex.drug_classes.length === 0, profile: ex.profile });
    setShowResults(true);
    go("check");
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <nav className="topbar">
        <a className="wordmark" href="#/" onClick={() => setShowResults(false)}>Supplement Stack</a>
        <div className="nav-links">
          <a href="#/" aria-current={route === "check" ? "page" : undefined}>Check</a>
          <a href="#/about" aria-current={route === "about" ? "page" : undefined}>About</a>
          <span className="status" role="note">Prototype · draft data · not medical advice</span>
        </div>
      </nav>
      {route === "about" ? (
        <main><About onStart={() => { setShowResults(false); go("check"); }} onExample={tryExample} /></main>
      ) : (<>
      <header className="hero">
        <p className="eyebrow">Evidence-graded supplement check</p>
        <h1>Find out which supplements you actually need.</h1>
        <p className="tagline">See what the evidence says, what food or habits could replace, and how to take the rest safely together. Every flag links to its source.</p>
        <div className="examples no-print">
          <span className="examples-label">See an example</span>
          {kb.examples.map((e) => (
            <button key={e.id} className="example" onClick={() => tryExample(e.id)}>
              <span className="example-name">{e.persona.split(",")[0]}</span>
              <span className="example-desc">{e.persona.split(",").slice(1).join(",").trim().replace(/"/g, "")}</span>
            </button>
          ))}
        </div>
      </header>
      <main>
        {result ? <Results r={result} onEdit={() => setShowResults(false)} />
          : <StackForm state={state} setState={setState} onCheck={() => { setShowResults(true); window.scrollTo({ top: 0 }); }} />}
      </main>
      </>)}
      <footer>
        <p>
          {kb.ingredients.length} supplements · {kb.interactions.length} interactions · {Object.keys(kb.sources).filter((s) => kb.sources[s].verified).length} verified sources · data built {kb.built_at}
        </p>
        <p>
          <a href="https://github.com/melaniebinder/Supplement-Stack-App" target="_blank" rel="noreferrer">How this works, all sources, and the evidence behind every claim →</a>
        </p>
        <p className="muted">Your stack is stored only in this browser. Nothing is sent anywhere.</p>
      </footer>
    </>
  );
}
