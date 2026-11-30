"use client";
import { useState } from "react";
import data from "../public/states.json";
import { MapPin, ArrowRight } from "lucide-react";
const small = new Set("VT NH MA RI CT NJ DE MD DC".split(" "));
export function stateLink(code: string) {
  return "/request?state=" + code;
}
function remember(code: string) {
  try {
    sessionStorage.setItem("vidapoint-state", code);
  } catch {}
}
export default function StateMap() {
  const [hover, setHover] = useState("");
  return (
    <section id="states" className="map-section container">
      <div className="map-intro">
        <MapPin className="pin" size={32} strokeWidth={1.45} />
        <h2>
          Let’s start with <br />
          <em>your state.</em>
        </h2>
        <p>
          Choose where you need coverage. We’ll carry your state into the form
          so your agent knows where to start.
        </p>
        <label className="select-state">
          Choose your state
          <select
            defaultValue=""
            onChange={(e) => {
              const c = e.target.value;
              remember(c);
              location.assign(stateLink(c));
            }}
          >
            <option value="" disabled>
              Select a state
            </option>
            {data.states.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="map-panel">
        <div className="map-caption" style={{ visibility: hover ? "visible" : "hidden" }}>
          <span className="location-dot" />
          {hover}
          <ArrowRight size={15} />
        </div>
        <svg
          className="map"
          viewBox={data.viewBox}
          role="group"
          aria-label="Choose a US state or Washington DC"
        >
          {data.states.map((s) => (
            <a
              key={s.code}
              href={stateLink(s.code)}
              aria-label={"Request help in " + s.name}
              onClick={() => remember(s.code)}
              onMouseEnter={() => setHover(s.name)}
              onMouseLeave={() => setHover("")}
              onFocus={() => setHover(s.name)}
              onBlur={() => setHover("")}
            >
              <title>{s.name}</title>
              <path d={s.path} fillRule="evenodd" />
              {!small.has(s.code) && (
                <text x={s.x} y={s.y}>
                  {s.code}
                </text>
              )}
            </a>
          ))}
        </svg>
        <div className="small-states" aria-label="Smaller states and district">
          {data.states
            .filter((s) => small.has(s.code))
            .map((s) => (
              <a
                key={s.code}
                href={stateLink(s.code)}
                onClick={() => remember(s.code)}
                aria-label={s.name}
                title={s.name}
              >
                {s.code}
              </a>
            ))}
        </div>
      </div>
    </section>
  );
}
