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
 * Toggles the FixDesk UI between the dark workstation theme and the light
 * archive theme. The selected mode is persisted in local storage.
 */
export function ThemeModeToggle() {
  const inputId = useId();
  const maskId = `theme-toggle-line-mask-${inputId.replace(/:/g, "")}`;
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const isLightTheme = theme === "light";

  useEffect(() => {
    applyTheme(theme);
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  function handleThemeChange() {
    setTheme((currentTheme) => currentTheme === "dark" ? "light" : "dark");
  }

  const traceStyles: ToggleCssVariables[] = [
    { "--_toCenterXOffset": "5.76px", "--_appearOffset": "-.1s" },
    { "--_toCenterXOffset": "3px", "--_appearOffset": ".02s" },
    { "--_toCenterXOffset": "0px", "--_appearOffset": ".07s" },
    { "--_toCenterXOffset": "-2.75px", "--_appearOffset": ".13s" },
  ];

  const ballStyle: ToggleCssVariables = {
    "--_toCenterXOffset": "-5.7px",
  };

  return (
    <label
      className="theme-mode-toggle st-reduceMotionToggleBtn"
      htmlFor={inputId}
      title={`Switch to ${isLightTheme ? "dark" : "light"} mode`}
    >
      <span className="theme-mode-toggle__label">
        {isLightTheme ? "Light" : "Dark"}
      </span>

      <span className="theme-mode-toggle__control" aria-hidden="true">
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
          strokeWidth={0}
          stroke="currentColor"
          fill="currentColor"
          viewBox="0 0 18 18"
          height={18}
          width={18}
          focusable="false"
        >
          <mask id={maskId}>
            <rect fill="white" height={18} width={18} />
            <rect
              className="line"
              fill="black"
              height={16}
              width="4.1"
              y={-5}
              x="9.807"
              style={{ transform: "rotate(30deg)", transformOrigin: "center" }}
            />
          </mask>

          <rect
            className="line"
            height={13}
            width="1.3"
            y="-3.3"
            x="11.3"
            style={{ transform: "rotate(30deg)", transformOrigin: "center" }}
          />

          <g mask={`url(#${maskId})`}>
            <circle
              className="ballTrace"
              style={traceStyles[0]}
              fill="none"
              strokeWidth=".1"
              r="2.95"
              cy={9}
              cx="3.24"
            />
            <circle
              className="ballTrace"
              style={traceStyles[1]}
              fill="none"
              strokeWidth=".2"
              r="2.9"
              cy={9}
              cx={6}
            />
            <circle
              className="ballTrace"
              style={traceStyles[2]}
              fill="none"
              strokeWidth=".3"
              r="2.8"
              cy={9}
              cx={9}
            />
            <circle
              className="ballTrace"
              style={traceStyles[3]}
              fill="none"
              strokeWidth=".4"
              r="2.75"
              cy={9}
              cx="11.75"
            />
            <circle
              className="ball"
              style={ballStyle}
              r={3}
              cy={9}
              cx="14.7"
            />
          </g>
        </svg>
      </span>
    </label>
  );
}
