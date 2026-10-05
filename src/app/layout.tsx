import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LoliTrade — Каталог цен и обмена предметов",
  description: "Интерактивная таблица цен, предметов и курсов обмена игровых серверов",
  icons: {
    icon: "https://lolistaff.cloud/images/minecraft/iron_block_0.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('loli_trade_theme');if(t==='light'){document.documentElement.classList.remove('dark');document.documentElement.classList.add('light');}else{document.documentElement.classList.add('dark');document.documentElement.classList.remove('light');}}catch(e){}})()`,
          }}
        />
      </head>
      <body className="antialiased selection:bg-emerald-500/30 selection:text-emerald-300 min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
