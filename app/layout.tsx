import "./globals.css";

export const metadata = {
  title: "EvalPilot AI",
  description: "AI-powered Monitoring and Evaluation SaaS Platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

