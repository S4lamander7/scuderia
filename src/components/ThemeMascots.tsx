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
      <svg viewBox="0 0 120 120" className={className} fill="none">
        {/* Hollow Purple Aura */}
        <circle cx="60" cy="60" r="46" fill="url(#gojoGlow)" opacity="0.55" />
        {/* Spiky white hair */}
        <path
          d="M28 56 L22 36 L38 42 L44 20 L58 34 L70 18 L76 38 L94 32 L88 56 Z"
          fill="#F8FAFC"
          stroke="#C4B5FD"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Face */}
        <circle cx="60" cy="66" r="26" fill="#FDE6D8" stroke="#1E1B4B" strokeWidth="3" />
        {/* Iconic black blindfold */}
        <rect x="33" y="53" width="54" height="16" rx="6" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
        {/* Six eyes cyan glow hint */}
        <circle cx="48" cy="61" r="3.5" fill="#38BDF8" opacity="0.95" />
        <circle cx="72" cy="61" r="3.5" fill="#38BDF8" opacity="0.95" />
        {/* Smirk */}
        <path d="M52 78 Q60 84 69 77" stroke="#1E1B4B" strokeWidth="2.8" strokeLinecap="round" />
        {/* Infinity symbol */}
        <text x="60" y="108" textAnchor="middle" fill="#38BDF8" fontSize="22" fontWeight="800">
          ∞
        </text>
        <defs>
          <radialGradient id="gojoGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>
    );
  }

  if (theme === 'ferrari') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none">
        {/* Racing helmet */}
        <circle cx="60" cy="62" r="36" fill="#DC2626" stroke="#FACC15" strokeWidth="3.5" />
        {/* Racing stripe */}
        <path d="M54 27 L66 27 L64 48 L56 48 Z" fill="#FACC15" />
        {/* Visor */}
        <path
          d="M32 56 Q60 48 88 56 Q90 73 60 76 Q30 73 32 56Z"
          fill="#111114"
          stroke="#F8FAFC"
          strokeWidth="2.5"
        />
        {/* Visor reflection */}
        <path d="M40 60 L54 58 L48 68 L38 66 Z" fill="#FACC15" opacity="0.45" />
        {/* Checkered mini accent */}
        <rect x="44" y="84" width="8" height="6" fill="#FAFAFA" />
        <rect x="52" y="84" width="8" height="6" fill="#111114" />
        <rect x="60" y="84" width="8" height="6" fill="#FAFAFA" />
        <rect x="68" y="84" width="8" height="6" fill="#111114" />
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
