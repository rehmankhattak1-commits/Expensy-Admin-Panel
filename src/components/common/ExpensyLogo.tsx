import React from 'react';

interface ExpensyLogoProps {
  className?: string;
  size?: number;
}

export const ExpensyLogo: React.FC<ExpensyLogoProps> = ({ className = 'w-10 h-10', size }) => {
  const style = size ? { width: size, height: size } : undefined;

  return (
    <svg
      viewBox="0 0 100 100"
      className={`${className} shrink-0`}
      style={style}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Outer Segmented Ring */}
      {/* Top-Right Arc: Green */}
      <path
        d="M 50 5 A 45 45 0 0 1 95 50"
        stroke="#22C55E"
        strokeWidth="7"
        strokeLinecap="butt"
      />
      {/* Top-Left Arc: Yellow */}
      <path
        d="M 5 50 A 45 45 0 0 1 50 5"
        stroke="#EAB308"
        strokeWidth="7"
        strokeLinecap="butt"
      />
      {/* Bottom Half Arc: Purple */}
      <path
        d="M 95 50 A 45 45 0 0 1 5 50"
        stroke="#6B21A8"
        strokeWidth="7"
        strokeLinecap="butt"
      />

      {/* Inner White Border Ring & Solid Purple Badge */}
      <circle
        cx="50"
        cy="50"
        r="37"
        fill="#5B1389"
        stroke="#FFFFFF"
        strokeWidth="3.5"
      />

      {/* Center 'E' Typography */}
      <text
        x="50"
        y="52"
        textAnchor="middle"
        dominantBaseline="central"
        fill="#FFFFFF"
        fontSize="44"
        fontWeight="800"
        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      >
        E
      </text>
    </svg>
  );
};
