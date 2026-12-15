import { useEffect } from "react";
import { useTheme } from "next-themes";

const COLORS = { light: "#fbf7f1", dark: "#171412" };

// Keeps the browser/OS chrome colour in step with the scheme actually in use.
export default function ThemeColor() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const color = COLORS[resolvedTheme] ?? COLORS.light;
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "theme-color");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", color);
  }, [resolvedTheme]);

  return null;
}