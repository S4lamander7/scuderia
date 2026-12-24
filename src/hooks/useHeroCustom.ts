import { useEffect, useState } from 'react';

export type BannerMode = 'theme' | 'solid' | 'media';
export type HeroIconMode = 'theme' | 'profile' | 'custom';

export interface HeroCustomization {
  bannerMode: BannerMode;
  solidColor: string;
  bannerMediaUrl?: string;
  bannerMediaKind?: 'image' | 'video';
  heroIconMode: HeroIconMode;
  customHeroImage?: string;
}

const KEY = 'scuderia_hero_custom_v1';

const DEFAULT_CUSTOM: HeroCustomization = {
  bannerMode: 'theme',
  solidColor: '#5b3ce6',
  heroIconMode: 'theme',
};

export function useHeroCustom() {
  const [heroCustom, setHeroCustom] = useState<HeroCustomization>(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return { ...DEFAULT_CUSTOM, ...JSON.parse(raw) };
    } catch {
      // ignore
    }
    return DEFAULT_CUSTOM;
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(heroCustom));
    } catch {
      // ignore quota error on very large videos
    }
  }, [heroCustom]);

  const updateHeroCustom = (patch: Partial<HeroCustomization>) =>
    setHeroCustom((prev) => ({ ...prev, ...patch }));

  return { heroCustom, updateHeroCustom };
}
