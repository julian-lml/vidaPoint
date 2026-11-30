import Header from "../header";
import LeadForm from "./lead-form";
export const metadata = {
  title: "Request an ACA Insurance Callback | VidaPoint",
  description:
    "Ask VidaPoint about Marketplace health insurance and choose when an agent can reach you.",
  alternates: { canonical: "/request" },
};
export default function RequestPage() {
  return (
    <>
      <a className="skip" href="#request-form">
        Skip to form
      </a>
      <Header form />
      <main className="intake-page">
        <div className="intake-intro">
          <h1>Let’s talk about your coverage.</h1>
          <p>
            Tell us a little about yourself so a VidaPoint agent can help you
            explore ACA Marketplace plans.
          </p>
        </div>
        <LeadForm />
      </main>
    </>
  );
}
