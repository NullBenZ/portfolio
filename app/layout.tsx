import localFont from "next/font/local";
import "./globals.css";

const display = localFont({
  src: "./bitcount-grid-double.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--bitcount",
  adjustFontFallback: false,
});
const mono = localFont({
  src: "./dm-mono.woff2",
  weight: "400",
  variable: "--dm-mono",
});
export const metadata = { title: "Shakti Singh | Portfolio" };

const restoreTheme = `try {
  const theme = localStorage.getItem("theme");
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
} catch {}`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${mono.variable} ${display.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: restoreTheme }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
