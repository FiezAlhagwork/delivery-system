import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { CaptainStatus, Stats } from '@/lib/api/types';
import { formatMoney } from '@/lib/format';

const CAPTAIN_ORDER: CaptainStatus[] = ['available', 'busy', 'full', 'absent', 'inactive'];

/** Captains right now (not in the period), and the period's customers. */
export function NowCard({ captains, customers }: { captains: Stats['captains']['counts']; customers: Stats['customers'] }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader title="الكباتن الآن" actions={<span className="text-xs text-muted tabular-nums">{captains.active} فعّال من {captains.total}</span>} />
        <CardBody>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {CAPTAIN_ORDER.map((status) => (
              <li key={status} className="flex flex-col items-start gap-2">
                <StatusBadge captain={status} />
                <span className="text-xl font-bold tabular-nums">{formatMoney(captains[status])}</span>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="الزبائن في الفترة" />
        <CardBody>
          <dl className="grid grid-cols-3 gap-3">
            <Count label="جدد" value={customers.new} />
            <Count label="طلبوا" value={customers.active} />
            <Count label="طلبوا أكثر من مرة" value={customers.returning} />
          </dl>
        </CardBody>
      </Card>
    </div>
  );
}

function Count({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="text-xl font-bold tabular-nums">{formatMoney(value)}</dd>
    </div>
  );
}
