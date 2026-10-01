import { create } from 'zustand';

/**
 * Smallest useful Zustand store: plain create() + a selector per consumer.
 * Zustand re-renders ONLY components whose selected slice changed (Object.is)
 * — the /demos/zustand page counts renders to prove it.
 */
type CounterState = {
  count: number;
  step: number;
  /** Unrelated field — lets the demo show selectors NOT re-rendering on it. */
  noise: number;
  increment: () => void;
  setStep: (step: number) => void;
  bumpNoise: () => void;
  reset: () => void;
};

export const useCounterStore = create<CounterState>()((set) => ({
  count: 0,
  step: 1,
  noise: 0,
  increment: () => set((state) => ({ count: state.count + state.step })),
  setStep: (step) => set({ step }),
  bumpNoise: () => set((state) => ({ noise: state.noise + 1 })),
  reset: () => set({ count: 0, step: 1, noise: 0 }),
}));
