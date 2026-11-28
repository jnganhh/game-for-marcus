import React, { useState } from 'react';
import { GAME_IMAGES } from '../game/assets';
import { EnemyDef, QuestionDiagram } from '../game/types';

export const TitleLockupSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 540 165"
    className={className}
    role="img"
    aria-label="416 Chronicles — Toronto Grade 8 Math RPG"
  >
    <defs>
      <pattern id="lockupDots" width="8" height="8" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.2" fill="#111827" fillOpacity="0.16" />
      </pattern>
    </defs>

    {/* Offset comic ink backing ribbon */}
    <path
      d="M16 28 L496 14 L520 96 L28 112 Z"
      fill="#111827"
      transform="translate(7, 7)"
    />
    <path
      d="M16 28 L496 14 L520 96 L28 112 Z"
      fill="#FAF7F0"
      stroke="#111827"
      strokeWidth="4"
    />
    <path d="M16 28 L496 14 L520 96 L28 112 Z" fill="url(#lockupDots)" />

    {/* TTC Red speed stripe */}
    <path
      d="M24 98 L514 82 L518 96 L28 112 Z"
      fill="#DA291C"
      stroke="#111827"
      strokeWidth="2.5"
    />

    {/* Gold 416 Emblem Block */}
    <rect
      x="28"
      y="20"
      width="126"
      height="72"
      rx="6"
      fill="#F2B705"
      stroke="#111827"
      strokeWidth="3.5"
      transform="rotate(-2 91 56)"
    />
    <text
      x="91"
      y="70"
      textAnchor="middle"
      fontFamily="Bricolage Grotesque, sans-serif"
      fontWeight="800"
      fontSize="48"
      fill="#111827"
      transform="rotate(-2 91 56)"
    >
      416
    </text>

    {/* CHRONICLES comic lettering */}
    <text
      x="174"
      y="76"
      fontFamily="Bricolage Grotesque, sans-serif"
      fontWeight="800"
      fontSize="46"
      letterSpacing="-0.5"
      fill="#111827"
    >
      CHRONICLES
    </text>

    {/* Mini CN Tower Silhouette accent */}
    <g transform="translate(476, 18)">
      <path
        d="M12 0 L14 22 L19 26 L19 32 L14 35 L16 66 L8 66 L10 35 L5 32 L5 26 L10 22 Z"
        fill="#DA291C"
        stroke="#111827"
        strokeWidth="2"
      />
    </g>

    {/* Lower sub-plate */}
    <rect
      x="34"
      y="114"
      width="350"
      height="34"
      rx="4"
      fill="#111827"
    />
    <text
      x="50"
      y="136"
      fontFamily="Plus Jakarta Sans, sans-serif"
      fontWeight="700"
      fontSize="14.5"
      letterSpacing="1.2"
      fill="#FAF7F0"
    >
      TORONTO GRADE 8 MATH RPG · ONTARIO EDITION
    </text>
  </svg>
);

export const HeroPortrait: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#FAF7F0] text-[#111827] ${className}`}
      >
        <svg viewBox="0 0 120 120" className="w-24 h-24">
          <circle cx="60" cy="48" r="24" fill="#DA291C" stroke="#111827" strokeWidth="4" />
          <path d="M26 108 C30 80 90 80 94 108" fill="#1E293B" stroke="#111827" strokeWidth="4" />
        </svg>
        <span className="font-display font-bold text-sm mt-1">Grade 8 Hero</span>
      </div>
    );
  }

  return (
    <img
      src={GAME_IMAGES.heroPortrait}
      alt="Toronto Grade 8 student RPG hero"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
};

