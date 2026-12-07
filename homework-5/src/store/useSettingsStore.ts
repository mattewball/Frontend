import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface SettingsState {
  theme: "dark" | "light";
  soundEnabled: boolean;
  selectedSkinId: number | null;
  selectedSkinColor: string;
  toggleTheme: () => void;
  toggleSound: () => void;
  setSkin: (id: number | null, color?: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    set => ({
      theme: "dark",
      soundEnabled: true,
      selectedSkinId: null,
      selectedSkinColor: "#4caf50",
      toggleTheme: () =>
        set(state => ({ theme: state.theme === "dark" ? "light" : "dark" })),
      toggleSound: () => set(state => ({ soundEnabled: !state.soundEnabled })),
      setSkin: (id, color) =>
        set({ selectedSkinId: id, selectedSkinColor: color || "#4caf50" })
    }),
    {
      name: "snake-settings"
    }
  )
);
