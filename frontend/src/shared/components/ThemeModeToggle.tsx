import { useEffect, useId, useState, type CSSProperties } from "react";

type ThemeMode = "dark" | "light";
type ToggleCssVariables = CSSProperties & {
  "--_toCenterXOffset"?: string;
  "--_appearOffset"?: string;
};

const THEME_STORAGE_KEY = "fixdesk-theme-mode";

function getInitialTheme(): ThemeMode {
  if (typeof window === "undefined") {
    return "dark";
  }

  const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);

  if (savedTheme === "dark" || savedTheme === "light") {
    return savedTheme;
  }

  return "dark";
}

function applyTheme(theme: ThemeMode) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

/**
 * Toggles the FixDesk UI between the default dark workstation theme and a light
 * variant. The selected mode is persisted locally for the next visit.
 */
export function ThemeModeToggle() {
  const inputId = useId();
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const isLightTheme = theme === "light";

  useEffect(() => {
    applyTheme(theme);
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  function handleThemeChange() {
    setTheme((currentTheme) => currentTheme === "dark" ? "light" : "dark");
  }

  const movingBallStyle: ToggleCssVariables = {
    "--_toCenterXOffset": "38px",
  };

  const traceBallStyle: ToggleCssVariables = {
    "--_toCenterXOffset": "38px",
    "--_appearOffset": "0s",
  };

  return (
    <label
      className="st-reduceMotionToggleBtn theme-mode-toggle"
      htmlFor={inputId}
      title={`Switch to ${isLightTheme ? "dark" : "light"} mode`}
    >
      <span className="theme-mode-toggle__label">
        {isLightTheme ? "Light" : "Dark"}
      </span>

      <input
        id={inputId}
        className="reduceMotionToggleInput"
        type="checkbox"
        checked={isLightTheme}
        onChange={handleThemeChange}
        aria-label={`Switch to ${isLightTheme ? "dark" : "light"} mode`}
      />

      <svg
        className="reduceMotionToggle"
        viewBox="0 0 82 44"
        role="img"
        aria-hidden="true"
      >
        <rect
          className="theme-mode-toggle__track"
          x="2"
          y="6"
          width="78"
          height="32"
          rx="0"
        />
        <path
          className="theme-mode-toggle__orbit"
          d="M18 22 C28 8, 54 8, 64 22 C54 36, 28 36, 18 22Z"
        />
        <circle
          className="ballTrace"
          style={traceBallStyle}
          cx="22"
          cy="22"
          r="5"
        />
        <circle
          className="ball"
          style={movingBallStyle}
          cx="22"
          cy="22"
          r="8"
        />
        <line
          className="line"
          x1="41"
          y1="12"
          x2="41"
          y2="32"
        />
        <path
          className="theme-mode-toggle__spark theme-mode-toggle__spark--left"
          d="M13 12 L15 16 L19 18 L15 20 L13 24 L11 20 L7 18 L11 16Z"
        />
        <path
          className="theme-mode-toggle__spark theme-mode-toggle__spark--right"
          d="M67 12 L69 16 L73 18 L69 20 L67 24 L65 20 L61 18 L65 16Z"
        />
      </svg>
    </label>
  );
}
