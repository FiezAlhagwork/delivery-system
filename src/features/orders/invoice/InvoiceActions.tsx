'use client';

import { FileDown, MessageCircle, Printer } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { toastActionError } from '@/lib/api/form-errors';
import type { Invoice, OrderDetail, PrintType } from '@/lib/api/types';
import { useInvoice, usePrintInvoice } from '../hooks';
import { InvoicePrintFrame } from './InvoicePrintFrame';

type Job = { invoice: Invoice; type: PrintType };

/**
 * Print, PDF and WhatsApp, each shown from the server's `actions` only.
 * PDF is the same invoice drawn by the browser and downloaded directly (InvoicePrintFrame).
 */
export function InvoiceActions({ order }: { order: OrderDetail }) {
  const a = order.actions;
  // Loaded ahead so the WhatsApp link is a plain link (a window opened after a request gets blocked).
  const invoice = useInvoice(order.id, a.whatsapp_captain);
  const print = usePrintInvoice(order.id);
  const [job, setJob] = useState<Job | null>(null);

  const start = (type: PrintType) =>
    print.mutate(type, {
      onSuccess: (data) => {
        setJob({ invoice: data, type });
      },
      onError: toastActionError,
    });

  if (!a.print && !a.download_pdf && !a.whatsapp_captain) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {a.print ? (
        <Button variant="outline" loading={print.isPending && print.variables === 'print'} onClick={() => start('print')}>
          <Printer className="size-4" aria-hidden />
          طباعة الفاتورة
        </Button>
      ) : null}
      {a.download_pdf ? (
        <Button variant="outline" loading={(print.isPending && print.variables === 'pdf') || job?.type === 'pdf'} onClick={() => start('pdf')}>
          <FileDown className="size-4" aria-hidden />
          تنزيل PDF
        </Button>
      ) : null}
      {a.whatsapp_captain ? (
        invoice.data ? (
          <Button
            variant="outline"
            nativeButton={false}
            render={<a href={invoice.data.whatsapp_url} target="_blank" rel="noopener noreferrer" />}
          >
            <MessageCircle className="size-4" aria-hidden />
            واتساب الكابتن
          </Button>
        ) : (
          <Button variant="outline" disabled loading={invoice.isPending}>
            <MessageCircle className="size-4" aria-hidden />
            واتساب الكابتن
          </Button>
        )
      ) : null}
      {job ? (
        <InvoicePrintFrame
          invoice={job.invoice}
          title={`فاتورة-${job.invoice.order_number}`}
          mode={job.type === 'pdf' ? 'pdf' : 'print'}
          onDone={() => setJob(null)}
        />
      ) : null}
    </div>
  );
}
