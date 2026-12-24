import { browser } from '$app/env';
import { engine } from 'animejs';

export const motion = {
	duration: 600,
	ease: 'outExpo'
} as const;

if (browser) {
	engine.defaults.duration = motion.duration;
	engine.defaults.ease = motion.ease;
	engine.pauseOnDocumentHidden = true;
}

export function prefersReducedMotion(): boolean {
	return browser && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export { animate, createTimeline, stagger } from 'animejs';
export type { AnimationParams, TargetsParam } from 'animejs';
