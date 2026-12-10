/**
 * @file Root.tsx
 * Registers the 1080×1350 (4:5) compositions:
 *  - PortfolioDemo: narrated tour; its length comes from the input props (the
 *    timeline measured from the voice files), see scripts/render.mjs.
 *  - TechLabDemo: music only, one equal scene per Tech Lab app; its length comes
 *    from src/techlab.json, see scripts/render-techlab.mjs.
 */
import { Composition } from 'remotion';
import '@portfolio/design-tokens/tokens.css';
import '@portfolio/design-tokens/fonts.css';
import '@portfolio/design-tokens/base.css';
import './video.css';
import { PortfolioDemo } from './PortfolioDemo';
import { TechLabDemo, techLabFrames, type TechLabProps } from './TechLabDemo';
import techLabTiming from './techlab.json';
import type { VideoProps } from './types';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1350;

/** Placeholder props for type checking only; render.mjs always passes the real timeline. */
const defaultProps: VideoProps = { totalFrames: FPS * 5, scenes: [], music: null };
const techLabProps: TechLabProps = { timing: techLabTiming, music: null };

export function RemotionRoot() {
  return (
    <>
      <Composition
        id="PortfolioDemo"
        component={PortfolioDemo}
        width={WIDTH}
        height={HEIGHT}
        fps={FPS}
        durationInFrames={defaultProps.totalFrames}
        defaultProps={defaultProps}
        calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, props.totalFrames) })}
      />
      <Composition
        id="TechLabDemo"
        component={TechLabDemo}
        width={WIDTH}
        height={HEIGHT}
        fps={techLabTiming.fps}
        durationInFrames={techLabFrames(techLabTiming).total}
        defaultProps={techLabProps}
        calculateMetadata={({ props }) => ({
          durationInFrames: techLabFrames(props.timing).total,
          fps: props.timing.fps,
        })}
      />
    </>
  );
}