export const EnemyPortrait: React.FC<{ enemy: EnemyDef; className?: string }> = ({
  enemy,
  className = '',
}) => {
  const [artFailed, setArtFailed] = useState(false);

  const generatedArtMap: Partial<Record<EnemyDef['portraitType'], string>> = {
    raccoon_art: GAME_IMAGES.raccoonBoss,
    conductor_art: GAME_IMAGES.conductorBoss,
    goose_art: GAME_IMAGES.gooseBoss,
    dragon_art: GAME_IMAGES.dragonBoss,
  };

  const generatedSrc = generatedArtMap[enemy.portraitType];

  if (generatedSrc && !artFailed) {
    return (
      <img
        src={generatedSrc}
        alt={enemy.name}
        referrerPolicy="no-referrer"
        onError={() => setArtFailed(true)}
        className={`object-cover ${className}`}
      />
    );
  }

  // Handcrafted bold-ink comic SVG portraits for every Toronto neighborhood foe & boss
  return (
    <div
      className={`relative flex items-center justify-center bg-[#1E293B] halftone-dark overflow-hidden ${className}`}
    >
      <svg viewBox="0 0 180 180" className="w-full h-full p-2" aria-label={enemy.name}>
        {enemy.portraitType === 'streetcar_sprite' && (
          <g>
            <rect x="28" y="48" width="124" height="78" rx="14" fill="#DA291C" stroke="#111827" strokeWidth="5" />
            <rect x="42" y="62" width="96" height="34" rx="6" fill="#FAF7F0" stroke="#111827" strokeWidth="4" />
            {/* Angry electric eyes */}
            <path d="M56 75 L76 82 L58 86 Z" fill="#111827" />
            <path d="M124 75 L104 82 L122 86 Z" fill="#111827" />
            {/* Overhead pantograph + lightning */}
            <path d="M90 48 L72 26 L108 26 Z" fill="none" stroke="#F2B705" strokeWidth="5" />
            <path d="M138 30 L122 46 L134 46 L118 62" fill="none" stroke="#F2B705" strokeWidth="5" strokeLinecap="round" />
            <circle cx="52" cy="112" r="8" fill="#F2B705" stroke="#111827" strokeWidth="3.5" />
            <circle cx="128" cy="112" r="8" fill="#F2B705" stroke="#111827" strokeWidth="3.5" />
            <rect x="70" y="106" width="40" height="10" rx="3" fill="#111827" />
          </g>
        )}

        {enemy.portraitType === 'turnstile_bot' && (
          <g>
            <rect x="46" y="34" width="88" height="104" rx="10" fill="#CBD5E1" stroke="#111827" strokeWidth="5" />
            <rect x="58" y="48" width="64" height="36" rx="6" fill="#0F172A" stroke="#111827" strokeWidth="3.5" />
            <text x="90" y="72" textAnchor="middle" fill="#F2B705" fontFamily="JetBrains Mono" fontWeight="700" fontSize="20">
              x = ?
            </text>
            {/* Presto reader circle */}
            <circle cx="90" cy="108" r="14" fill="#15803D" stroke="#111827" strokeWidth="4" />
            {/* Mechanical gate arms */}
            <path d="M46 96 L18 118" stroke="#DA291C" strokeWidth="8" strokeLinecap="round" />
            <path d="M134 96 L162 118" stroke="#DA291C" strokeWidth="8" strokeLinecap="round" />
          </g>
        )}

        {enemy.portraitType === 'signal_specter' && (
          <g>
            <path
              d="M42 146 C36 96 44 36 90 30 C136 36 144 96 138 146 L120 132 L105 148 L90 132 L75 148 L60 132 Z"
              fill="#0E7490"
              stroke="#111827"
              strokeWidth="5"
            />
            <rect x="74" y="48" width="32" height="72" rx="12" fill="#111827" />
            <circle cx="90" cy="64" r="9" fill="#DA291C" />
            <circle cx="90" cy="84" r="9" fill="#F2B705" />
            <circle cx="90" cy="104" r="9" fill="#15803D" />
          </g>
        )}

        {(enemy.portraitType === 'line1_conductor' ||
          (enemy.portraitType === 'conductor_art' && artFailed)) && (
          <g>
            {/* Yellow Line-1 cape & badge */}
            <path d="M26 154 L48 92 L132 92 L154 154 Z" fill="#F2B705" stroke="#111827" strokeWidth="5" />
            <circle cx="90" cy="68" r="34" fill="#FAF7F0" stroke="#111827" strokeWidth="5" />
            {/* Conductor cap */}
            <path d="M48 52 L132 52 L124 26 L56 26 Z" fill="#111827" />
            <rect x="44" y="48" width="92" height="10" rx="4" fill="#DA291C" stroke="#111827" strokeWidth="3" />
            <circle cx="90" cy="39" r="8" fill="#F2B705" />
            {/* Sharp visor eyes & smirk */}
            <rect x="64" y="60" width="52" height="14" rx="5" fill="#111827" />
            <circle cx="77" cy="67" r="4" fill="#F2B705" />
            <circle cx="103" cy="67" r="4" fill="#F2B705" />
            <path d="M76 86 Q90 95 106 84" fill="none" stroke="#111827" strokeWidth="4" strokeLinecap="round" />
            <circle cx="90" cy="126" r="16" fill="#111827" />
            <text x="90" y="132" textAnchor="middle" fill="#F2B705" fontFamily="Bricolage Grotesque" fontWeight="800" fontSize="18">
              1
            </text>
          </g>
        )}

        {(enemy.portraitType === 'canada_goose' ||
          (enemy.portraitType === 'goose_art' && artFailed)) && (
          <g>
            {/* Iconic menacing Toronto Canada Goose */}
            <ellipse cx="96" cy="126" rx="46" ry="30" fill="#92755A" stroke="#111827" strokeWidth="5" />
            <path d="M72 114 C64 84 68 54 84 40 C96 32 112 38 112 52 C112 66 96 78 96 112 Z" fill="#111827" stroke="#111827" strokeWidth="4" />
            {/* White cheek strap */}
            <path d="M84 44 C94 44 102 52 96 60 C88 60 80 54 84 44 Z" fill="#FAF7F0" />
            {/* Open honking beak */}
            <path d="M110 46 L146 38 L114 54 Z" fill="#111827" />
            <path d="M110 54 L144 64 L108 60 Z" fill="#111827" />
            {/* Angry eye */}
            <circle cx="94" cy="46" r="4" fill="#DA291C" />
            <path d="M86 38 L104 44" stroke="#F2B705" strokeWidth="3.5" strokeLinecap="round" />
            {/* Honk lines */}
            <path d="M148 30 L162 24 M152 46 L166 46 M148 64 L162 70" stroke="#F2B705" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}

        {enemy.portraitType === 'sakura_sprite' && (
          <g>
            <circle cx="90" cy="88" r="44" fill="#F9A8D4" stroke="#111827" strokeWidth="5" />
            <circle cx="62" cy="54" r="20" fill="#F472B6" stroke="#111827" strokeWidth="4" />
            <circle cx="118" cy="54" r="20" fill="#F472B6" stroke="#111827" strokeWidth="4" />
            <circle cx="90" cy="40" r="20" fill="#FBCFE8" stroke="#111827" strokeWidth="4" />
            <circle cx="74" cy="86" r="6" fill="#111827" />
            <circle cx="106" cy="86" r="6" fill="#111827" />
            <path d="M80 104 Q90 112 100 104" fill="none" stroke="#111827" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}

        {enemy.portraitType === 'pond_oracle' && (
          <g>
            <path d="M36 146 Q90 124 144 146 L132 70 Q90 22 48 70 Z" fill="#15803D" stroke="#111827" strokeWidth="5" />
            <circle cx="90" cy="76" r="28" fill="#FAF7F0" stroke="#111827" strokeWidth="4.5" />
            {/* Dice crown */}
            <rect x="74" y="20" width="32" height="32" rx="6" fill="#F2B705" stroke="#111827" strokeWidth="4" />
            <circle cx="84" cy="30" r="3" fill="#111827" />
            <circle cx="96" cy="42" r="3" fill="#111827" />
            <circle cx="90" cy="36" r="3" fill="#111827" />
            <circle cx="79" cy="76" r="5" fill="#111827" />
            <circle cx="101" cy="76" r="5" fill="#111827" />
            <path d="M78 90 Q90 98 102 90" fill="none" stroke="#111827" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        )}

        {enemy.portraitType === 'compass_golem' && (
          <g>
            <circle cx="90" cy="92" r="52" fill="#0E7490" stroke="#111827" strokeWidth="5" />
            <circle cx="90" cy="92" r="38" fill="#FAF7F0" stroke="#111827" strokeWidth="4" />
            {/* Compass needle */}
            <polygon points="90,46 102,92 90,100 78,92" fill="#DA291C" stroke="#111827" strokeWidth="3" />
            <polygon points="90,138 102,92 90,84 78,92" fill="#1E293B" stroke="#111827" strokeWidth="3" />
            <circle cx="90" cy="92" r="9" fill="#F2B705" stroke="#111827" strokeWidth="3.5" />
            <circle cx="90" cy="28" r="10" fill="none" stroke="#F2B705" strokeWidth="5" />
          </g>
        )}

        {enemy.portraitType === 'edgewalk_drone' && (
          <g>
            <path d="M26 56 L154 56" stroke="#CBD5E1" strokeWidth="6" strokeLinecap="round" />
            <ellipse cx="42" cy="50" rx="22" ry="7" fill="#F2B705" stroke="#111827" strokeWidth="3" />
            <ellipse cx="138" cy="50" rx="22" ry="7" fill="#F2B705" stroke="#111827" strokeWidth="3" />
            <polygon points="56,64 124,64 136,112 90,134 44,112" fill="#E2E8F0" stroke="#111827" strokeWidth="5" />
            <circle cx="90" cy="92" r="18" fill="#0E7490" stroke="#111827" strokeWidth="4" />
            <circle cx="90" cy="92" r="7" fill="#DA291C" />
          </g>
        )}

        {enemy.portraitType === 'cn_archon' && (
          <g>
            {/* Geometric CN Tower Spire Helmet */}
            <polygon points="90,14 106,54 74,54" fill="#F2B705" stroke="#111827" strokeWidth="4" />
            <ellipse cx="90" cy="58" rx="38" ry="12" fill="#0E7490" stroke="#111827" strokeWidth="4" />
            <polygon points="44,74 136,74 124,148 56,148" fill="#1E293B" stroke="#111827" strokeWidth="5" />
            {/* Right triangle glowing chest */}
            <polygon points="72,132 114,132 72,94" fill="#F2B705" stroke="#111827" strokeWidth="3.5" />
            <rect x="72" y="122" width="10" height="10" fill="none" stroke="#111827" strokeWidth="2.5" />
            {/* Glowing visor */}
            <polygon points="62,76 118,76 110,88 70,88" fill="#38BDF8" stroke="#111827" strokeWidth="3" />
          </g>
        )}

        {enemy.portraitType === 'ticker_bot' && (
          <g>
            <rect x="34" y="42" width="112" height="94" rx="12" fill="#3730A3" stroke="#111827" strokeWidth="5" />
            <rect x="46" y="56" width="88" height="36" rx="6" fill="#0F172A" stroke="#111827" strokeWidth="3.5" />
            <text x="90" y="80" textAnchor="middle" fill="#4ADE80" fontFamily="JetBrains Mono" fontWeight="700" fontSize="19">
              +13% HST
            </text>
            <circle cx="66" cy="112" r="10" fill="#F2B705" stroke="#111827" strokeWidth="3.5" />
            <circle cx="114" cy="112" r="10" fill="#F2B705" stroke="#111827" strokeWidth="3.5" />
            <line x1="90" y1="42" x2="90" y2="20" stroke="#F2B705" strokeWidth="5" />
            <circle cx="90" cy="18" r="7" fill="#DA291C" stroke="#111827" strokeWidth="3" />
          </g>
        )}

        {enemy.portraitType === 'fee_phantom' && (
          <g>
            <path
              d="M44 148 L48 56 Q90 20 132 56 L136 148 L114 134 L90 150 L66 134 Z"
              fill="#FAF7F0"
              stroke="#111827"
              strokeWidth="5"
            />
            <line x1="62" y1="108" x2="118" y2="108" stroke="#94A3B8" strokeWidth="4" />
            <line x1="62" y1="120" x2="104" y2="120" stroke="#94A3B8" strokeWidth="4" />
            <circle cx="74" cy="74" r="9" fill="#111827" />
            <circle cx="106" cy="74" r="9" fill="#111827" />
            <circle cx="74" cy="74" r="3.5" fill="#DA291C" />
            <circle cx="106" cy="74" r="3.5" fill="#DA291C" />
            <text x="90" y="98" textAnchor="middle" fill="#DA291C" fontFamily="Bricolage Grotesque" fontWeight="800" fontSize="18">
              $$$
            </text>
          </g>
        )}

        {(enemy.portraitType === 'interest_tycoon' ||
          (enemy.portraitType === 'raccoon_art' && artFailed) ||
          (enemy.portraitType === 'dragon_art' && artFailed)) && (
          <g>
            {/* Top hat & golden vault suit */}
            <rect x="52" y="18" width="76" height="44" rx="4" fill="#111827" stroke="#F2B705" strokeWidth="3" />
            <rect x="34" y="56" width="112" height="12" rx="5" fill="#111827" stroke="#F2B705" strokeWidth="3" />
            <rect x="54" y="46" width="72" height="10" fill="#DA291C" />
            <circle cx="90" cy="92" r="28" fill="#FAF7F0" stroke="#111827" strokeWidth="4.5" />
            {/* Monocle */}
            <circle cx="102" cy="88" r="10" fill="#F2B705" fillOpacity="0.35" stroke="#111827" strokeWidth="3.5" />
            <circle cx="78" cy="88" r="4.5" fill="#111827" />
            <circle cx="102" cy="88" r="4.5" fill="#111827" />
            <path d="M74 106 Q90 98 106 106" fill="none" stroke="#111827" strokeWidth="4" strokeLinecap="round" />
            <path d="M40 156 L54 118 L126 118 L140 156 Z" fill="#3730A3" stroke="#111827" strokeWidth="5" />
            <polygon points="90,120 98,144 90,154 82,144" fill="#F2B705" stroke="#111827" strokeWidth="2.5" />
          </g>
        )}
      </svg>
    </div>
  );
};

export const MathDiagramView: React.FC<{ diagram: QuestionDiagram }> = ({ diagram }) => {
  return (
    <div className="bg-[#FAF7F0] border-2 border-[#111827] rounded-lg p-3 flex items-center justify-center shrink-0">
      {diagram.type === 'right-triangle' && (
        <svg viewBox="0 0 210 130" className="w-44 h-28" aria-label="Right triangle diagram">
          <polygon
            points="44,106 168,106 44,24"
            fill="#F2B705"
            fillOpacity="0.22"
            stroke="#111827"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect x="44" y="92" width="14" height="14" fill="none" stroke="#111827" strokeWidth="2.5" />
          <text x="20" y="68" fontFamily="JetBrains Mono" fontSize="13" fontWeight="700" fill="#111827">
            {diagram.a}
          </text>
          <text x="95" y="123" fontFamily="JetBrains Mono" fontSize="13" fontWeight="700" fill="#111827">
            {diagram.b}
          </text>
          <text x="112" y="56" fontFamily="JetBrains Mono" fontSize="13" fontWeight="700" fill="#DA291C">
            c = {diagram.c}
          </text>
        </svg>
      )}

      {diagram.type === 'circle' && (
        <svg viewBox="0 0 180 120" className="w-40 h-28" aria-label="Circle measurement diagram">
          <circle
            cx="90"
            cy="60"
            r="44"
            fill="#0E7490"
            fillOpacity="0.14"
            stroke="#111827"
            strokeWidth="3"
          />
          <circle cx="90" cy="60" r="3.5" fill="#111827" />
          <line x1="90" y1="60" x2="134" y2="60" stroke="#DA291C" strokeWidth="3" />
          <text
            x="112"
            y="52"
            textAnchor="middle"
            fontFamily="JetBrains Mono"
            fontSize="12"
            fontWeight="700"
            fill="#111827"
          >
            {diagram.radiusLabel}
          </text>
        </svg>
      )}

      {diagram.type === 'cylinder' && (
        <svg viewBox="0 0 190 126" className="w-44 h-28" aria-label="Cylinder volume diagram">
          <path
            d="M48 30 L48 94 A42 14 0 0 0 132 94 L132 30"
            fill="#0E7490"
            fillOpacity="0.16"
            stroke="#111827"
            strokeWidth="3"
          />
          <ellipse
            cx="90"
            cy="30"
            rx="42"
            ry="14"
            fill="#FAF7F0"
            stroke="#111827"
            strokeWidth="3"
          />
          <line x1="90" y1="30" x2="132" y2="30" stroke="#DA291C" strokeWidth="2.5" />
          <text x="108" y="23" fontFamily="JetBrains Mono" fontSize="11.5" fontWeight="700" fill="#111827">
            {diagram.radiusLabel}
          </text>
          <text x="140" y="68" fontFamily="JetBrains Mono" fontSize="11.5" fontWeight="700" fill="#111827">
            {diagram.heightLabel}
          </text>
        </svg>
      )}

      {diagram.type === 'angles' && (
        <svg viewBox="0 0 210 120" className="w-44 h-28" aria-label="Intersecting angles diagram">
          {diagram.relation === 'supplementary' && (
            <>
              <line x1="20" y1="92" x2="190" y2="92" stroke="#111827" strokeWidth="3" />
              <line x1="105" y1="92" x2="152" y2="24" stroke="#DA291C" strokeWidth="3" />
              <text x="58" y="76" fontFamily="JetBrains Mono" fontSize="13" fontWeight="700" fill="#111827">
                {diagram.givenAngle}°
              </text>
              <text x="132" y="78" fontFamily="JetBrains Mono" fontSize="13" fontWeight="700" fill="#DA291C">
                x°
              </text>
            </>
          )}
          {diagram.relation === 'complementary' && (
            <>
              <line x1="48" y1="96" x2="168" y2="96" stroke="#111827" strokeWidth="3" />
              <line x1="48" y1="96" x2="48" y2="18" stroke="#111827" strokeWidth="3" />
              <line x1="48" y1="96" x2="138" y2="36" stroke="#DA291C" strokeWidth="3" />
              <rect x="48" y="82" width="14" height="14" fill="none" stroke="#111827" strokeWidth="2" />
              <text x="64" y="54" fontFamily="JetBrains Mono" fontSize="13" fontWeight="700" fill="#111827">
                {diagram.givenAngle}°
              </text>
              <text x="108" y="84" fontFamily="JetBrains Mono" fontSize="13" fontWeight="700" fill="#DA291C">
                x°
              </text>
            </>
          )}
          {diagram.relation === 'vertical' && (
            <>
              <line x1="34" y1="24" x2="176" y2="96" stroke="#111827" strokeWidth="3" />
              <line x1="34" y1="96" x2="176" y2="24" stroke="#111827" strokeWidth="3" />
              <text x="48" y="64" fontFamily="JetBrains Mono" fontSize="13" fontWeight="700" fill="#111827">
                {diagram.givenAngle}°
              </text>
              <text x="136" y="64" fontFamily="JetBrains Mono" fontSize="13" fontWeight="700" fill="#DA291C">
                x°
              </text>
            </>
          )}
        </svg>
      )}

      {diagram.type === 'scatter' && (
        <svg viewBox="0 0 210 128" className="w-48 h-28" aria-label="Scatter plot diagram">
          <line x1="34" y1="16" x2="34" y2="98" stroke="#111827" strokeWidth="2.5" />
          <line x1="34" y1="98" x2="194" y2="98" stroke="#111827" strokeWidth="2.5" />
          {(diagram.trend === 'positive'
            ? [
                [48, 86],
                [66, 78],
                [84, 68],
                [104, 60],
                [122, 48],
                [146, 38],
                [168, 26],
              ]
            : diagram.trend === 'negative'
              ? [
                  [48, 26],
                  [68, 36],
                  [88, 46],
                  [108, 56],
                  [128, 66],
                  [148, 78],
                  [170, 86],
                ]
              : [
                  [50, 34],
                  [68, 80],
                  [88, 42],
                  [106, 74],
                  [126, 28],
                  [150, 82],
                  [168, 48],
                ]
          ).map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="4.5" fill="#0E7490" stroke="#111827" strokeWidth="1.5" />
          ))}
          <text x="114" y="116" textAnchor="middle" fontFamily="Plus Jakarta Sans" fontSize="10.5" fontWeight="700" fill="#111827">
            {diagram.xLabel}
          </text>
          <text
            x="14"
            y="60"
            textAnchor="middle"
            fontFamily="Plus Jakarta Sans"
            fontSize="10"
            fontWeight="700"
            fill="#111827"
            transform="rotate(-90 14 60)"
          >
            {diagram.yLabel}
          </text>
        </svg>
      )}
    </div>
  );
};

