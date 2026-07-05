export const colors = {
  background: "#f7f4ef",
  surface: "#ffffff",
  surfaceMuted: "#eee9df",
  border: "#ded8ce",
  text: "#151515",
  textMuted: "#5f625f",
  primary: "#1f6f68",
  primaryMuted: "#dcefed",
  accent: "#b5532b",
  success: "#247a4d",
  successMuted: "#dff2e8",
  warning: "#936400",
  warningMuted: "#fff1c7",
  danger: "#a33b3b",
  dangerMuted: "#f9dddd",
  info: "#335f9f",
  infoMuted: "#e1ebfb"
} as const;

export type ColorToken = keyof typeof colors;
