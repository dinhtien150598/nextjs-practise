import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Persisted settings draft (dashboard/settings autosave demo).
 *
 * persist middleware writes state to localStorage on EVERY change — the
 * "backend" of this demo. Real app: debounce + save to DB via an action;
 * persist stays for instant-restore UX. `version` bumps trigger onRehydrate
 * migrations; functions are never persisted (zustand stores only data).
 */
export type SettingsDraft = {
  displayName: string;
  emailNotifications: boolean;
  bio: string;
  draftSavedAt: number | null;
  markDraftSaved: () => void;
  setDisplayName: (value: string) => void;
  setEmailNotifications: (value: boolean) => void;
  setBio: (value: string) => void;
  reset: () => void;
};

const INITIAL = {
  displayName: '',
  emailNotifications: true,
  bio: '',
  draftSavedAt: null as number | null,
};

export const useSettingsStore = create<SettingsDraft>()(
  persist(
    (set) => ({
      ...INITIAL,
      markDraftSaved: () => set({ draftSavedAt: Date.now() }),
      setDisplayName: (displayName) => set({ displayName }),
      setEmailNotifications: (emailNotifications) =>
        set({ emailNotifications }),
      setBio: (bio) => set({ bio }),
      reset: () => set({ ...INITIAL, draftSavedAt: null }),
    }),
    {
      name: 'nextjs-practise:settings-draft',
      version: 1,
    },
  ),
);
