const color = {
  canvas: "#111310",
  surface: "#151714",
  surfaceRaised: "#191c17",
  text: "#e8e5dc",
  textSecondary: "#c3c6bd",
  textMuted: "#9da594",
  textDim: "#7f8779",
  accent: "#d6e68e",
  accentMuted: "#596334",
  border: "#31372e",
  borderStrong: "#3b4138",
  danger: "#f3a39b",
};

const font = {
  family: {
    sans: "Inter, ui-sans-serif, system-ui, sans-serif",
    mono: "ui-monospace, SFMono-Regular, Menlo, monospace",
  },
  size: {
    button: "0.6rem",
    label: "0.7rem",
    small: "0.75rem",
    detail: "0.85rem",
    body: "1rem",
    editor: "0.95rem",
    heading: "1.25rem",
    display: "clamp(2rem, 4vw, 3.25rem)",
  },
  lineHeight: {
    body: 1.5,
    code: 1.6,
  },
  tracking: {
    caps: "0.08em",
    tight: "-0.03em",
  },
};

const space = {
  xs: "4px",
  sm: "8px",
  md: "12px",
  lg: "16px",
  xl: "20px",
  xxl: "24px",
  xxxl: "32px",
};

export const theme = {
  color,
  font,
  space,
  radius: {
    default: "6px",
    pill: "999px",
  },
  breakpoint: {
    mobile: "720px",
  },
  layout: {
    contentMaxWidth: "1440px",
  },
} as const;
