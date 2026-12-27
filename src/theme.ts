export type Theme = "light" | "dark";
const KEY = "osim-theme";

export const savedTheme = (): Theme => (localStorage.getItem(KEY) === "dark" ? "dark" : "light");

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0b0b0c" : "#ffffff");
}

export function saveTheme(theme: Theme) {
  localStorage.setItem(KEY, theme);
  applyTheme(theme);
}
