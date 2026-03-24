"use client";

export function Logo({ size = 32, white = false }: { size?: number; white?: boolean }) {
  const color = white ? "#FFFFFF" : "#4F6EF7";
  const textColor = white ? "#FFFFFF" : "#1A1F36";

  return (
    <div className="flex items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="40" height="40" rx="10" fill={color} />
        <path
          d="M10 28L15 12H18L22 22L26 12H29L20 32L10 28Z"
          fill="white"
          opacity="0.9"
        />
        <path
          d="M14 26L20 10L26 26"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M16.5 20H23.5"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M20 10L28 18"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
      <span className="font-bold text-lg tracking-tight" style={{ color: textColor }}>
        MAX<span style={{ color }}>.APP</span>
      </span>
    </div>
  );
}
