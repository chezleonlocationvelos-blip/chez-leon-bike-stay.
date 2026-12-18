"use client";
export function PrintButton({ label = "Imprimer la carte" }: { label?: string }) {
  return (
    <button type="button" onClick={() => window.print()}
      className="min-h-12 rounded-full bg-accent px-6 font-button font-bold text-charcoal transition hover:bg-[#dfc89f] active:scale-[0.98]">
      {label}
    </button>
  );
}
