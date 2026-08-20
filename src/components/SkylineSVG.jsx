import { useState } from 'react';

let globalId = 0;
function getUniqueId() {
  return `skyline-glow-${++globalId}`;
}

export default function SkylineSVG({ glowColor = '#00c853', glowIntensity = 0.3 }) {
  const [filterId] = useState(getUniqueId);

  return (
    <svg
      className="absolute bottom-0 left-0 w-full"
      viewBox="0 0 1200 200"
      preserveAspectRatio="xMidYMax slice"
      style={{ height: '18vh', minHeight: '100px' }}
    >
      <defs>
        <filter id={filterId}>
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feFlood floodColor={glowColor} floodOpacity={glowIntensity} result="color" />
          <feComposite in="color" in2="blur" operator="in" result="glow" />
          <feMerge>
            <feMergeNode in="glow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={glowColor} stopOpacity={glowIntensity * 0.4} />
          <stop offset="100%" stopColor="#0a0e1a" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      <g filter={`url(#${filterId})`}>
        {/* Minar-e-Pakistan */}
        <g transform="translate(180, 0)">
          <rect x="-3" y="40" width="6" height="160" fill="#0d1117" />
          <rect x="-8" y="35" width="16" height="8" fill="#0d1117" />
          <rect x="-12" y="28" width="24" height="10" fill="#0d1117" rx="2" />
          <ellipse cx="0" cy="22" rx="6" ry="8" fill="#0d1117" />
          <rect x="-1" y="12" width="2" height="12" fill="#0d1117" />
          <circle cx="0" cy="11" r="2" fill="#0d1117" />
          <rect x="-20" y="180" width="40" height="20" fill="#0d1117" rx="2" />
          <rect x="-30" y="185" width="60" height="15" fill="#0d1117" rx="3" />
        </g>

        {/* Faisal Mosque */}
        <g transform="translate(550, 0)">
          <polygon points="-50,100 0,50 50,100" fill="#0d1117" />
          <polygon points="-45,100 0,55 45,100" fill="#0f1520" />
          <rect x="-2" y="40" width="4" height="20" fill="#0d1117" />
          <ellipse cx="0" cy="36" rx="3" ry="5" fill="#0d1117" />
          <rect x="-55" y="95" width="110" height="10" fill="#0d1117" rx="2" />
          {/* Minarets */}
          <rect x="-60" y="40" width="4" height="65" fill="#0d1117" />
          <ellipse cx="-58" cy="37" rx="3" ry="5" fill="#0d1117" />
          <rect x="56" y="40" width="4" height="65" fill="#0d1117" />
          <ellipse cx="58" cy="37" rx="3" ry="5" fill="#0d1117" />
          <rect x="-40" y="55" width="3" height="50" fill="#0d1117" />
          <ellipse cx="-38.5" cy="52" rx="2.5" ry="4" fill="#0d1117" />
          <rect x="37" y="55" width="3" height="50" fill="#0d1117" />
          <ellipse cx="38.5" cy="52" rx="2.5" ry="4" fill="#0d1117" />
        </g>

        {/* City buildings left cluster */}
        <g>
          <rect x="30" y="120" width="25" height="80" fill="#0d1117" rx="1" />
          <rect x="60" y="100" width="20" height="100" fill="#0d1117" rx="1" />
          <rect x="85" y="130" width="30" height="70" fill="#0d1117" rx="1" />
          <rect x="120" y="110" width="18" height="90" fill="#0d1117" rx="1" />
          <rect x="145" y="140" width="22" height="60" fill="#0d1117" rx="1" />
        </g>

        {/* City buildings center-left */}
        <g>
          <rect x="250" y="115" width="28" height="85" fill="#0d1117" rx="1" />
          <rect x="285" y="135" width="20" height="65" fill="#0d1117" rx="1" />
          <rect x="310" y="100" width="15" height="100" fill="#0d1117" rx="1" />
          <rect x="330" y="125" width="25" height="75" fill="#0d1117" rx="1" />
          <rect x="365" y="145" width="18" height="55" fill="#0d1117" rx="1" />
          <rect x="390" y="110" width="22" height="90" fill="#0d1117" rx="1" />
        </g>

        {/* City buildings center-right */}
        <g>
          <rect x="650" y="120" width="22" height="80" fill="#0d1117" rx="1" />
          <rect x="680" y="105" width="18" height="95" fill="#0d1117" rx="1" />
          <rect x="705" y="130" width="28" height="70" fill="#0d1117" rx="1" />
          <rect x="740" y="115" width="15" height="85" fill="#0d1117" rx="1" />
          <rect x="760" y="140" width="20" height="60" fill="#0d1117" rx="1" />
        </g>

        {/* City buildings right cluster */}
        <g>
          <rect x="830" y="110" width="25" height="90" fill="#0d1117" rx="1" />
          <rect x="860" y="130" width="20" height="70" fill="#0d1117" rx="1" />
          <rect x="890" y="100" width="18" height="100" fill="#0d1117" rx="1" />
          <rect x="915" y="120" width="30" height="80" fill="#0d1117" rx="1" />
          <rect x="955" y="140" width="22" height="60" fill="#0d1117" rx="1" />
          <rect x="985" y="115" width="15" height="85" fill="#0d1117" rx="1" />
          <rect x="1010" y="135" width="25" height="65" fill="#0d1117" rx="1" />
          <rect x="1045" y="120" width="20" height="80" fill="#0d1117" rx="1" />
          <rect x="1075" y="145" width="18" height="55" fill="#0d1117" rx="1" />
          <rect x="1100" y="110" width="22" height="90" fill="#0d1117" rx="1" />
          <rect x="1130" y="130" width="30" height="70" fill="#0d1117" rx="1" />
          <rect x="1165" y="120" width="20" height="80" fill="#0d1117" rx="1" />
        </g>

        {/* Towers with antennas */}
        <rect x="450" y="85" width="10" height="115" fill="#0d1117" />
        <rect x="453" y="75" width="4" height="12" fill="#0d1117" />
        <circle cx="455" cy="73" r="2" fill="#0d1117" />

        <rect x="1050" y="90" width="8" height="110" fill="#0d1117" />
        <rect x="1052" y="80" width="4" height="12" fill="#0d1117" />
        <circle cx="1054" cy="78" r="2" fill="#0d1117" />
      </g>

      {/* Water reflection */}
      <rect x="0" y="190" width="1200" height="10" fill="url(#waterGrad)" />
    </svg>
  );
}
