
import "./globals.css";

export const metadata = {
  title: "MediTab Pharmacy",
  description: "Your trusted pharmacy",
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn">
      <body>{children}</body>
    </html>
  );
}
