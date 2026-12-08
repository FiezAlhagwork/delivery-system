'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { toast } from '@/components/ui/Toast';
import type { Invoice as InvoiceData } from '@/lib/api/types';
import { Invoice } from './Invoice';

const FRAME_DOC =
  '<!DOCTYPE html><html dir="rtl"><head><style>@page{size:80mm 200mm;margin:0}html,body{margin:0;padding:0;background:#fff}</style></head><body></body></html>';

/**
 * Renders the invoice in its own hidden iframe, then either prints it or saves it as a PDF file.
 * Print: Chrome ignores the 80mm @page size when printing the whole app page; in an isolated
 * document it keeps it. The page height is measured from the invoice, so it is one page as long as
 * the receipt.
 * PDF: the browser draws the invoice (so Arabic is shaped right), it becomes a one-page 80mm PDF
 * as long as the receipt, and downloads directly as `{title}.pdf`.
 */
export function InvoicePrintFrame({
  invoice,
  title,
  mode,
  onDone,
}: {
  invoice: InvoiceData;
  title: string;
  mode: 'print' | 'pdf';
  onDone: () => void;
}) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const printed = useRef(false);
  const [body, setBody] = useState<HTMLElement | null>(null);

  const prepare = (frame: HTMLIFrameElement) => {
    const doc = frame.contentDocument;
    if (!doc) return;
    doc.title = title;
    // The app's stylesheets (invoice.css among them), so dev and build both work.
    document.head.querySelectorAll('link[rel="stylesheet"], style').forEach((node) => {
      doc.head.appendChild(node.cloneNode(true));
    });
    setBody(doc.body);
  };

  // Chrome names the saved PDF after the tab title.
  useEffect(() => {
    const previous = document.title;
    document.title = title;
    return () => {
      document.title = previous;
    };
  }, [title]);

  // Reads the latest mode / title / onDone without making them effect dependencies.
  const output = useEffectEvent((frame: HTMLIFrameElement) => {
    void (mode === 'pdf' ? saveFramePdf(frame, title) : printFrame(frame))
      .catch(() => toast('تعذّر تجهيز الفاتورة، حاول مجدداً'))
      .finally(onDone);
  });

  // Once the invoice is rendered inside the frame: print it, once.
  useEffect(() => {
    const frame = frameRef.current;
    if (!body || !frame || printed.current) return;
    printed.current = true;
    output(frame);
  }, [body]);

  return (
    <>
      <iframe
        ref={frameRef}
        title={title}
        aria-hidden
        tabIndex={-1}
        srcDoc={FRAME_DOC}
        className="pointer-events-none fixed start-[-10000px] top-0 h-[200mm] w-[80mm] border-0"
        onLoad={(e) => prepare(e.currentTarget)}
      />
      {body ? createPortal(<Invoice invoice={invoice} />, body) : null}
    </>
  );
}

/** Waits until the frame's stylesheets and logo are loaded; returns the rendered invoice. */
async function readyInvoice(frame: HTMLIFrameElement): Promise<HTMLElement | null> {
  const doc = frame.contentDocument;
  if (!doc) return null;
  const links = Array.from(doc.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'));
  await Promise.all(
    links.map((link) =>
      link.sheet
        ? undefined
        : new Promise((done) => {
            link.addEventListener('load', done, { once: true });
            link.addEventListener('error', done, { once: true });
          }),
    ),
  );
  // The logo must be loaded, or the print shows an empty box.
  await Promise.all(Array.from(doc.images).map((img) => img.decode().catch(() => undefined)));
  return doc.querySelector<HTMLElement>('.invoice');
}

const PX_TO_MM = 25.4 / 96;
const PAGE_WIDTH_MM = 80;

/** Sets the page height from the invoice, then prints the frame; resolves once the dialog closes. */
async function printFrame(frame: HTMLIFrameElement) {
  const invoiceEl = await readyInvoice(frame);
  const doc = frame.contentDocument;
  const win = frame.contentWindow;
  if (!doc || !win) return;
  if (invoiceEl) {
    const heightMm = Math.ceil(invoiceEl.offsetHeight * PX_TO_MM) + 4;
    const pageSize = doc.createElement('style');
    pageSize.textContent = `@page { size: ${PAGE_WIDTH_MM}mm ${heightMm}mm; margin: 0; }`;
    doc.head.appendChild(pageSize);
  }
  const closed = new Promise<void>((done) => win.addEventListener('afterprint', () => done(), { once: true }));
  win.focus();
  win.print();
  await closed;
}

/** Draws the invoice to an image and saves it as a one-page 80mm PDF (libraries load on demand). */
async function saveFramePdf(frame: HTMLIFrameElement, title: string) {
  const invoiceEl = await readyInvoice(frame);
  if (!invoiceEl) throw new Error('Invoice not rendered');
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas-pro'), import('jspdf')]);
  await rasterizeImages(invoiceEl);
  const canvas = await html2canvas(invoiceEl, { scale: 3, backgroundColor: '#ffffff', useCORS: true });
  const widthMm = invoiceEl.offsetWidth * PX_TO_MM;
  const heightMm = invoiceEl.offsetHeight * PX_TO_MM;
  const pdf = new jsPDF({ unit: 'mm', format: [PAGE_WIDTH_MM, Math.ceil(heightMm) + 4], compress: true });
  pdf.addImage(canvas, 'PNG', (PAGE_WIDTH_MM - widthMm) / 2, 2, widthMm, heightMm);
  pdf.save(`${title}.pdf`);
}

/**
 * html2canvas draws an SVG without width/height at a default size, so the logo comes out cropped.
 * Each image is drawn to a PNG first, at its on-screen box with `object-fit: contain`.
 */
async function rasterizeImages(root: HTMLElement) {
  const scale = 3;
  await Promise.all(
    Array.from(root.querySelectorAll('img')).map(async (img) => {
      const box = img.getBoundingClientRect();
      if (!box.width || !box.height || !img.naturalWidth || !img.naturalHeight) return;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(box.width * scale);
      canvas.height = Math.round(box.height * scale);
      const context = canvas.getContext('2d');
      if (!context) return;
      const fit = Math.min(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
      const width = img.naturalWidth * fit;
      const height = img.naturalHeight * fit;
      context.drawImage(img, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
      img.src = canvas.toDataURL('image/png');
      await img.decode().catch(() => undefined);
    }),
  );
}
