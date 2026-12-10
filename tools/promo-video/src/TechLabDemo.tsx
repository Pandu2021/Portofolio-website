/**
 * @file TechLabDemo.tsx
 * Music-only Tech Lab video (no narration, no captions): a short intro, one
 * scene of equal length per Tech Lab app, and the "Let's connect" outro.
 *
 * Every text comes from @portfolio/content (the website's Tech Lab registry,
 * showcase.json) — nothing is retyped here. Scene lengths come from
 * src/techlab.json, which scripts/music-techlab.mjs also reads, so the music
 * changes section exactly when the scene does.
 */
import { getContent, showcase, type ShowcaseApp } from '@portfolio/content';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { useEffect, useState } from 'react';
import { Background, Progress, Rise, SceneFrame, TopBar } from './PortfolioDemo';
import './techlab.css';

const content = getContent('en');

export interface TechLabTiming {
  fps: number;
  introSeconds: number;
  labSeconds: number;
  outroSeconds: number;
  bpm: number;
}

export interface TechLabProps extends Record<string, unknown> {
  timing: TechLabTiming;
  /** Path inside public/, e.g. generated/music-techlab.wav */
  music: string | null;
}

/** Screenshot (scripts/capture.mjs) for each Tech Lab app. */
const CAPTURES: Record<string, string> = {
  portfolio: 'hero',
  'react-storefront': 'react',
  'angular-dashboard': 'angular',
  'vue-invoice': 'vue',
};

const SITE_HOST = 'pandu2021.github.io/Portofolio-website';

/** Frames of the intro, of each lab scene and of the outro. */
export function techLabFrames(timing: TechLabTiming) {
  const intro = Math.round(timing.introSeconds * timing.fps);
  const lab = Math.round(timing.labSeconds * timing.fps);
  const outro = Math.round(timing.outroSeconds * timing.fps);
  return { intro, lab, outro, total: intro + lab * showcase.length + outro };
}

/* ----------------------------------------------------------------- scenes */

function Intro({ d }: { d: number }) {
  return (
    <SceneFrame durationInFrames={d}>
      <div className="center tl-center">
        <Rise delay={0}>
          <span className="brand-mark brand-mark--large">PW</span>
        </Rise>
        <Rise delay={6}>
          <h1 className="title">{content.techLab.title}</h1>
        </Rise>
        <Rise delay={14}>
          <p className="role">{content.techLab.intro}</p>
        </Rise>
        <div className="tl-badges">
          {showcase.map((app, i) => (
            <Rise key={app.id} delay={26 + i * 6}>
              <span className={`badge badge--${app.brand}`}>{app.framework}</span>
            </Rise>
          ))}
        </div>
      </div>
    </SceneFrame>
  );
}

/** The screenshot slowly scrolls from its top to its bottom, with a gentle zoom. */
function LabShot({ src, d }: { src: string; d: number }) {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [24, d - 24], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const eased = progress < 0.5 ? 2 * progress ** 2 : 1 - (-2 * progress + 2) ** 2 / 2;
  const scale = interpolate(frame, [0, d], [1, 1.03], { extrapolateRight: 'clamp' });
  return (
    <div className="shot tl-shot">
      <Img
        src={src}
        className="tl-shot__img"
        style={{ objectPosition: `50% ${eased * 100}%`, transform: `scale(${scale})` }}
      />
    </div>
  );
}

function LiveStatus() {
  const frame = useCurrentFrame();
  const glow = Math.sin(((frame % 45) / 45) * Math.PI); // 1.5 s per pulse, like the website
  return (
    <span className="tl-status">
      <span className="pill__dot">
        <span
          className="pill__glow"
          style={{ opacity: 0.85 * glow, transform: `scale(${0.6 + glow * 0.6})` }}
        />
      </span>
      {content.ui.statusLive}
    </span>
  );
}

function Lab({ app, index, d }: { app: ShowcaseApp; index: number; d: number }) {
  const number = (n: number) => String(n).padStart(2, '0');
  const capture = staticFile(`generated/captures/${CAPTURES[app.id] ?? 'hero'}.png`);
  return (
    <SceneFrame durationInFrames={d}>
      <div className="tl-lab">
        <Rise delay={0}>
          <p className="kicker">
            {content.techLab.title} · {number(index + 1)} / {number(showcase.length)}
            {app.path && ` · /${app.path}`}
          </p>
          <h2 className="heading tl-heading">{app.title.en}</h2>
        </Rise>
        <Rise delay={8} className="tl-row">
          <span className={`badge badge--${app.brand}`}>{app.framework}</span>
          {app.status === 'live' && <LiveStatus />}
        </Rise>
        <Rise delay={14}>
          <LabShot src={capture} d={d} />
        </Rise>
        <Rise delay={30}>
          <p className="tl-text">{app.description.en}</p>
        </Rise>
        <div className="chips">
          {app.stack.map((tech, i) => (
            <Rise key={tech} delay={44 + i * 6}>
              <span className="chip tl-chip">{tech}</span>
            </Rise>
          ))}
        </div>
      </div>
    </SceneFrame>
  );
}

function Outro({ d }: { d: number }) {
  const linkedin = content.contact.links.find((link) => link.label === 'LinkedIn')?.href ?? '';
  return (
    <SceneFrame durationInFrames={d}>
      <div className="center tl-center">
        <Rise delay={0}>
          <h2 className="title title--connect">Let&apos;s connect</h2>
        </Rise>
        <Rise delay={8} className="card link-card">
          <span className="link-card__label">Portfolio</span>
          <span className="link-card__url">{SITE_HOST}</span>
          <span className="link-card__label">LinkedIn</span>
          <span className="link-card__url">
            {linkedin.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')}
          </span>
        </Rise>
        <Rise delay={16}>
          <span className="brand-mark">PW</span>
        </Rise>
      </div>
    </SceneFrame>
  );
}

/* ------------------------------------------------------------ composition */

export function TechLabDemo({ timing, music }: TechLabProps) {
  // Hold the first frame until the self-hosted fonts are ready (exact website typography).
  const [handle] = useState(() => delayRender('Loading fonts'));
  useEffect(() => {
    Promise.all([
      document.fonts.load('800 64px "Plus Jakarta Sans Variable"'),
      document.fonts.load('600 32px "JetBrains Mono Variable"'),
    ])
      .then(() => document.fonts.ready)
      .finally(() => continueRender(handle));
  }, [handle]);

  const frames = techLabFrames(timing);
  return (
    <AbsoluteFill className="video">
      <Background />
      <Sequence from={0} durationInFrames={frames.intro}>
        <Intro d={frames.intro} />
      </Sequence>
      {showcase.map((app, i) => (
        <Sequence key={app.id} from={frames.intro + i * frames.lab} durationInFrames={frames.lab}>
          <Lab app={app} index={i} d={frames.lab} />
        </Sequence>
      ))}
      <Sequence from={frames.total - frames.outro} durationInFrames={frames.outro}>
        <Outro d={frames.outro} />
      </Sequence>
      {music && <Audio src={staticFile(music)} />}
      <TopBar />
      <Progress />
    </AbsoluteFill>
  );
}
