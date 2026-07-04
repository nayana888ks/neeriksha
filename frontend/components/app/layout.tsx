import "./globals.css";

export const metadata = {
  title: "Niriksha",
  description: "City issue reporting and tracking",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

