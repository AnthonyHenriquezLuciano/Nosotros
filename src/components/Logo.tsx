export function Logo({ claro = false, tamano = 23 }: { claro?: boolean; tamano?: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg viewBox="0 0 32 32" width={tamano + 9} height={tamano + 9} aria-hidden="true">
        <path
          d="M16 28S4 20.5 4 11.5A6.5 6.5 0 0 1 16 8a6.5 6.5 0 0 1 12 3.5C28 20.5 16 28 16 28z"
          fill={claro ? "#86B087" : "#0A5A3C"}
        />
        <circle cx="16" cy="14.5" r="4.6" fill="#D4A72C" />
        <path d="M16 12.4v4.2" stroke={claro ? "#0E1A15" : "#0A5A3C"} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span
        className={`font-extrabold tracking-tight ${claro ? "text-marfil" : "text-bosque"}`}
        style={{ fontSize: tamano }}
      >
        nosotros<span className="text-dorado">.</span>
      </span>
    </span>
  );
}
