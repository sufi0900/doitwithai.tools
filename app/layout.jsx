export const metadata = {
  title: "Studio Admin · Do It With AI",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark">
      <head>
        <link rel="stylesheet" href="/dashboard.css" />
        <link rel="stylesheet" href="/telemetry-breakdown.css" />
        <link rel="stylesheet" href="/monetization-control.css" />
        <link rel="stylesheet" href="/contact-inbox.css" />
        <link rel="stylesheet" href="/founder-hub.css" />
      </head>
      <body>
        {children}
        <script src="/telemetry-breakdown.mjs" type="module"></script>
        <script src="/dashboard.mjs" type="module"></script>
        <script src="/monetization-control.mjs" type="module"></script>
        <script src="/contact-inbox.mjs" type="module"></script>
        <script src="/founder-hub.mjs" type="module"></script>
        <script src="/portfolio-hub.mjs" type="module"></script>
      </body>
    </html>
  );
}
