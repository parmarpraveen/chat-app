import {create} from "zustand";

const useThemeStore = create((set) => ({
  theme: localStorage.getItem("streamify-theme")||"forest",
  setTheme: (theme) =>{ set({ theme }); localStorage.setItem("streamify-theme", theme);},
}));

export default useThemeStore;