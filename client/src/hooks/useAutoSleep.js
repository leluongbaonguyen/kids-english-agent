import { useEffect, useRef, useState } from 'react';
import {
  registerSubsystem,
  markSubsystemActive,
  putSubsystemToSleep,
  wakeSubsystem
} from '../services/resourceLifecycleManager.js';

/**
 * useAutoSleep — Plug any component, layout block, or feature into the 4-layer Auto-Sleep system.
 * Automatically hibernates when idle, hidden, navigated away, or closed, and wakes cleanly on demand.
 */
export function useAutoSleep({
  id,
  name,
  category = 'layout',
  routeScope = null,
  estMemoryMB = 1.5,
  onIdle = null,
  onSleep = null,
  onWake = null
} = {}) {
  const [sleepState, setSleepState] = useState('active'); // 'active' | 'idle' | 'sleeping'
  const cbRef = useRef({ onIdle, onSleep, onWake });
  cbRef.current = { onIdle, onSleep, onWake };

  useEffect(() => {
    if (!id) return undefined;
    return registerSubsystem({
      id,
      name: name || id,
      category,
      routeScope,
      estMemoryMB,
      canHibernate: true,
      initialState: 'active',
      onIdle: () => {
        setSleepState('idle');
        cbRef.current.onIdle?.();
      },
      onSleep: (reason, meta) => {
        setSleepState('sleeping');
        cbRef.current.onSleep?.(reason, meta);
      },
      onWake: (source) => {
        setSleepState('active');
        cbRef.current.onWake?.(source);
      }
    });
  }, [id, name, category, estMemoryMB, Array.isArray(routeScope) ? routeScope.join(',') : routeScope]);

  return {
    sleepState,
    isSleeping: sleepState === 'sleeping',
    isIdle: sleepState === 'idle',
    markActive: (mb = null) => markSubsystemActive(id, mb),
    sleepNow: (reason) => putSubsystemToSleep(id, reason),
    wakeNow: () => wakeSubsystem(id)
  };
}

/**
 * AutoSleepViewport — Smart Off-Screen Layout Hibernation Wrapper.
 * Uses CSS `content-visibility: auto` + IntersectionObserver so heavy off-screen layout blocks
 * skip paint/animation cost when scrolled far away, with ZERO scroll jump!
 */
export function AutoSleepViewport({
  children,
  className = '',
  intrinsicHeight = 420,
  rootMargin = '320px 0px'
}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        setInView(visible);
      },
      { rootMargin }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [rootMargin]);

  return (
    <div
      ref={ref}
      data-viewport-awake={inView ? 'true' : 'false'}
      className={`auto-sleep-viewport ${className}`}
      style={{
        containIntrinsicSize: `auto ${intrinsicHeight}px`
      }}
    >
      {children}
    </div>
  );
}
