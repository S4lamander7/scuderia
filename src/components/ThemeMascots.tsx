import React from 'react';
import { ThemeId } from '../types';

export const HeroMascot: React.FC<{ theme: ThemeId; className?: string }> = ({
  theme,
  className = 'w-20 h-20',
}) => {
  if (theme === 'cat') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none">
        {/* Cute kawaii cream cat holding a pink heart */}
        <path d="M28 50 L32 22 L52 38 Z" fill="#FFF7ED" stroke="#5C3D2E" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M33 44 L35 28 L47 38 Z" fill="#FBCFE8" />
        <path d="M92 50 L88 22 L68 38 Z" fill="#FFF7ED" stroke="#5C3D2E" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M87 44 L85 28 L73 38 Z" fill="#FBCFE8" />
        <ellipse cx="60" cy="64" rx="34" ry="29" fill="#FFF7ED" stroke="#5C3D2E" strokeWidth="3.5" />
        {/* Calico patch */}
        <path d="M68 37 Q88 40 91 58 Q76 58 68 37Z" fill="#FDBA74" opacity="0.85" />
        {/* Eyes & cheeks */}
        <circle cx="46" cy="62" r="3.5" fill="#5C3D2E" />
        <path d="M70 62 Q74 57 78 62" stroke="#5C3D2E" strokeWidth="3.2" strokeLinecap="round" />
        <ellipse cx="38" cy="69" rx="5" ry="3" fill="#F9A8D4" opacity="0.7" />
        <ellipse cx="82" cy="69" rx="5" ry="3" fill="#F9A8D4" opacity="0.7" />
        {/* Mouth */}
        <path d="M55 68 Q60 73 65 68" stroke="#5C3D2E" strokeWidth="2.8" strokeLinecap="round" />
        {/* Whiskers */}
        <path d="M22 62 L32 64 M22 70 L32 69 M98 62 L88 64 M98 70 L88 69" stroke="#5C3D2E" strokeWidth="2.2" strokeLinecap="round" />
        {/* Heart */}
        <path
          d="M60 105 C60 105 40 92 40 81 C40 75 45 71 50 71 C54 71 58 74 60 77 C62 74 66 71 70 71 C75 71 80 75 80 81 C80 92 60 105 60 105Z"
          fill="#F472B6"
          stroke="#5C3D2E"
          strokeWidth="3"
        />
      </svg>
    );
  }

  if (theme === 'gojo') {
    return (
      <svg viewBox="0 0 140 140" className={className} fill="none">
        {/* Exact transparent-background recreation of Gojo Unlimited Void diamond + blindfold + hand sign */}
        {/* Outer diamond frame (split around blindfold) */}
        <path
          d="M52 28 L70 10 L88 28"
          stroke="#F8FAFC"
          strokeWidth="5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path
          d="M60 28 L70 18 L80 28"
          stroke="#38BDF8"
          strokeWidth="3"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        {/* Lower outer diamond */}
        <path
          d="M28 58 L14 72 L70 128 L126 72 L112 58"
          stroke="#F8FAFC"
          strokeWidth="5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        {/* Lower inner diamond accent */}
        <path
          d="M32 64 L22 74 L70 121 L118 74 L108 64"
          stroke="#38BDF8"
          strokeWidth="2.4"
          strokeLinecap="square"
          strokeLinejoin="miter"
          opacity="0.9"
        />
        {/* Iconic blindfold silhouette behind hand */}
        <path
          d="M14 34 Q42 36 70 33 Q98 36 126 32 L114 70 Q94 74 70 72 Q46 74 26 68 Z"
          fill="#0F172A"
          stroke="#F8FAFC"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Blindfold fold lines */}
        <path
          d="M24 46 Q42 48 54 52 M26 60 Q40 60 52 63 M112 44 Q98 48 84 54 M106 58 Q96 60 86 62"
          stroke="#38BDF8"
          strokeWidth="2.8"
          strokeLinecap="round"
          opacity="0.9"
        />
        {/* Unlimited Void crossed-finger hand sign in foreground */}
        {/* Wrist & palm */}
        <path
          d="M56 116 L54 78 Q50 62 56 50 L62 38 Q66 32 71 38 L71 62"
          fill="#0F172A"
          stroke="#F8FAFC"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Main index finger pointing up */}
        <path
          d="M62 66 L62 38 Q62 32 67 32 Q72 32 72 38 L72 64"
          fill="#0F172A"
          stroke="#F8FAFC"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Middle finger crossed behind index */}
        <path
          d="M72 42 Q78 40 78 48 Q78 53 72 54"
          fill="#0F172A"
          stroke="#F8FAFC"
          strokeWidth="3.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Curled ring/pinky knuckles & thumb */}
        <path
          d="M72 62 Q86 60 88 68 Q90 76 82 78 Q88 83 84 91 Q80 98 70 96 L68 116"
          fill="#0F172A"
          stroke="#F8FAFC"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Thumb wrapping across palm */}
        <path
          d="M58 84 Q70 80 78 86 M64 98 Q74 96 78 90"
          stroke="#F8FAFC"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (theme === 'ferrari') {
    return (
      <svg viewBox="0 0 140 120" className={className} fill="none">
        {/* Minimalistic Charles Leclerc #16 Ferrari Helmet (3/4 profile, transparent bg) */}
        <defs>
          <linearGradient id="clVisor" x1="0%" y1="0%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#FACC15" />
            <stop offset="35%" stopColor="#B91C1C" />
            <stop offset="70%" stopColor="#1E1B4B" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <clipPath id="helmetShell">
            <path d="M22 66 C22 30 46 14 78 16 C104 18 118 32 122 54 L120 82 C112 96 92 104 66 105 C38 106 20 96 18 82 C17 76 19 71 22 66 Z" />
          </clipPath>
        </defs>

        {/* Helmet Base Shell (Ferrari Red) */}
        <g clipPath="url(#helmetShell)">
          <rect x="10" y="10" width="120" height="100" fill="#DC2626" />
          {/* Top crisp white Monaco stripe */}
          <path d="M38 14 L54 14 L42 36 L30 34 Z" fill="#FFFFFF" opacity="0.95" />
          {/* Angular white racing stripe along upper side */}
          <path
            d="M66 56 L78 40 L124 28 L124 34 L82 46 L72 58 Z"
            fill="#FFFFFF"
          />
          {/* Bold white lower jaw / chin Monaco split */}
          <path
            d="M14 72 L76 74 L124 64 L124 108 L14 108 Z"
            fill="#FFFFFF"
          />
          {/* Minimalist red geometric speed accent on chin */}
          <path
            d="M52 104 L62 84 L96 84 L86 104 Z"
            fill="#DC2626"
          />
          <path
            d="M46 104 L55 82 L59 82 L50 104 Z"
            fill="#DC2626"
          />
          {/* Bottom dark rubber trim */}
          <path d="M16 98 Q66 108 118 92 L120 108 L16 108 Z" fill="#18181B" />
        </g>

        {/* Crisp outer shell outline */}
        <path
          d="M22 66 C22 30 46 14 78 16 C104 18 118 32 122 54 L120 82 C112 96 92 104 66 105 C38 106 20 96 18 82 C17 76 19 71 22 66 Z"
          stroke="#18181B"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Mini yellow Ferrari shield on forehead */}
        <path
          d="M35 34 L45 34 L44 44 L40 48 L36 44 Z"
          fill="#FACC15"
          stroke="#18181B"
          strokeWidth="1.4"
        />

        {/* White top visor strip */}
        <path
          d="M22 54 Q50 56 84 53 L82 60 Q48 62 21 60 Z"
          fill="#FFFFFF"
          stroke="#18181B"
          strokeWidth="1.6"
        />

        {/* Sleek iridescent visor */}
        <path
          d="M21 60 Q48 62 82 60 L78 76 Q46 79 20 73 Z"
          fill="url(#clVisor)"
          stroke="#18181B"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Visor hinge pivot */}
        <circle cx="88" cy="59" r="5" fill="#F59E0B" stroke="#18181B" strokeWidth="2" />
        <circle cx="88" cy="59" r="2" fill="#DC2626" />

        {/* Bold minimalist #16 on the side */}
        <text
          x="105"
          y="71"
          textAnchor="middle"
          fill="#FFFFFF"
          stroke="#18181B"
          strokeWidth="3"
          paintOrder="stroke"
          fontSize="18"
          fontWeight="900"
          fontStyle="italic"
        >
          16
        </text>
      </svg>
    );
  }

  // Default: Blush Bunny
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none">
      {/* Bunny ears */}
      <ellipse cx="44" cy="30" rx="10" ry="22" transform="rotate(-12 44 30)" fill="#FFFDF9" stroke="#5C3D2E" strokeWidth="3.5" />
      <ellipse cx="44" cy="31" rx="5" ry="14" transform="rotate(-12 44 31)" fill="#FBCFE8" />
      <ellipse cx="76" cy="30" rx="10" ry="22" transform="rotate(12 76 30)" fill="#FFFDF9" stroke="#5C3D2E" strokeWidth="3.5" />
      <ellipse cx="76" cy="31" rx="5" ry="14" transform="rotate(12 76 31)" fill="#FBCFE8" />
      {/* Head */}
      <ellipse cx="60" cy="66" rx="31" ry="26" fill="#FFFDF9" stroke="#5C3D2E" strokeWidth="3.5" />
      <circle cx="48" cy="64" r="3.2" fill="#5C3D2E" />
      <path d="M68 64 Q72 59 76 64" stroke="#5C3D2E" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="40" cy="70" rx="5" ry="3" fill="#F9A8D4" opacity="0.7" />
      <ellipse cx="80" cy="70" rx="5" ry="3" fill="#F9A8D4" opacity="0.7" />
      <path d="M56 70 Q60 74 64 70" stroke="#5C3D2E" strokeWidth="2.6" strokeLinecap="round" />
      {/* Heart */}
      <path
        d="M60 105 C60 105 42 93 42 82 C42 76 46 72 51 72 C55 72 58 75 60 78 C62 75 65 72 69 72 C74 72 78 76 78 82 C78 93 60 105 60 105Z"
        fill="#FB7185"
        stroke="#5C3D2E"
        strokeWidth="3"
      />
    </svg>
  );
};

