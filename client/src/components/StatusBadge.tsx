import { Badge } from '@/components/ui/badge';
import type { AttendanceStatus } from '@/lib/types';

const STYLE: Record<AttendanceStatus, { label: string; variant: 'success' | 'warning' | 'destructive' }> = {
  PRESENT: { label: 'Present', variant: 'success' },
  LATE: { label: 'Late', variant: 'warning' },
  ABSENT: { label: 'Absent', variant: 'destructive' },
};

export function StatusBadge({ status }: { status: AttendanceStatus }) {
  const { label, variant } = STYLE[status];
  return <Badge variant={variant}>{label}</Badge>;
}
