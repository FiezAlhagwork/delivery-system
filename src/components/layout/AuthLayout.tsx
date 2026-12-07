import { Bike, Package, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';
import { Logo } from '@/components/ui/Logo';

const FEATURES = [
  { icon: Package, title: 'طلبات لحظية', text: 'كل طلب جديد يظهر فوراً مع تنبيه صوتي' },
  { icon: Bike, title: 'توزيع على الكباتن', text: 'لوحة الكباتن حسب الدور والحالة' },
  { icon: Wallet, title: 'حسابات دقيقة', text: 'أرصدة الكباتن والدفعات بالليرة الجديدة' },
];

/** Split auth screen: form on the start side, brand panel on the end side (desktop only). */
export function AuthLayout({
  title,
  description,
  footer,
  children,
}: {
  title: string;
  description?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="grid min-h-full grid-cols-1 bg-surface lg:grid-cols-2">
      <section className="flex min-w-0 flex-col px-6 py-8 sm:px-10">
        <Logo className="h-7 self-start text-foreground" />
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="flex w-full max-w-sm flex-col gap-8">
            <div className="flex flex-col gap-2">
              <h1 className="text-3xl font-bold tracking-tight text-foreground">{title}</h1>
              {description ? <p className="text-sm leading-6 text-muted">{description}</p> : null}
            </div>
            {children}
            {footer ? <p className="text-center text-sm text-muted">{footer}</p> : null}
          </div>
        </div>
        <p className="text-xs text-muted">E.GO Delivery</p>
      </section>

      <aside className="relative hidden overflow-hidden bg-sidebar p-12 text-sidebar-foreground lg:flex lg:flex-col">
        {/* Decoration: oversized mark and a thin accent line. */}
        <Logo
          variant="mark"
          title=""
          className="pointer-events-none absolute -bottom-20 -end-56 h-112 text-sidebar-foreground opacity-[0.035]"
        />
        <span className="absolute inset-y-0 start-0 w-1 bg-primary" aria-hidden />

        <Logo className="relative h-10 self-start" />

        <div className="relative flex flex-1 flex-col justify-center gap-10">
          <div className="flex flex-col gap-4">
            <span className="w-fit rounded-full bg-sidebar-active px-3 py-1 text-xs font-medium text-primary">
              لوحة التحكم
            </span>
            <h2 className="max-w-lg text-4xl leading-tight font-bold">
              إدارة الطلبات والكباتن <span className="text-primary">من مكان واحد</span>
            </h2>
            <p className="max-w-md text-base leading-7 text-sidebar-muted">
              سجّل الطلب، وزّعه على الكابتن، واطبع الفاتورة، وتابع الحسابات بخطوات بسيطة.
            </p>
          </div>

          <ul className="flex flex-col gap-5">
            {FEATURES.map(({ icon: Icon, title: featureTitle, text }) => (
              <li key={featureTitle} className="flex items-start gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-sidebar-border bg-sidebar-active text-primary">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="font-semibold">{featureTitle}</span>
                  <span className="text-sm text-sidebar-muted">{text}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-sidebar-muted">E.GO Delivery · مكتب توصيل الطلبات</p>
      </aside>
    </main>
  );
}
