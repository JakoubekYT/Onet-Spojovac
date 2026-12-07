import React, { useEffect, useState } from 'react';
import { THEMES, USE_CUSTOM_PNG_ASSETS, getTilePngUrl } from '../../game/themes';
import type { ThemeId } from '../../game/types';
import { AnimalsArt } from './AnimalsArt';
import { CapybaraArt } from './CapybaraArt';
import { MinionsArt } from './MinionsArt';

interface TileArtworkProps {
  theme: ThemeId;
  typeIndex: number;
}

/**
 * Renders studio-illustrated transparent PNG sprites for themes with sliced sprite assets
 * (animals, capybara) with automatic graceful fallback to crisp SVG art,
 * and rich 3D-shaded gradient SVG illustrations for minions.
 */
export const TileArtwork: React.FC<TileArtworkProps> = React.memo(({ theme, typeIndex }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const themeConfig = THEMES[theme];
  const spec = themeConfig.tiles[typeIndex % themeConfig.tiles.length];

  useEffect(() => {
    setImgFailed(false);
  }, [theme, spec.slug]);

  if (USE_CUSTOM_PNG_ASSETS && themeConfig.hasPngAssets && !imgFailed) {
    return (
      <img
        src={getTilePngUrl(theme, spec.slug)}
        alt={spec.label}
        referrerPolicy="no-referrer"
        draggable={false}
        decoding="async"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-contain pointer-events-none select-none drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]"
      />
    );
  }

  switch (theme) {
    case 'animals':
      return <AnimalsArt index={spec.index} />;
    case 'minions':
      return <MinionsArt index={spec.index} />;
    case 'capybara':
      return <CapybaraArt index={spec.index} />;
  }
});

TileArtwork.displayName = 'TileArtwork';
