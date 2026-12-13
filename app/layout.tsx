import localFont from "next/font/local";
import "./globals.css";

const hanken = localFont({
  src: "./hanken.woff2",
  weight: "100 900",
  variable: "--hanken",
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
      className={`${hanken.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: restoreTheme }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
