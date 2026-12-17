import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppPreferencesProvider } from "@/components/providers/app-preferences-provider";
import { NativeMobileBridge } from "@/components/providers/native-mobile-bridge";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "EDUVERSE — School ERP, LMS & Smart Learning Ecosystem",
  description:
    "Unified School ERP, Smart Classroom, Tutor, Kids Studio, and Virtual Science Labs under one login.",
};

const ANTI_FLASH_SCRIPT = `
(function(){
  try {
    var t = localStorage.getItem('eduverse_theme') || 'light';
    var d = t === 'system' ? window.matchMedia('(prefers-color-scheme: dark)').matches : t === 'dark';
    if (d) document.documentElement.classList.add('dark');
    var f = localStorage.getItem('eduverse_font_size');
    if (f) document.documentElement.dataset.fontSize = f;
    if (localStorage.getItem('eduverse_reduced_motion') === 'true') {
      document.documentElement.classList.add('reduce-motion');
    }
  } catch(e){}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: ANTI_FLASH_SCRIPT }} />
      </head>
      <body className="min-h-screen antialiased transition-colors duration-200">
        <AppPreferencesProvider>
          <NativeMobileBridge />
          {children}
        </AppPreferencesProvider>
      </body>
    </html>
  );
}
