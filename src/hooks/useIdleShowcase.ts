import { useEffect, useRef, useState } from 'react';
import { ModuleId } from '../types/portal';
import {
  computeScrollDurationMs,
  computeSectionScrollTop,
  easeInOutSine,
  getNextTourIndex,
  getTourStop,
  IDLE_DELAY_MS,
} from '../utils/idleTour';

interface UseIdleShowcaseOptions {
  paused: boolean;
  idleDelayMs?: number;
}

interface IdleShowcaseState {
  isIdleActive: boolean;
  spotlightModuleId: ModuleId | null;
}

/**
 * Automatically glides through sections using a custom eased requestAnimationFrame
 * scroll (instead of abrupt browser snap scroll) and gently spotlights each service
 * module when the visitor has not interacted. Pauses instantaneously on any input.
 */
export function useIdleShowcase({
  paused,
  idleDelayMs = IDLE_DELAY_MS,
}: UseIdleShowcaseOptions): IdleShowcaseState {
  const [isIdleActive, setIsIdleActive] = useState(false);
  const [spotlightModuleId, setSpotlightModuleId] = useState<ModuleId | null>(null);

  const idleTimerRef = useRef<number | null>(null);
  const stepTimerRef = useRef<number | null>(null);
  const scrollRafRef = useRef<number | null>(null);
  const tourIndexRef = useRef(0);
  const isProgrammaticScrollingRef = useRef(false);
  const lastScrolledSectionRef = useRef<string | null>(null);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = media.matches;
    const onChange = (event: MediaQueryListEvent) => {
      reducedMotionRef.current = event.matches;
      if (event.matches) {
        setIsIdleActive(false);
        setSpotlightModuleId(null);
      }
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const cancelScrollGlide = () => {
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
      isProgrammaticScrollingRef.current = false;
    };

    const clearTimers = () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      if (stepTimerRef.current !== null) {
        window.clearTimeout(stepTimerRef.current);
        stepTimerRef.current = null;
      }
      cancelScrollGlide();
    };

    const stopShowcase = () => {
      setIsIdleActive(false);
      setSpotlightModuleId(null);
      lastScrolledSectionRef.current = null;
    };

    if (paused || reducedMotionRef.current) {
      clearTimers();
      stopShowcase();
      return;
    }

    const glideScrollTo = (targetY: number, onComplete?: () => void) => {
      cancelScrollGlide();

      const startY = window.scrollY;
      const delta = targetY - startY;
      const durationMs = computeScrollDurationMs(delta);

      if (durationMs === 0) {
        onComplete?.();
        return;
      }

      const startTime = performance.now();
      isProgrammaticScrollingRef.current = true;

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = easeInOutSine(progress);
        window.scrollTo({ top: startY + delta * eased, behavior: 'instant' as ScrollBehavior });

        if (progress < 1) {
          scrollRafRef.current = window.requestAnimationFrame(step);
        } else {
          scrollRafRef.current = null;
          isProgrammaticScrollingRef.current = false;
          onComplete?.();
        }
      };

      scrollRafRef.current = window.requestAnimationFrame(step);
    };

    const getSectionDestination = (sectionId: 'beranda' | 'sambutan' | 'modul'): number | null => {
      if (sectionId === 'beranda') return 0;

      const target = document.getElementById(sectionId);
      if (!target) return null;

      const header = document.querySelector('header');
      const headerHeight = header ? header.getBoundingClientRect().height : 72;
      const topInDoc = target.getBoundingClientRect().top + window.scrollY;
      return computeSectionScrollTop(topInDoc, headerHeight, 24);
    };

    const runStep = () => {
      if (reducedMotionRef.current) return;

      const stop = getTourStop(tourIndexRef.current);
      setIsIdleActive(true);
      tourIndexRef.current = getNextTourIndex(tourIndexRef.current);

      const needsScroll = stop.sectionId !== lastScrolledSectionRef.current;
      const destination = needsScroll ? getSectionDestination(stop.sectionId) : null;

      if (needsScroll && destination !== null) {
        lastScrolledSectionRef.current = stop.sectionId;
        setSpotlightModuleId(null);

        glideScrollTo(destination, () => {
          if (stop.kind === 'module') {
            setSpotlightModuleId(stop.moduleId);
          }
          stepTimerRef.current = window.setTimeout(runStep, stop.durationMs);
        });
        return;
      }

      if (stop.kind === 'module') {
        setSpotlightModuleId(stop.moduleId);
      } else {
        setSpotlightModuleId(null);
      }

      stepTimerRef.current = window.setTimeout(runStep, stop.durationMs);
    };

    const scheduleIdleStart = () => {
      clearTimers();
      stopShowcase();
      idleTimerRef.current = window.setTimeout(() => {
        if (document.visibilityState === 'hidden') return;
        runStep();
      }, idleDelayMs);
    };

    const handleUserActivity = (event: Event) => {
      if (event.type === 'scroll' && isProgrammaticScrollingRef.current) {
        return;
      }
      scheduleIdleStart();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        clearTimers();
        stopShowcase();
      } else {
        scheduleIdleStart();
      }
    };

    const events: Array<keyof WindowEventMap> = [
      'mousemove',
      'mousedown',
      'pointerdown',
      'touchstart',
      'wheel',
      'keydown',
      'scroll',
    ];

    events.forEach((evt) => window.addEventListener(evt, handleUserActivity, { passive: true }));
    document.addEventListener('visibilitychange', handleVisibilityChange);

    scheduleIdleStart();

    return () => {
      clearTimers();
      events.forEach((evt) => window.removeEventListener(evt, handleUserActivity));
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [paused, idleDelayMs]);

  return { isIdleActive, spotlightModuleId };
}
