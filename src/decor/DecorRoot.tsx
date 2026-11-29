import React from 'react';
import './decor.css';
import { DecorSpriteDefs } from './sprites.js';
import { DecorScene } from './DecorScene.js';
import { DecorParticles } from './DecorParticles.js';
import { DecorScatter } from './DecorScatter.js';
import { useDecorEnabled, useReducedMotion, useTabHidden } from './config.js';
import { useGame } from '../store/GameContext.js';
import { useTheme } from '../theme/theme.js';

export function useEffectiveDecorFlags() {
  const [enabled, setEnabled] = useDecorEnabled();
  const [theme] = useTheme();
  const systemReduced = useReducedMotion();
  const paused = useTabHidden();
  const { state } = useGame();

  const pref = state.profile.motionPreference;
  const reducedMotion = pref === 'reduced' || (pref === 'system' && systemReduced);

  return { enabled: enabled && theme === 'pixel', setEnabled, paused, reducedMotion, theme };
}

export const DecorRoot: React.FC = () => {
  const { enabled, paused, reducedMotion, theme } = useEffectiveDecorFlags();

  if (theme !== 'pixel' || !enabled) return null;

  return (
    <>
      <DecorSpriteDefs />
      <DecorScene paused={paused} reducedMotion={reducedMotion} />
      <DecorParticles enabled={enabled} reducedMotion={reducedMotion} />
    </>
  );
};

interface DecorScatterLayerProps {
  stageRef: React.RefObject<HTMLDivElement | null>;
}

export const DecorScatterLayer: React.FC<DecorScatterLayerProps> = ({ stageRef }) => {
  const { enabled, paused, reducedMotion, theme } = useEffectiveDecorFlags();

  if (theme !== 'pixel' || !enabled) return null;

  return (
    <DecorScatter
      enabled={enabled}
      paused={paused}
      reducedMotion={reducedMotion}
      stageRef={stageRef}
    />
  );
};
