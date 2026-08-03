import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Fix-It | AI Agent Git Diff Reviewer & Auto-Patcher',
  description: 'Autonomous AI Agent that reviews git diffs (Plan -> Analyse -> Patch -> Verify) and outputs severity findings, security patches, and test logs.',
  keywords: ['git diff', 'AI code review', 'security audit', 'auto patch', 'Next.js', 'OpenAI Codex'],
  authors: [{ name: 'OpenAI Codex' }],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#090d16] text-gray-100 antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
        {children}
      </body>
    </html>
  );
}
