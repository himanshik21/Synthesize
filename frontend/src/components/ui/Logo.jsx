export default function Logo({ className = "h-9 w-9" }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="10" fill="#0b0b0c" />
      <path d="M9 11h14M9 16h14M9 21h8" stroke="#e4f9a0" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}
