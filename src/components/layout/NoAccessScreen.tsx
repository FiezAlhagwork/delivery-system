'use client';

import { useClerk, useUser } from '@clerk/nextjs';
import { House, LogOut, Mail, RotateCw, ShieldX } from 'lucide-react';
import Link from 'next/link';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { Spinner } from '@/components/ui/Spinner';

const useSignOut = () => {
  const { signOut } = useClerk();
  return () => void signOut({ redirectUrl: '/sign-in' });
};

/** The Clerk account the user is signed in with, so they know which one was refused. */
function SignedInAs() {
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress;
  if (!email) return null;
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-surface-muted px-3 py-2.5">
      <Mail className="size-4 shrink-0 text-muted" aria-hidden />
      <div className="flex min-w-0 flex-col">
        <span className="text-xs text-muted">مسجّل باسم</span>
        <span className="truncate text-sm font-medium text-foreground" dir="ltr">
          {email}
        </span>
      </div>
    </div>
  );
}

/** While GET /me is loading. Nothing else renders before it resolves. */
export function GateLoading() {
  return (
    <main className="flex min-h-full flex-col items-center justify-center gap-10 bg-sidebar p-6">
      <Logo className="h-12" title="" />
      <Spinner className="size-6 text-primary" />
    </main>
  );
}

/**
 * GET /me answered 403 (ACCOUNT_NOT_AUTHORIZED / ACCOUNT_INACTIVE). Shows the server message.
 * No retry, no toast: only sign out.
 */
export function NoAccessScreen({ message }: { message: string }) {
  const signOut = useSignOut();
  return (
    <AuthLayout title="لا يمكنك الدخول" description={message}>
      <div className="flex flex-col gap-4">
        <SignedInAs />
        <Button size="lg" onClick={signOut}>
          <LogOut className="size-4" aria-hidden />
          الدخول بحساب آخر
        </Button>
        <p className="text-center text-sm text-muted">اطلب من المدير إضافة إيميلك ثم أعد المحاولة</p>
      </div>
    </AuthLayout>
  );
}

/** GET /me failed for another reason (401, network, 5xx). */
export function GateErrorScreen({ message, onRetry }: { message: string; onRetry: () => void }) {
  const signOut = useSignOut();
  return (
    <AuthLayout title="تعذّر تحميل حسابك" description={message}>
      <div className="flex flex-col gap-3">
        <Button size="lg" onClick={onRetry}>
          <RotateCw className="size-4" aria-hidden />
          إعادة المحاولة
        </Button>
        <Button variant="ghost" onClick={signOut}>
          <LogOut className="size-4" aria-hidden />
          تسجيل الخروج
        </Button>
      </div>
    </AuthLayout>
  );
}

/** Inside the shell: the user's permissions do not include this screen. */
export function ForbiddenScreen() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="flex max-w-md flex-col items-center gap-5 text-center">
        <span className="flex size-14 items-center justify-center rounded-xl border border-sidebar-border bg-sidebar text-primary">
          <ShieldX className="size-6" aria-hidden />
        </span>
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">لا تملك صلاحية لهذه الصفحة</h1>
          <p className="text-sm leading-6 text-muted">دورك لا يسمح بفتح هذه الصفحة، تواصل مع المدير إن كنت تحتاجها.</p>
        </div>
        <Button nativeButton={false} render={<Link href="/" />}>
          <House className="size-4" aria-hidden />
          العودة للرئيسية
        </Button>
      </div>
    </div>
  );
}
