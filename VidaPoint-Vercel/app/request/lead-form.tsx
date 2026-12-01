"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import states from "../../public/states.json";
import { consentText } from "../lead-options";
export default function LeadForm() {
  const [submitted, setSubmitted] = useState(false),
    [state, setState] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [reachable, setReachable] = useState(false),
    [timeZone, setTimeZone] = useState("");
  const requestId = useRef(""),
    form = useRef<HTMLFormElement>(null),
    heading = useRef<HTMLHeadingElement>(null),
    locked = useRef(false);
  useEffect(() => {
    setTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    const code = new URLSearchParams(location.search).get("state");
    if (states.states.some((s) => s.code === code)) setState(code || "");
  }, []);
  useEffect(() => {
    if (submitted) heading.current?.focus();
  }, [submitted]);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (locked.current) return;
    const f = form.current!;
    const data = Object.fromEntries(new FormData(f));
    const ssnInput = f.elements.namedItem("ssn") as HTMLInputElement;
    const ssn = ssnInput.value.replace(/[\s\u2010-\u2014-]/g, "");
    if (ssnInput.value.trim() && !/^[0-9]{9}$/.test(ssn)) {
      ssnInput.setCustomValidity("Enter all nine digits, or leave this field blank.");
      ssnInput.reportValidity();
      return;
    }
    data.ssn = ssn;
    const localTime = String(data.appointment || "");
    if (localTime) {
      const instant = new Date(localTime);
      const localMinute = new Date(
        instant.getTime() - instant.getTimezoneOffset() * 60000,
      );
      if (
        !Number.isFinite(instant.getTime()) ||
        instant.getTime() <= Date.now() ||
        localMinute.toISOString().slice(0, 16) !== localTime
      ) {
        setError(
          "Choose a future date and time that exists in your local time zone.",
        );
        return;
      }
      data.appointment = instant.toISOString();
    }
    data.timezone = timeZone;
    if (state) data.state = state;
    locked.current = true;
    setBusy(true);
    setError("");
    requestId.current ||= crypto.randomUUID();
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, requestId: requestId.current }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        error?: string;
        replay?: boolean;
      };
      if (!response.ok)
        throw new Error(
          result.error || "We couldn’t confirm your request. Please try again.",
        );
      setReachable(
        Boolean(
          String(data.email || "").trim() || String(data.phone || "").trim(),
        ),
      );
      setSubmitted(true);
      if (!result.replay) {
        window.dispatchEvent(new Event("vidapoint:lead_submitted"));
        const w = window as Window & { dataLayer?: object[] };
        (w.dataLayer ??= []).push({ event: "lead_submitted" });
      }
      f.reset();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Please check your connection and try again.",
      );
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div className="form-card" id="request-form">
      {submitted ? (
        <div role="status">
          <div className="success-icon">
            <Check />
          </div>
          <h2 ref={heading} tabIndex={-1}>
            Request received.
          </h2>
          <p>
            {reachable
              ? "VidaPoint has your preferred contact time. An agent can follow up using the details you shared to arrange a conversation."
              : "When you have access to a phone, call VidaPoint at (754) 217-6986. Give the agent the name you used on this form so they can find your request."}
          </p>
          <p>
            Your coverage and appointment time will be discussed with an agent.
          </p>
          <a href="/" className="text-link">
            Return to VidaPoint
          </a>
        </div>
      ) : (
        <>
          <form onSubmit={submit} ref={form}>
            <p className="field-hint">Fields marked with an asterisk (*) are required.</p>
            <fieldset>
              <legend>About you</legend>
              <div className="pair">
                <label>
                  First name <span aria-hidden="true">*</span>
                  <input
                    required
                    maxLength={80}
                    name="firstName"
                    autoComplete="given-name"
                    pattern=".*\S.*"
                  />
                </label>
                <label>
                  Last name <span aria-hidden="true">*</span>
                  <input
                    required
                    maxLength={80}
                    name="lastName"
                    autoComplete="family-name"
                    pattern=".*\S.*"
                  />
                </label>
              </div>
              <div className="pair">
                <label>
                  ZIP code <span aria-hidden="true">*</span>
                  <input
                    required
                    inputMode="numeric"
                    pattern="[0-9]{5}"
                    title="Enter a five-digit ZIP code"
                    maxLength={5}
                    name="postalCode"
                    autoComplete="postal-code"
                  />
                </label>
                <label>
                  Date of birth <span aria-hidden="true">*</span>
                  <input
                    name="dateOfBirth"
                    type="date"
                    min="1900-01-01"
                    max={today}
                    required
                    autoComplete="bday"
                  />
                </label>
              </div>
              <label htmlFor="ssn">Social Security number</label>
              <input
                id="ssn"
                name="ssn"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                onInput={(event) => event.currentTarget.setCustomValidity("")}
                aria-describedby="ssn-hint"
              />
              <p id="ssn-hint" className="field-hint">
                You can leave this blank. If you enter nine digits, VidaPoint will store them in your enrollment contact record.
                You can request a call without it.
              </p>
            </fieldset>
            <fieldset>
              <legend>How can we reach you?</legend>
              <p className="field-hint">
                Share a phone number or email if you’d like an agent to reach
                you. You can also send your request and call us yourself.
              </p>
              <label>
                Phone
                <input
                  name="phone"
                  autoComplete="tel"
                  type="tel"
                  maxLength={25}
                  placeholder="(555) 555-0123"
                />
              </label>
              <label>
                Email
                <input
                  name="email"
                  type="email"
                  maxLength={254}
                  autoComplete="email"
                />
              </label>
              <label>
                When is a good time to reach you?
                <input type="datetime-local" name="appointment" step="60" />
                <small>
                  Your local time
                  {timeZone ? " (" + timeZone.replaceAll("_", " ") + ")" : ""}.
                  Leave blank if any time works. An agent will confirm the
                  appointment.
                </small>
              </label>
            </fieldset>
            <fieldset>
              <legend>Household &amp; income</legend>
              <p className="field-hint">
                Estimates are welcome. These details can help your agent prepare
                for a conversation about costs.
              </p>
              <div className="household">
                <div className="pair">
                  <label>
                    Annual household income ($)
                    <input
                      type="number"
                      name="annualIncome"
                      min="0"
                      max="999999999"
                      step="0.01"
                      inputMode="decimal"
                      placeholder="45,000"
                    />
                  </label>
                  <label>
                    Projected income for 2027 ($)
                    <input
                      type="number"
                      name="projectedIncome"
                      min="0"
                      max="999999999"
                      step="0.01"
                      inputMode="decimal"
                      placeholder="50,000"
                    />
                  </label>
                </div>
                <label>
                  Number of household members
                  <input
                    type="number"
                    name="householdSize"
                    min="1"
                    max="999"
                    step="1"
                    inputMode="numeric"
                  />
                  <small>
                    Include yourself, your spouse, and any dependents.
                  </small>
                </label>
              </div>
            </fieldset>
            <div>
              <label className="consent">
                <input type="checkbox" name="consent" value="yes" required />
                <span>{consentText} <span aria-hidden="true">*</span></span>
              </label>
              <p className="field-hint">
                Submitting a request does not enroll you in a plan.
              </p>
            </div>
            <input
              className="trap"
              name="website"
              tabIndex={-1}
              aria-hidden="true"
              autoComplete="off"
            />
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <div className="form-actions">
              <button type="submit" className="cta pine" disabled={busy}>
                {busy ? "Sending…" : "Send my request"}
                <ArrowRight size={17} />
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
