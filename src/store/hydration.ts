import { useEffect, useState } from 'react';
import { useGame } from './game';
import { useProgress } from './progress';
import { useSettings } from './settings';

const stores = [useSettings, useProgress, useGame];

/** True once saved settings, progress and the saved game have been read from the phone. */
export function useHydrated() {
  const [done, setDone] = useState(() => stores.every((s) => s.persist.hasHydrated()));
  useEffect(() => {
    if (done) return;
    const check = () => setDone(stores.every((s) => s.persist.hasHydrated()));
    const unsubs = stores.map((s) => s.persist.onFinishHydration(check));
    check();
    return () => unsubs.forEach((u) => u());
  }, [done]);
  return done;
}
