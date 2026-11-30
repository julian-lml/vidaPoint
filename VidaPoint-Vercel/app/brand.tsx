import { ArrowUpRight } from "lucide-react";

export function Brand() {
  return (
    <a href="/" className="brand" aria-label="VidaPoint Insurance Group home">
      <svg
        width="39"
        height="44"
        viewBox="0 0 40 44"
        fill="none"
        aria-hidden="true"
      >
        <path d="M1 5h11l9 24-5 11L1 5Z" fill="currentColor" />
        <path d="m18 22 6-17h9L22 31Z" fill="currentColor" />
        <circle cx="32" cy="33" r="7" fill="#a5c458" />
      </svg>
      <span>
        VidaPoint<small>Insurance Group</small>
      </span>
    </a>
  );
}
export function Cta({
  children = "Get coverage",
  light = false,
}: {
  children?: React.ReactNode;
  light?: boolean;
}) {
  return (
    <a className={"cta " + (light ? "lime" : "pine")} href="/request">
      {children}
      <ArrowUpRight size={18} aria-hidden="true" />
    </a>
  );
}
