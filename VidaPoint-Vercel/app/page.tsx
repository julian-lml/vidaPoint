import Header from "./header";
import { Brand, Cta } from "./brand";
import StateMap from "./state-map";
import Faq from "./faq";
import Water from "./water";
import { ArrowDown, MapPin, MessagesSquare, CalendarClock } from "lucide-react";

const steps = [
  {
    title: "Start with where you are.",
    body: "Use the ZIP code where you’re staying. You can ask for help even if your address changes or you don’t have a place of your own.",
    icon: MapPin,
  },
  {
    title: "Pick a moment that works.",
    body: "Tell us when you can talk. If a call is hard to take, share an email address. If neither works, you can call VidaPoint yourself.",
    icon: CalendarClock,
  },
  {
    title: "Bring your questions.",
    body: "Is your doctor in the network? What might a refill cost? An agent can help you check the details before you decide whether to apply.",
    icon: MessagesSquare,
  },
];
import { origin } from "./site-origin";
export const metadata = { alternates: { canonical: origin + "/" } };
export default function Home() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "VidaPoint Insurance Group",
              url: origin,
              logo: origin + "/favicon.svg",
            }),
          }}
        />
        <section className="water-hero">
          <Water />
          <div className="hero-layout">
            <div className="hero-story">
              <h1>
                <span className="tide-word">Health</span>{" "}
                <span className="tide-word">insurance,</span>
                <br />
                <span className="tide-word">with</span>{" "}
                <span className="tide-word">someone</span>
                <br />
                <em><span className="tide-word">in your</span>{" "}<span className="tide-word">corner.</span></em>
              </h1>
              <p>
                Choosing an ACA Marketplace plan can raise a lot of questions.
                Talk with a VidaPoint agent about your doctors, your
                prescriptions, and what fits your budget.
              </p>
              <Cta />
            </div>
            <figure className="hero-window">
              <img src="/hero.webp" alt="" fetchPriority="high" />
            </figure>
          </div>
          <a className="water-scroll" href="#states">
            <ArrowDown size={16} /> Explore by state
          </a>
        </section>
        <StateMap />
        <section id="how" className="guide">
          <div className="container guide-layout">
            <div className="guide-intro">
              <h2>
                What happens
                <br />
                <em>after you ask?</em>
              </h2>
              <p>
                A short request gives your agent a place to start. You decide
                how the conversation continues.
              </p>
              <Cta />
            </div>
            <ol>
              {steps.map(({ title, body, icon: Icon }, i) => (
                <li key={title}>
                  <div className="guide-step">
                    <span>Step {i + 1} of 3</span>
                    <Icon size={27} strokeWidth={1.4} />
                  </div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <Faq />
        <section className="handoff container">
          <div>
            <h2>
              Take the next step
              <br />
              <em>in your own time.</em>
            </h2>
            <p>
              Open the request form here, or scan the code to take it with you
              on your phone.
            </p>
            <Cta>Request a conversation</Cta>
          </div>
          <a className="qr" href="/request">
            <img
              width="130"
              height="130"
              src="/form-qr.png"
              alt="QR code to the VidaPoint request form"
            />
            <span>Scan to get coverage</span>
          </a>
        </section>
      </main>
      <footer className="container">
        <Brand />
        <p>
          Independent insurance agency. Plan availability, costs, and enrollment
          eligibility vary by location and individual circumstances.
        </p>
        <a href="/request">Contact VidaPoint</a>
      </footer>
    </>
  );
}
