'use client';

import { useRouter } from 'next/navigation';

type NavigateArgs = {
  decorateUrl: (url: string) => string;
};

/** `navigate` callback for signIn/signUp.finalize(): activates the session, then goes to the dashboard. */
export function useFinalizeNavigate() {
  const router = useRouter();
  return ({ decorateUrl }: NavigateArgs) => {
    // decorateUrl may return an absolute URL (Safari ITP).
    const url = decorateUrl('/');
    if (url.startsWith('http')) window.location.href = url;
    else router.replace(url);
  };
}
