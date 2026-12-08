'use client';

import { Inbox, Phone, Plus, Search, Trash2, User } from 'lucide-react';
import { notFound } from 'next/navigation';
import { useState } from 'react';
import { ConnectionIndicator } from '@/components/layout/ConnectionIndicator';
import { PageShell } from '@/components/layout/PageShell';
import { Badge } from '@/components/ui/Badge';
import { Button, IconButton } from '@/components/ui/Button';
import { Card, CardBody, CardHeader, EmptyState, Skeleton } from '@/components/ui/Card';
import { ConfirmDialog, Dialog } from '@/components/ui/Dialog';
import { Field } from '@/components/ui/Field';
import { Input, Textarea } from '@/components/ui/Input';
import { Logo } from '@/components/ui/Logo';
import { OtpInput } from '@/components/ui/OtpInput';
import { Pagination } from '@/components/ui/Pagination';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Checkbox, Switch } from '@/components/ui/Switch';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { toast } from '@/components/ui/Toast';
import { env } from '@/lib/env';
import { formatMoney } from '@/lib/format';

/** Dev-only showcase of components/ui. Not available in production builds. */
export default function UiKitPage() {
  if (!env.isDev) notFound();
  return <UiKit />;
}

function UiKit() {
  const [page, setPage] = useState(1);
  const [area, setArea] = useState<string | null>(null);
  const [absent, setAbsent] = useState(false);
  const [checked, setChecked] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [otp, setOtp] = useState('12');

  return (
    <PageShell title="مكونات الواجهة" description="معاينة للتطوير فقط">
      <Card>
        <CardHeader title="اللوغو" />
        <CardBody className="flex flex-wrap items-center gap-8 rounded-b-lg bg-sidebar">
          <Logo className="h-12" />
          <Logo variant="mark" className="h-10" />
          <Logo className="h-8 text-sidebar-foreground" />
        </CardBody>
        <CardBody className="flex flex-wrap items-center gap-8">
          <Logo className="h-10 text-foreground" />
          <Logo variant="mark" className="h-8 text-foreground" />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="الأزرار" />
        <CardBody className="flex flex-wrap items-center gap-3">
          <Button>
            <Plus className="size-4" />
            طلب جديد
          </Button>
          <Button variant="secondary">تعيين كابتن</Button>
          <Button variant="outline">تعديل</Button>
          <Button variant="ghost">إلغاء</Button>
          <Button variant="danger">إلغاء الطلب</Button>
          <Button loading>جارٍ الحفظ</Button>
          <Button disabled>معطّل</Button>
          <Button size="sm">صغير</Button>
          <Button size="lg">كبير</Button>
          <IconButton label="حذف" variant="outline">
            <Trash2 className="size-4" />
          </IconButton>
          <Spinner />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="الحقول" />
        <CardBody className="grid gap-4 md:grid-cols-2">
          <Field label="رقم الهاتف" required description="مثال: 0988551090">
            <Input placeholder="09XXXXXXXX" inputMode="tel" dir="ltr" startIcon={<Phone />} />
          </Field>
          <Field label="اسم الزبون" error="هذا الحقل مطلوب">
            <Input startIcon={<User />} />
          </Field>
          <Field label="بحث">
            <Input placeholder="ابحث برقم الطلب أو الهاتف" startIcon={<Search />} />
          </Field>
          <Field label="معطّل">
            <Input value="لا يمكن التعديل" disabled readOnly />
          </Field>
          <Field label="رمز التحقق">
            <OtpInput value={otp} onChange={setOtp} />
          </Field>
          <Field label="المنطقة">
            <Select
              value={area}
              onChange={setArea}
              placeholder="اختر المنطقة"
              options={[
                { value: 'center', label: 'المركز' },
                { value: 'north', label: 'الشمال' },
                { value: 'south', label: 'الجنوب' },
              ]}
            />
          </Field>
          <Field label="كلمة السر">
            <PasswordInput placeholder="••••••••" />
          </Field>
          <Field label="ملاحظات">
            <Textarea placeholder="تفاصيل الطلب" />
          </Field>
          <div className="flex items-center gap-6">
            <Switch label="غائب" checked={absent} onCheckedChange={setAbsent} />
            <Checkbox label="طباعة الفاتورة" checked={checked} onCheckedChange={setChecked} />
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="الحالات والشارات" />
        <CardBody className="flex flex-wrap items-center gap-3">
          <StatusBadge status="NEW" />
          <StatusBadge status="CAPTAIN_WITH" />
          <StatusBadge status="DELIVERED" />
          <StatusBadge status="CANCELLED" />
          <StatusBadge alert="waiting" />
          <StatusBadge alert="late" />
          <Badge>عادي</Badge>
          <Badge tone="brand">VIP</Badge>
          <Badge tone="dark">متاح</Badge>
          <Badge tone="success">مدفوع</Badge>
          <Badge tone="danger">ممتلئ</Badge>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="الاتصال" />
        <CardBody className="flex flex-wrap items-center gap-4">
          <ConnectionIndicator status="connected" />
          <ConnectionIndicator status="connecting" />
          <ConnectionIndicator status="disconnected" />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="جدول" actions={<Button size="sm">تصدير</Button>} />
        <Table>
          <THead>
            <TR>
              <TH>رقم الطلب</TH>
              <TH>الزبون</TH>
              <TH>الحالة</TH>
              <TH>الأجرة</TH>
            </TR>
          </THead>
          <TBody>
            {[
              { id: 1000, name: 'أحمد', status: 'NEW' as const, fee: 15000 },
              { id: 1001, name: 'سارة', status: 'CAPTAIN_WITH' as const, fee: 22500 },
              { id: 1002, name: 'محمد', status: 'DELIVERED' as const, fee: 9000 },
            ].map((row) => (
              <TR key={row.id}>
                <TD className="font-semibold">{row.id}</TD>
                <TD>{row.name}</TD>
                <TD>
                  <StatusBadge status={row.status} />
                </TD>
                <TD>{formatMoney(row.fee)}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
        <Pagination page={page} lastPage={4} total={87} onPageChange={setPage} className="border-t border-border" />
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader title="فارغ" />
          <EmptyState icon={<Inbox />} title="لا توجد طلبات" description="الطلبات الجديدة رح تظهر هون." />
        </Card>
        <Card>
          <CardHeader title="تحميل" />
          <CardBody className="flex flex-col gap-3">
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-4" />
            <Skeleton className="h-4 w-3/4" />
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="نوافذ وتنبيهات" />
        <CardBody className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => setDialogOpen(true)}>
            نافذة
          </Button>
          <Button variant="outline" onClick={() => setConfirmOpen(true)}>
            تأكيد
          </Button>
          <Button variant="outline" onClick={() => toast('الكابتن ممتلئ، اختر كابتن آخر')}>
            Toast خطأ
          </Button>
          <Button variant="outline" onClick={() => toast('تم حفظ الطلب', { type: 'success' })}>
            Toast نجاح
          </Button>
        </CardBody>
      </Card>

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="تعيين كابتن"
        description="الطلب رقم 1000"
        footer={
          <>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              إلغاء
            </Button>
            <Button onClick={() => setDialogOpen(false)}>تعيين</Button>
          </>
        }
      >
        <Field label="الكابتن">
          <Select value={null} onChange={() => undefined} options={[{ value: '1', label: 'كابتن 1' }]} />
        </Field>
      </Dialog>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="إلغاء الطلب؟"
        description="ما فيك ترجع عن هالعملية."
        variant="danger"
        confirmLabel="إلغاء الطلب"
        cancelLabel="رجوع"
        onConfirm={() => setConfirmOpen(false)}
      />
    </PageShell>
  );
}