export const CoupleMascot: React.FC<{ theme: ThemeId; className?: string }> = ({
  theme,
  className = 'w-24 h-16',
}) => {
  if (theme === 'cat') {
    return (
      <svg viewBox="0 0 150 96" className={className} fill="none">
        {/* Heart above */}
        <path d="M75 26 C75 26 65 18 65 12 C65 8 68 6 71 6 C73 6 75 8 75 10 C75 8 77 6 79 6 C82 6 85 8 85 12 C85 18 75 26 75 26Z" fill="#EC4899" />
        {/* White cat */}
        <path d="M24 44 L26 24 L42 36 Z" fill="#FFF7ED" stroke="#5C3D2E" strokeWidth="3" strokeLinejoin="round" />
        <path d="M64 44 L62 24 L46 36 Z" fill="#FFF7ED" stroke="#5C3D2E" strokeWidth="3" strokeLinejoin="round" />
        <ellipse cx="44" cy="58" rx="26" ry="22" fill="#FFF7ED" stroke="#5C3D2E" strokeWidth="3" />
        <path d="M35 56 Q38 52 41 56 M48 56 Q51 52 54 56" stroke="#5C3D2E" strokeWidth="2.6" strokeLinecap="round" />
        {/* Ginger cat */}
        <path d="M84 44 L86 24 L102 36 Z" fill="#FDBA74" stroke="#5C3D2E" strokeWidth="3" strokeLinejoin="round" />
        <path d="M124 44 L122 24 L106 36 Z" fill="#FDBA74" stroke="#5C3D2E" strokeWidth="3" strokeLinejoin="round" />
        <ellipse cx="104" cy="58" rx="26" ry="22" fill="#FDBA74" stroke="#5C3D2E" strokeWidth="3" />
        <path d="M95 56 Q98 52 101 56 M108 56 Q111 52 114 56" stroke="#5C3D2E" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    );
  }

  if (theme === 'gojo') {
    return (
      <svg viewBox="0 0 150 96" className={className} fill="none">
        <circle cx="52" cy="50" r="24" fill="#38BDF8" opacity="0.25" />
        <circle cx="98" cy="50" r="24" fill="#EC4899" opacity="0.25" />
        <circle cx="75" cy="50" r="20" fill="#8B5CF6" opacity="0.55" />
        <text x="75" y="59" textAnchor="middle" fill="#F8FAFC" fontSize="30" fontWeight="800">
          ∞
        </text>
      </svg>
    );
  }

  if (theme === 'ferrari') {
    return (
      <svg viewBox="0 0 150 96" className={className} fill="none">
        {/* Stylized sleek F1 silhouette */}
        <path d="M18 62 L44 50 L96 46 L128 56 L136 64 L16 64 Z" fill="#DC2626" stroke="#FACC15" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="20" y="42" width="14" height="10" rx="2" fill="#FACC15" />
        <circle cx="42" cy="66" r="11" fill="#18181B" stroke="#FAFAFA" strokeWidth="3" />
        <circle cx="110" cy="66" r="11" fill="#18181B" stroke="#FAFAFA" strokeWidth="3" />
        <path d="M68 48 L84 48 L80 40 L72 40 Z" fill="#18181B" />
      </svg>
    );
  }

  // Pastel Bunny & Bear
  return (
    <svg viewBox="0 0 150 96" className={className} fill="none">
      <path d="M75 26 C75 26 65 18 65 12 C65 8 68 6 71 6 C73 6 75 8 75 10 C75 8 77 6 79 6 C82 6 85 8 85 12 C85 18 75 26 75 26Z" fill="#FB7185" />
      {/* Bunny */}
      <ellipse cx="34" cy="26" rx="7" ry="16" transform="rotate(-15 34 26)" fill="#FFFDF9" stroke="#5C3D2E" strokeWidth="3" />
      <ellipse cx="52" cy="26" rx="7" ry="16" transform="rotate(15 52 26)" fill="#FFFDF9" stroke="#5C3D2E" strokeWidth="3" />
      <ellipse cx="44" cy="58" rx="25" ry="21" fill="#FFFDF9" stroke="#5C3D2E" strokeWidth="3" />
      <path d="M35 56 Q38 52 41 56 M48 56 Q51 52 54 56" stroke="#5C3D2E" strokeWidth="2.6" strokeLinecap="round" />
      {/* Bear */}
      <circle cx="86" cy="36" r="9" fill="#E6A57E" stroke="#5C3D2E" strokeWidth="3" />
      <circle cx="122" cy="36" r="9" fill="#E6A57E" stroke="#5C3D2E" strokeWidth="3" />
      <ellipse cx="104" cy="58" rx="25" ry="21" fill="#E6A57E" stroke="#5C3D2E" strokeWidth="3" />
      <path d="M95 56 Q98 52 101 56 M108 56 Q111 52 114 56" stroke="#5C3D2E" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
};
