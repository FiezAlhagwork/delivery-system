import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

/** "← كل الطلبات": back from a detail screen to its list. */
export function BackLink({ href, label, className = 'self-start' }: { href: string; label: string; className?: string }) {
  return (
    <Button variant="ghost" size="sm" className={className} nativeButton={false} render={<Link href={href} />}>
      <ArrowRight className="size-4 ltr:rotate-180" aria-hidden />
      {label}
    </Button>
  );
}
