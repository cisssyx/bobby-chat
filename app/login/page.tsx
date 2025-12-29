'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Logo } from '@/components/ui/logo';
import { signInWithGoogle } from '@/lib/supabase/auth';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      await signInWithGoogle();
    } catch (error) {
      console.error('Login error:', error);
      setLoading(false);
    }
  };

  return (
    <div className="bg-background flex min-h-screen">
      <header className="bg-background fixed top-0 right-0 left-0 z-50 h-20 border-b">
        <div className="mx-auto flex h-full max-w-[1440px] items-center px-4 md:px-8">
          <Link href="/">
            <Logo size="md" />
          </Link>
        </div>
      </header>

      <div className="flex w-full pt-20">
        <div className="flex w-full flex-col justify-center px-6 py-12 md:w-1/2 md:px-16 lg:px-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md"
          >
            <h1 className="text-foreground mb-10 text-2xl font-bold md:text-3xl">
              Get Started Now
            </h1>

            <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
              <div className="space-y-2">
                <label className="text-foreground text-sm font-medium">
                  Name
                </label>
                <Input
                  type="text"
                  placeholder="Enter your name"
                  className="border-border h-12 rounded-lg"
                />
              </div>

              <div className="space-y-2">
                <label className="text-foreground text-sm font-medium">
                  Email address
                </label>
                <Input
                  type="email"
                  placeholder="Enter your email"
                  className="border-border h-12 rounded-lg"
                />
              </div>

              <div className="space-y-2">
                <label className="text-foreground text-sm font-medium">
                  Password
                </label>
                <Input
                  type="password"
                  placeholder="Enter password"
                  className="border-border h-12 rounded-lg"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="terms"
                  className="accent-primary h-4 w-4 rounded"
                />
                <label htmlFor="terms" className="text-foreground text-sm">
                  I agree to the{' '}
                  <span className="text-primary underline">terms & policy</span>
                </label>
              </div>

              <Button
                type="submit"
                className="bg-primary hover:bg-primary/90 h-12 w-full text-base font-medium"
              >
                Create Free Account
              </Button>
            </form>

            <div className="my-6 flex items-center gap-4">
              <div className="bg-border h-px flex-1" />
              <span className="text-muted-foreground text-sm">Or</span>
              <div className="bg-border h-px flex-1" />
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="h-12 flex-1 gap-2"
                onClick={handleGoogleSignIn}
                disabled={loading}
              >
                {loading ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : (
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                )}
                <span>Sign in with Google</span>
              </Button>
              <Button variant="outline" className="h-12 flex-1 gap-2" disabled>
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                </svg>
                <span>Sign in with Apple</span>
              </Button>
            </div>

            <p className="text-foreground mt-6 text-center text-sm">
              Have an account?{' '}
              <Link href="/login" className="text-primary font-medium">
                Sign In
              </Link>
            </p>
          </motion.div>
        </div>

        <div className="relative hidden overflow-hidden md:flex md:w-1/2">
          <Image
            src="/login-image.png"
            alt="Neural Network"
            fill
            className="object-cover"
            priority
          />
        </div>
      </div>
    </div>
  );
}
