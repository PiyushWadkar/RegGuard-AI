type View = "review" | "knowledge";

export function Header({ view, setView }: { view: View; setView: (v: View) => void }) {
  return (
    <header className="border-b" style={{ borderColor: "var(--color-hairline)" }}>
      <div className="max-w-5xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="14" r="12.5" stroke="var(--color-brass)" strokeWidth="1.2" />
            <circle cx="14" cy="14" r="8.5" stroke="var(--color-brass)" strokeOpacity="0.5" strokeWidth="1" strokeDasharray="1.5 2.5" />
            <path d="M14 8L16.2 12.4L21 13.1L17.5 16.5L18.35 21.3L14 19L9.65 21.3L10.5 16.5L7 13.1L11.8 12.4L14 8Z" fill="var(--color-brass)" />
          </svg>
          <div>
            <p className="font-[family-name:var(--font-display)] text-lg leading-none tracking-wide" style={{ color: "var(--color-text-primary)" }}>
              REGGUARD <span style={{ color: "var(--color-brass)" }}>AI</span>
            </p>
            <p className="font-[family-name:var(--font-mono)] text-[9px] tracking-[0.2em] uppercase mt-1" style={{ color: "var(--color-text-faint)" }}>
              Compliance Copilot for Secure Development
            </p>
          </div>
        </div>
        <nav className="flex gap-6 font-[family-name:var(--font-mono)] text-xs tracking-[0.1em] uppercase">
          <button
            onClick={() => setView("review")}
            className="pb-1 border-b-2 transition-colors"
            style={{
              color: view === "review" ? "var(--color-text-primary)" : "var(--color-text-faint)",
              borderColor: view === "review" ? "var(--color-brass)" : "transparent",
            }}
          >
            Review
          </button>
          <button
            onClick={() => setView("knowledge")}
            className="pb-1 border-b-2 transition-colors"
            style={{
              color: view === "knowledge" ? "var(--color-text-primary)" : "var(--color-text-faint)",
              borderColor: view === "knowledge" ? "var(--color-brass)" : "transparent",
            }}
          >
            Knowledge Base
          </button>
        </nav>
      </div>
    </header>
  );
}
