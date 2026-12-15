'use client';
// ./src/components/JerseyVisual.tsx
import { useState } from 'react';
import { JerseyProduct } from '../../services/catalogService';
import { sanitizeHexColor, sanitizeImageUrl } from '../../utils/security';

interface JerseyVisualProps {
  product: JerseyProduct;
  className?: string;
  customNumber?: string;
  customName?: string;
  showBackPreview?: boolean;
}

export function JerseyVisual({
  product,
  className = '',
  customNumber,
  customName,
  showBackPreview = false,
}: JerseyVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const safeImageUrl = sanitizeImageUrl(product.imageUrl);

  if (safeImageUrl && !imgFailed && !showBackPreview) {
    return (
      <div className={`relative w-full h-full flex items-center justify-center bg-white overflow-hidden ${className}`}>
        <img
          src={safeImageUrl}
          alt={product.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain p-3 transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const primaryColor = sanitizeHexColor(product.visualSpec.primaryColor, '#24B3F0');
  const secondaryColor = sanitizeHexColor(product.visualSpec.secondaryColor, '#FFFFFF');
  const accentColor = sanitizeHexColor(product.visualSpec.accentColor, '#0B0D10');
  const { pattern, crestLabel, stars } = product.visualSpec;
  const clipId = `jersey-clip-${product.id}-${showBackPreview ? 'back' : 'front'}`;
  const isLightPrimary =
    primaryColor.toUpperCase() === '#FFFFFF' ||
    primaryColor.toUpperCase() === '#FAFAFA' ||
    primaryColor.toUpperCase() === '#FFDF00';
  const backTextColor = isLightPrimary ? secondaryColor : '#FFFFFF';

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center bg-[#F8F8F8] overflow-hidden p-4 ${className}`}
      role="img"
      aria-label={product.title}
    >
      <svg
        viewBox="0 0 320 260"
        className="w-full h-full max-w-[270px] drop-shadow-[0_10px_14px_rgba(15,23,42,0.12)] transition-transform duration-300 group-hover:scale-[1.03]"
      >
        <defs>
          <clipPath id={clipId}>
            <path d="M108 26 L132 22 C143 36 177 36 188 22 L212 26 L282 76 L254 126 L224 108 L224 238 L96 238 L96 108 L66 126 L38 76 Z" />
          </clipPath>
          <linearGradient id={`sheen-${clipId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.12" />
          </linearGradient>
        </defs>

        {/* Jersey body fill */}
        <g clipPath={`url(#${clipId})`}>
          <rect x="30" y="18" width="260" height="228" fill={primaryColor} />

          {pattern === 'vertical-stripes' && (
            <g>
              <rect x="96" y="18" width="18" height="228" fill={secondaryColor} />
              <rect x="132" y="18" width="18" height="228" fill={secondaryColor} />
              <rect x="168" y="18" width="18" height="228" fill={secondaryColor} />
              <rect x="204" y="18" width="18" height="228" fill={secondaryColor} />
            </g>
          )}

          {pattern === 'hoops' && (
            <g>
              <rect x="30" y="62" width="260" height="24" fill={secondaryColor} />
              <rect x="30" y="110" width="260" height="24" fill={secondaryColor} />
              <rect x="30" y="158" width="260" height="24" fill={secondaryColor} />
              <rect x="30" y="206" width="260" height="24" fill={secondaryColor} />
            </g>
          )}

          {pattern === 'sash' && (
            <polygon points="90,20 135,20 240,242 195,242" fill={secondaryColor} />
          )}

          {/* Shoulder seam trim */}
          <path d="M108 26 L52 66" stroke={accentColor} strokeWidth="4" strokeOpacity="0.85" />
          <path d="M212 26 L268 66" stroke={accentColor} strokeWidth="4" strokeOpacity="0.85" />

          {/* Sleeve cuffs */}
          <path d="M40 74 L68 124" stroke={secondaryColor} strokeWidth="9" />
          <path d="M45 72 L73 122" stroke={accentColor} strokeWidth="3" />
          <path d="M280 74 L252 124" stroke={secondaryColor} strokeWidth="9" />
          <path d="M275 72 L247 122" stroke={accentColor} strokeWidth="3" />

          {/* Subtle fabric shading */}
          <rect x="30" y="18" width="260" height="228" fill={`url(#sheen-${clipId})`} />
        </g>

        {/* Jersey outline */}
        <path
          d="M108 26 L132 22 C143 36 177 36 188 22 L212 26 L282 76 L254 126 L224 108 L224 238 L96 238 L96 108 L66 126 L38 76 Z"
          fill="none"
          stroke="rgba(15,23,42,0.14)"
          strokeWidth="1.5"
        />

        {/* Collar */}
        <path
          d="M130 22 C143 44 177 44 190 22"
          fill="none"
          stroke={secondaryColor}
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M133 23 C145 40 175 40 187 23"
          fill="none"
          stroke={accentColor}
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {showBackPreview ? (
          <g textAnchor="middle">
            <text
              x="160"
              y="92"
              fill={backTextColor}
              fontSize="16"
              fontWeight="700"
              letterSpacing="2"
              fontFamily="Barlow Condensed, sans-serif"
            >
              {(customName || product.team.split(' ')[0]).slice(0, 12).toUpperCase()}
            </text>
            <text
              x="160"
              y="174"
              fill={backTextColor}
              fontSize="74"
              fontWeight="700"
              fontFamily="Barlow Condensed, sans-serif"
            >
              {customNumber || '10'}
            </text>
          </g>
        ) : (
          <g>
            {/* Embroidered crest shield */}
            <g transform="translate(182, 74)">
              {stars && stars > 0 && (
                <text
                  x="13"
                  y="-4"
                  textAnchor="middle"
                  fill={accentColor}
                  fontSize="8"
                  letterSpacing="1"
                >
                  {'★'.repeat(Math.min(stars, 5))}
                </text>
              )}
              <path
                d="M13 0 L25 4 L23 19 C22 25 17 29 13 31 C9 29 4 25 3 19 L1 4 Z"
                fill={secondaryColor}
                stroke={accentColor}
                strokeWidth="1.8"
              />
              <text
                x="13"
                y="18"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="6.5"
                fontWeight="700"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {crestLabel.slice(0, 4)}
              </text>
            </g>

            {/* Minimal manufacturer mark */}
            <rect x="116" y="84" width="16" height="3" rx="1.5" fill={accentColor} />
            <rect x="116" y="89" width="11" height="2.5" rx="1.2" fill={secondaryColor} opacity="0.8" />
          </g>
        )}
      </svg>
    </div>
  );
}
