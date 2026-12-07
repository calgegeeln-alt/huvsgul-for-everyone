import React, { useState } from 'react';
import { ROUTE_STOPS } from '../data/khuvsgulData';
import type { RouteStop } from '../types';

interface InteractiveMapProps {
  activeStep: number;
  visitedSteps: number[];
  onSelectStep: (step: number) => void;
  expanded?: boolean;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  activeStep,
  visitedSteps,
  onSelectStep,
  expanded = false,
}) => {
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);

  // Unique visible pins (step 1 & 7 share Murun city)
  const pinStops = ROUTE_STOPS.slice(0, 6);
  const highlightedStep = hoveredStep ?? activeStep;
  const activeStopObj: RouteStop =
    ROUTE_STOPS.find((s) => s.step === highlightedStep) ?? ROUTE_STOPS[0];

  // Smooth closed route path following 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7(Murun)
  const mainRouteD =
    'M 182 254 Q 148 244 122 224 Q 158 192 196 168 Q 166 146 145 118 Q 222 108 294 126 Q 198 62 78 76';
  const returnRouteD = 'M 78 76 Q 68 175 115 215 Q 142 246 182 254';

  const getPinColor = (step: number) => {
    const isActive =
      activeStep === step || (step === 1 && activeStep === 7);
    const isVisited =
      visitedSteps.includes(step) || (step === 1 && visitedSteps.includes(7));
    if (isActive) return '#083963';
    if (isVisited) return '#1F7A45';
    return '#1677C5';
  };

  return (
    <div className="w-full select-none">
      <div
        className={`relative w-full overflow-hidden rounded-lg border border-slate-200 bg-[#EBF3EB] ${
          expanded ? 'aspect-[16/11]' : 'aspect-[6/5]'
        }`}
      >
        <svg
          viewBox="0 0 360 300"
          className="w-full h-full block"
          role="img"
          aria-label="Хөвсгөл аймгийн 7 алхамт аяллын маршрутын интерактив зураг"
        >
          <defs>
            <linearGradient id="terrainBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E1EEE2" />
              <stop offset="55%" stopColor="#ECF4EC" />
              <stop offset="100%" stopColor="#E6EFEA" />
            </linearGradient>
            <linearGradient id="lakeWater" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5AA9E0" />
              <stop offset="100%" stopColor="#2679BC" />
            </linearGradient>
            <filter id="pinShadow" x="-30%" y="-20%" width="160%" height="160%">
              <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodColor="#083963" floodOpacity="0.24" />
            </filter>
          </defs>

          {/* Base terrain */}
          <rect x="0" y="0" width="360" height="300" fill="url(#terrainBg)" />

          {/* Stylized Khuvsgul aimag soft boundary */}
          <path
            d="M 42 52 L 128 24 L 245 20 L 330 62 L 340 165 L 288 264 L 195 288 L 95 276 L 34 210 L 24 118 Z"
            fill="#F3F8F2"
            stroke="#C7DBC8"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />

          {/* Subtle green taiga patches */}
          <ellipse cx="105" cy="96" rx="46" ry="34" fill="#D5E8D6" opacity="0.65" />
          <ellipse cx="268" cy="116" rx="52" ry="40" fill="#D2E6D4" opacity="0.6" />
          <ellipse cx="152" cy="138" rx="34" ry="42" fill="#CBE1CD" opacity="0.7" />
          <ellipse cx="222" cy="195" rx="48" ry="26" fill="#DCEBD9" opacity="0.55" />

          {/* Subtle elevation ridge icons for Khoridol Saridag */}
          <g fill="#B3CBB6" opacity="0.75">
            <path d="M 134 106 L 143 92 L 152 106 Z" />
            <path d="M 144 109 L 154 95 L 164 109 Z" />
            <path d="M 126 125 L 135 112 L 144 125 Z" />
            <path d="M 276 112 L 285 98 L 294 112 Z" />
          </g>

          {/* Shishged River (northwest) */}
          <path
            d="M 20 68 Q 52 72 78 76 Q 100 84 114 66 Q 124 54 134 42"
            fill="none"
            stroke="#6EB4E4"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Small Darkhad lakes */}
          <ellipse cx="96" cy="60" rx="8" ry="4.5" fill="#7ABBE6" opacity="0.85" />
          <ellipse cx="78" cy="94" rx="6" ry="3.5" fill="#7ABBE6" opacity="0.8" />

          {/* Uur River (east) */}
          <path
            d="M 255 58 Q 274 96 294 126 Q 306 164 282 212"
            fill="none"
            stroke="#7BBCE6"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Egiin River flowing out of Lake Khuvsgul */}
          <path
            d="M 200 176 Q 218 202 252 216 Q 272 224 316 218"
            fill="none"
            stroke="#64ACE0"
            strokeWidth="2.6"
            strokeLinecap="round"
          />

          {/* Delgermurun River passing Murun */}
          <path
            d="M 76 266 Q 134 252 182 254 Q 228 256 276 268"
            fill="none"
            stroke="#75B8E5"
            strokeWidth="2.6"
            strokeLinecap="round"
          />

          {/* Lake Khuvsgul main silhouette */}
          <path
            d="M 206 46
               C 218 46, 224 58, 221 76
               C 218 92, 226 108, 220 126
               C 215 142, 210 158, 202 175
               C 198 181, 190 178, 189 170
               C 188 156, 184 142, 186 124
               C 188 108, 183 90, 188 72
               C 192 56, 198 46, 206 46 Z"
            fill="url(#lakeWater)"
            stroke="#1C68A6"
            strokeWidth="1"
          />
          {/* Modon Khui island */}
          <ellipse cx="204" cy="112" rx="3.2" ry="5.2" fill="#D2E6D4" />

          {/* Compass mark (top right) */}
          <g transform="translate(332, 28)" opacity="0.65">
            <circle cx="0" cy="0" r="11" fill="#FFFFFF" fillOpacity="0.7" stroke="#CBD5E1" strokeWidth="1" />
            <path d="M 0 -7 L 2.5 1 L 0 -1 L -2.5 1 Z" fill="#0B4F8A" />
            <text x="0" y="7.5" textAnchor="middle" fontSize="6" fontWeight="600" fill="#475569">
              Х
            </text>
          </g>

          {/* Return route (Step 6 -> 7 Murun) */}
          <path
            d={returnRouteD}
            fill="none"
            stroke="#1F7A45"
            strokeWidth={expanded ? '2.6' : '2.2'}
            strokeDasharray="5 5"
            opacity="0.78"
            strokeLinecap="round"
          />

          {/* Main route (Steps 1 -> 6) */}
          <path
            d={mainRouteD}
            fill="none"
            stroke="#0D62A8"
            strokeWidth={expanded ? '3' : '2.5'}
            strokeDasharray="6 5"
            className="animate-route-dash"
            strokeLinecap="round"
          />

          {/* Subtle watermark-free geographic labels */}
          <text
            x="229"
            y="88"
            fontSize={expanded ? '8.5' : '7.5'}
            fill="#0B4F8A"
            fontWeight="600"
            opacity="0.75"
          >
            Хөвсгөл
          </text>
          <text
            x="229"
            y="97"
            fontSize={expanded ? '8.5' : '7.5'}
            fill="#0B4F8A"
            fontWeight="600"
            opacity="0.75"
          >
            нуур
          </text>

          {/* Interactive Pins for Stops 1-6 */}
          {pinStops.map((stop) => {
            const isSelected =
              activeStep === stop.step || (stop.step === 1 && activeStep === 7);
            const isHovered = hoveredStep === stop.step;
            const color = getPinColor(stop.step);
            const offset = stop.labelOffset ?? { dx: 0, dy: -14, anchor: 'middle' };

            return (
              <g
                key={stop.id}
                transform={`translate(${stop.mapX}, ${stop.mapY})`}
                onClick={() => onSelectStep(stop.step)}
                onMouseEnter={() => setHoveredStep(stop.step)}
                onMouseLeave={() => setHoveredStep(null)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`${stop.step}. ${stop.shortName}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectStep(stop.step);
                  }
                }}
              >
                {/* Selection ring */}
                {(isSelected || isHovered) && (
                  <circle
                    cx="0"
                    cy="0"
                    r={isSelected ? 15 : 13}
                    fill={color}
                    fillOpacity="0.18"
                    stroke={color}
                    strokeWidth="1.2"
                  />
                )}

                {/* Pin circle */}
                <circle
                  cx="0"
                  cy="0"
                  r={isSelected ? (expanded ? 11 : 10) : expanded ? 9.5 : 8.5}
                  fill={color}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  filter="url(#pinShadow)"
                />

                {/* Step number */}
                <text
                  x="0"
                  y="3.3"
                  textAnchor="middle"
                  fontSize={expanded ? '9.5' : '8.5'}
                  fontWeight="700"
                  fill="#FFFFFF"
                >
                  {stop.step === 1 ? '1/7' : stop.step}
                </text>

                {/* Crisp map label */}
                <text
                  x={offset.dx}
                  y={offset.dy}
                  textAnchor={offset.anchor ?? 'middle'}
                  fontSize={expanded ? '10' : '8.6'}
                  fontWeight={isSelected ? '700' : '600'}
                  fill={isSelected ? '#083963' : '#1E3A2F'}
                  paintOrder="stroke"
                  stroke="#FFFFFF"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                >
                  {stop.shortName}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Active step quick readout bar */}
      <div className="mt-2.5 flex items-start justify-between gap-2 text-xs text-slate-600">
        <div className="min-w-0">
          <p className="font-semibold text-[#083963] truncate">
            {activeStopObj.step}. {activeStopObj.shortName}
          </p>
          <p className="text-[11px] text-slate-500 truncate">
            {activeStopObj.soum} · {activeStopObj.elevationM.toLocaleString()} м
          </p>
        </div>
        {activeStopObj.distanceFromPrevKm > 0 && (
          <span className="font-mono tabular-nums text-[11px] text-[#1F7A45] font-medium shrink-0">
            +{activeStopObj.distanceFromPrevKm} км
          </span>
        )}
      </div>

      {/* Legend matching template mockup */}
      <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-[#0D62A8] inline-block" />
          Маршрут (1–6)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-[#1F7A45] inline-block" />
          Буцах / Очсон
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#083963] inline-block" />
          Сонгосон
        </span>
      </div>
    </div>
  );
};
