const questions = [
  [
    "Can I ask for help without a permanent address?",
    "Yes. Use the ZIP code for the area where you’re staying. VidaPoint’s inquiry form doesn’t ask for a street address. An agent can discuss the next steps for your situation.",
  ],
  [
    "What if I don’t have a phone or email?",
    "You can still send a request. If you leave both contact fields empty, call VidaPoint at (754) 217-6986 when you have access to a phone. Tell the agent the name you used on the form.",
  ],
  [
    "Can I ask about coverage for my family?",
    "Yes. Start with your own contact details. You can talk through household needs, preferred doctors, prescriptions, and costs with the agent.",
  ],
  [
    "Does this sign me up for insurance?",
    "Sending the form requests a conversation. You decide whether to apply after discussing the plans, costs, eligibility, and enrollment timing for your situation.",
  ],
  [
    "When will an agent contact me?",
    "Choose a preferred date and time in your local time zone, or leave it open. An agent will use the phone number or email you share to confirm the conversation.",
  ],
];
export default function Faq() {
  return (
    <section id="questions" className="container faq">
      <div>
        <h2>
          Questions, <br />
          <em>answered.</em>
        </h2>
        <a className="text-link" href="/request">
          Ask an agent <span aria-hidden="true">↗</span>
        </a>
      </div>
      <div>
        {questions.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <span aria-hidden="true" className="plus" />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
