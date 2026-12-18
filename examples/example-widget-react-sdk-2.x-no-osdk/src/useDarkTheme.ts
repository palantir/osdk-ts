import { useSyncExternalStore } from "react";

const darkThemeQuery = window.matchMedia("(prefers-color-scheme: dark)");

const subscribe = (onChange: () => void) => {
  darkThemeQuery.addEventListener("change", onChange);
  return () => darkThemeQuery.removeEventListener("change", onChange);
};

export const useDarkTheme = () => useSyncExternalStore(subscribe, () => darkThemeQuery.matches);
