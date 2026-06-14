'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Upload,
  Shield,
  Key,
  Clock,
  Zap,
  ArrowRight,
} from 'lucide-react';

export default function Home() {
  const [user, setUser] = useState<{
    name?: string | null;
    email?: string | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/auth/get-session')
      .then((res) => res.json())
      .then((data) => {
        setUser(data?.user || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const features = [
    {
      icon: Key,
      title: 'Single-Use Keys',
      description: 'Create secure, single-use keys for each AI agent upload',
    },
    {
      icon: Shield,
      title: 'Secure Uploads',
      description: 'Files are securely stored and accessible only via unique URLs',
    },
    {
      icon: Clock,
      title: 'Auto-Expiration',
      description: 'Files automatically expire after a configurable time period',
    },
    {
      icon: Zap,
      title: 'Easy Integration',
      description: 'Simple API endpoints that work with any AI agent or tool',
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="flex h-16 items-center justify-between border-b bg-card/50 px-4 backdrop-blur-sm md:px-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <Upload className="h-5 w-5" />
          Agent Uploader
        </Link>
        <div className="flex items-center gap-4">
          {!loading &&
            (user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                href="/sign-in"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                Sign In
              </Link>
            ))}
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="container mx-auto px-4 py-24 md:px-6 md:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
              Secure File Upload{' '}
              <span className="text-primary">for AI Agents</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Create single-use keys and prompts that let AI agents securely
              upload files with configurable expiration times. Perfect for APKs,
              documents, and any file type.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              {!loading &&
                (user ? (
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 rounded-md bg-primary px-8 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                  >
                    Go to Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
              <>
                <Link
                  href="/sign-in"
                  className="inline-flex items-center gap-2 rounded-md bg-primary px-8 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  </svg>
                  Sign In with SSO
                </Link>
                <Link
                  href="/sign-in"
                  className="inline-flex items-center gap-2 rounded-md border px-8 py-3 text-sm font-medium hover:bg-accent"
                >
                  Sign In with Email
                </Link>
              </>
                ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-t bg-muted/30 py-24">
          <div className="container mx-auto px-4 md:px-6">
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-lg border bg-card p-6 shadow-sm"
                >
                  <feature.icon className="h-10 w-10 text-primary" />
                  <h3 className="mt-4 text-lg font-medium">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="border-t py-24">
          <div className="container mx-auto px-4 md:px-6">
            <div className="mx-auto max-w-3xl text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight">
                How It Works
              </h2>
              <p className="mt-4 text-muted-foreground">
                Three simple steps to get started
              </p>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              {[
                {
                  step: '1',
                  title: 'Create a Key',
                  description:
                    'Generate a single-use key with your desired file expiration time',
                },
                {
                  step: '2',
                  title: 'Build a Prompt',
                  description:
                    'Create a prompt with the API URL and key for your AI agent',
                },
                {
                  step: '3',
                  title: 'Upload & Access',
                  description:
                    'AI agent uploads file using the key, you get a download link',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="flex flex-col items-center text-center"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                    {item.step}
                  </div>
                  <h3 className="mt-4 text-lg font-medium">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* API Example */}
        <section className="border-t bg-muted/30 py-24">
          <div className="container mx-auto px-4 md:px-6">
            <div className="mx-auto max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight text-center mb-8">
                Simple API Integration
              </h2>
              <div className="rounded-lg bg-card border p-6">
                <pre className="text-sm overflow-x-auto">
                  <code className="language-bash">
                    {`# Upload a file using curl
curl -X POST https://your-domain.com/api/upload \\
  -H "x-upload-key: YOUR_SINGLE_USE_KEY" \\
  -F "file=@your-file.apk"

# Response:
{
  "success": true,
  "downloadUrl": "https://your-domain.com/api/files/abc123",
  "expiresAt": "2024-01-25T10:00:00Z"
}`}
                  </code>
                </pre>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          Agent Uploader - Secure file uploads for AI agents
        </div>
      </footer>
    </div>
  );
}