export type AttackVfxType = 'strike' | 'power' | 'guard' | 'finisher' | 'enemy_hit';

export const AttackEffectOverlay: React.FC<{ effect: AttackVfxType }> = ({ effect }) => {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-visible"
      aria-hidden="true"
    >
      {effect === 'strike' && (
        <svg viewBox="0 0 200 200" className="w-[125%] h-[125%] anim-slash-sweep">
          {/* Bold comic ink diagonal slash */}
          <path
            d="M28 168 Q94 86 176 24 Q112 108 42 182 Z"
            fill="#DA291C"
            stroke="#111827"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <path
            d="M44 156 Q102 88 164 36 Q108 102 52 166 Z"
            fill="#FAF7F0"
          />
          {/* Comic speed sparks */}
          <polygon points="148,136 160,126 156,142 172,148 154,152 152,168 144,152 128,150 142,142" fill="#F2B705" stroke="#111827" strokeWidth="3" />
          <line x1="26" y1="74" x2="58" y2="54" stroke="#FAF7F0" strokeWidth="5" strokeLinecap="round" />
          <line x1="132" y1="168" x2="162" y2="148" stroke="#FAF7F0" strokeWidth="4" strokeLinecap="round" />
        </svg>
      )}

      {effect === 'power' && (
        <svg viewBox="0 0 220 220" className="w-[135%] h-[135%] anim-power-burst">
          {/* Comic golden starburst explosion */}
          <polygon
            points="110,12 132,64 188,42 162,94 210,118 156,138 176,192 122,162 96,210 82,154 28,172 58,122 14,94 68,78 52,26 98,58"
            fill="#F2B705"
            stroke="#111827"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <polygon
            points="110,44 126,82 166,70 144,104 176,126 136,134 146,172 110,148 84,174 84,136 46,138 72,108 46,80 86,84"
            fill="#FAF7F0"
            stroke="#DA291C"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Geometric ring */}
          <circle cx="110" cy="110" r="24" fill="#DA291C" stroke="#111827" strokeWidth="4" />
        </svg>
      )}

      {effect === 'guard' && (
        <svg viewBox="0 0 200 200" className="w-[125%] h-[125%] anim-shield-pulse">
          {/* Presto-inspired Teal Comic Hex Shield */}
          <polygon
            points="100,16 174,56 174,144 100,184 26,144 26,56"
            fill="#0E7490"
            fillOpacity="0.34"
            stroke="#38BDF8"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <polygon
            points="100,32 158,64 158,136 100,168 42,136 42,64"
            fill="none"
            stroke="#FAF7F0"
            strokeWidth="3.5"
            strokeDasharray="10 6"
          />
        </svg>
      )}

      {effect === 'finisher' && (
        <svg viewBox="0 0 220 260" className="w-[145%] h-[155%] -mt-8 anim-lightning-strike">
          {/* CN Tower Skyline Lightning Strike */}
          <polygon
            points="110,6 138,88 186,74 154,132 208,154 150,174 168,230 112,196 60,234 74,174 16,154 70,130 38,74 86,88"
            fill="#DA291C"
            fillOpacity="0.88"
            stroke="#111827"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <polygon
            points="126,2 72,118 112,118 82,248 164,104 120,104"
            fill="#F2B705"
            stroke="#111827"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <polygon
            points="118,24 88,108 118,108 98,208 148,112 118,112"
            fill="#FAF7F0"
          />
        </svg>
      )}

      {effect === 'enemy_hit' && (
        <svg viewBox="0 0 200 200" className="w-[120%] h-[120%] anim-slash-sweep">
          {/* Triple claw/impact scratch marks on Hero */}
          <path d="M164 38 Q104 92 42 156" stroke="#111827" strokeWidth="14" strokeLinecap="round" />
          <path d="M164 38 Q104 92 42 156" stroke="#DA291C" strokeWidth="7" strokeLinecap="round" />
          <path d="M138 26 Q86 78 28 132" stroke="#111827" strokeWidth="10" strokeLinecap="round" />
          <path d="M138 26 Q86 78 28 132" stroke="#F2B705" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M174 72 Q122 122 68 174" stroke="#111827" strokeWidth="10" strokeLinecap="round" />
          <path d="M174 72 Q122 122 68 174" stroke="#DA291C" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

export interface CutInBannerData {
  id: number;
  title: string;
  subtitle: string;
  accent: 'gold' | 'red' | 'teal';
}

export const CinematicCutIn: React.FC<{ data: CutInBannerData }> = ({ data }) => {
  const bgClass =
    data.accent === 'red'
      ? 'bg-[#DA291C] text-white'
      : data.accent === 'teal'
        ? 'bg-[#0E7490] text-white'
        : 'bg-[#F2B705] text-[#111827]';

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-[24%] z-40 flex items-center justify-center px-4 overflow-hidden"
      aria-hidden="true"
    >
      <div
        className={`anim-cutin-sweep relative w-full max-w-3xl border-y-[4px] border-[#111827] shadow-[0_10px_0_#111827] px-6 py-3 flex items-center gap-4 overflow-hidden ${bgClass}`}
      >
        {/* Dynamic comic speed-lines backdrop */}
        <svg
          viewBox="0 0 600 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
        >
          <line x1="0" y1="16" x2="600" y2="16" stroke="#111827" strokeWidth="4" strokeDasharray="48 20" />
          <line x1="0" y1="44" x2="600" y2="44" stroke="#FFFFFF" strokeWidth="5" strokeDasharray="72 28" />
          <line x1="0" y1="78" x2="600" y2="78" stroke="#111827" strokeWidth="4" strokeDasharray="36 18" />
        </svg>

        <div className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-[3px] border-[#111827] bg-[#FAF7F0] shrink-0 skew-x-[8deg]">
          <HeroPortrait className="w-full h-full" />
        </div>

        <div className="relative z-10 skew-x-[8deg]">
          <div className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight leading-none">
            {data.title}
          </div>
          <div className="text-xs sm:text-sm font-bold opacity-90 mt-1">
            {data.subtitle}
          </div>
        </div>
      </div>
    </div>
  );
};

export type SolveFxKind = 'correct' | 'crit' | 'power' | 'finisher';

interface SparkleSpec {
  cls: string;
  sx: string;
  sy: string;
  sr: string;
  size: number;
  fill: string;
}

const SPARKLE_SPECS_STANDARD: SparkleSpec[] = [
  { cls: 'anim-sparkle-1', sx: '-78px', sy: '-68px', sr: '-42deg', size: 28, fill: '#F2B705' },
  { cls: 'anim-sparkle-2', sx: '82px', sy: '-62px', sr: '55deg', size: 30, fill: '#22C55E' },
  { cls: 'anim-sparkle-3', sx: '-92px', sy: '24px', sr: '-65deg', size: 22, fill: '#FAF7F0' },
  { cls: 'anim-sparkle-4', sx: '88px', sy: '36px', sr: '48deg', size: 24, fill: '#F2B705' },
  { cls: 'anim-sparkle-5', sx: '4px', sy: '-96px', sr: '32deg', size: 26, fill: '#38BDF8' },
];

const SPARKLE_SPECS_CRIT: SparkleSpec[] = [
  { cls: 'anim-sparkle-1', sx: '-90px', sy: '-78px', sr: '-58deg', size: 32, fill: '#F2B705' },
  { cls: 'anim-sparkle-2', sx: '94px', sy: '-72px', sr: '68deg', size: 34, fill: '#DA291C' },
  { cls: 'anim-sparkle-3', sx: '-102px', sy: '28px', sr: '-72deg', size: 26, fill: '#FAF7F0' },
  { cls: 'anim-sparkle-4', sx: '98px', sy: '40px', sr: '62deg', size: 28, fill: '#F2B705' },
  { cls: 'anim-sparkle-5', sx: '0px', sy: '-108px', sr: '45deg', size: 32, fill: '#FEF08A' },
];

export const CorrectAnswerSparkle: React.FC<{ variant: SolveFxKind }> = ({ variant }) => {
  const isHighTier = variant !== 'correct';
  const specs = isHighTier ? SPARKLE_SPECS_CRIT : SPARKLE_SPECS_STANDARD;
  const haloBorder =
    variant === 'finisher'
      ? 'border-[#DA291C]'
      : isHighTier
        ? 'border-[#F2B705]'
        : 'border-[#22C55E]';

  return (
    <div
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-visible"
      aria-hidden="true"
    >
      {/* Expanding comic emerald/gold halo ring around Hero */}
      <div
        className={`anim-sparkle-halo absolute inset-[-10px] rounded-3xl border-[4px] ${haloBorder}`}
      />

      {/* Staggered 4-point comic ink sparkles */}
      {specs.map((sp, idx) => (
        <svg
          key={idx}
          viewBox="0 0 40 40"
          width={sp.size}
          height={sp.size}
          className={`absolute ${sp.cls}`}
          style={
            {
              '--sx': sp.sx,
              '--sy': sp.sy,
              '--sr': sp.sr,
            } as React.CSSProperties
          }
        >
          <path
            d="M20 2 L24.5 15.5 L38 20 L24.5 24.5 L20 38 L15.5 24.5 L2 20 L15.5 15.5 Z"
            fill={sp.fill}
            stroke="#111827"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="20" r="3" fill="#FAF7F0" />
        </svg>
      ))}
    </div>
  );
};

export const CriticalHitFlashOverlay: React.FC<{ variant: Exclude<SolveFxKind, 'correct'> }> = ({
  variant,
}) => {
  const isFinisher = variant === 'finisher';
  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden="true">
      {/* Two-beat radial golden-white (or crimson-gold) comic screen flash */}
      <div
        className="anim-crit-flash absolute inset-0"
        style={{
          background: isFinisher
            ? 'radial-gradient(circle at 68% 42%, rgba(254, 249, 195, 0.72) 0%, rgba(242, 183, 5, 0.44) 38%, rgba(218, 41, 28, 0.36) 100%)'
            : 'radial-gradient(circle at 68% 42%, rgba(255, 255, 255, 0.68) 0%, rgba(242, 183, 5, 0.38) 42%, rgba(242, 183, 5, 0) 82%)',
        }}
      />
      {/* Diagonal comic speed-flash beam sweeping across the battleground */}
      <div
        className="anim-crit-beam absolute inset-y-[-12%] left-[12%] w-[42%] opacity-0"
        style={{
          background: isFinisher
            ? 'linear-gradient(90deg, transparent 0%, rgba(254,240,138,0.65) 38%, rgba(255,255,255,0.85) 52%, rgba(218,41,28,0.5) 72%, transparent 100%)'
            : 'linear-gradient(90deg, transparent 0%, rgba(242,183,5,0.45) 35%, rgba(255,255,255,0.78) 52%, rgba(242,183,5,0.35) 70%, transparent 100%)',
        }}
      />
    </div>
  );
};

export const CriticalImpactRing: React.FC<{ variant: Exclude<SolveFxKind, 'correct'> }> = ({
  variant,
}) => {
  const primaryStroke = variant === 'finisher' ? '#DA291C' : '#F2B705';
  const accentFill = variant === 'finisher' ? '#F2B705' : '#FAF7F0';

  return (
    <div
      className="pointer-events-none absolute inset-[-22%] z-20 flex items-center justify-center overflow-visible"
      aria-hidden="true"
    >
      <svg viewBox="0 0 240 240" className="w-full h-full anim-crit-ring">
        <polygon
          points="120,8 142,46 186,24 182,70 228,84 196,120 228,156 182,170 186,216 142,194 120,232 98,194 54,216 58,170 12,156 44,120 12,84 58,70 54,24 98,46"
          fill="none"
          stroke="#111827"
          strokeWidth="9"
          strokeLinejoin="round"
        />
        <polygon
          points="120,8 142,46 186,24 182,70 228,84 196,120 228,156 182,170 186,216 142,194 120,232 98,194 54,216 58,170 12,156 44,120 12,84 58,70 54,24 98,46"
          fill="none"
          stroke={primaryStroke}
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <circle cx="120" cy="120" r="88" fill="none" stroke={accentFill} strokeWidth="3" strokeDasharray="14 10" />
      </svg>
    </div>
  );
};
