export const metadata = {
  title: "Studio Admin · Do It With AI",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark">
      <head><link rel="stylesheet" href="/dashboard.css" /></head>
      <body>
        {children}
        <script src="/dashboard.mjs" type="module"></script>
      </body>
    </html>
  );
}
