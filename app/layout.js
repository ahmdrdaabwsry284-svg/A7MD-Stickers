export const metadata = {
  title: "A7MD Stickers",
  description: "Convert videos to WhatsApp audio stickers"
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body style={{ margin: 0 }}>
        {children}
      </body>
    </html>
  );
}

