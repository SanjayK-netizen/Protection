import type { HistoryRecord } from '../../study/history';
import { formatHash } from '../../app/routing';
import { Alert, AlertDescription, AlertTitle } from '../../components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';

interface DashboardScreenProps {
  history: HistoryRecord[];
}

export function DashboardScreen({ history }: DashboardScreenProps) {
  const inspectionCount = history.filter(record => record.record_type === 'inspect').length;

  return (
    <section className="workspace-screen dashboard-screen">
      <header className="page-header">
        <div>
          <p className="eyebrow">QRShield · Offline QR checks</p>
          <h1>Check a payment QR</h1>
          <p>Review the payment details and look for common warning signs before you pay.</p>
        </div>
        <span className="offline-pill inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800">
          <span className="size-2 rounded-full bg-emerald-600" aria-hidden="true" />
          Processed on this device
        </span>
      </header>

      <section className="panel status-panel rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Start here</p>
            <h2 className="font-heading text-lg font-semibold text-slate-950">Scan or paste a QR payload</h2>
          </div>
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          QRShield checks the decoded payment information for risk patterns. It cannot confirm
          that a QR code is original or prove that a recipient is genuine.
        </p>
        <a
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white no-underline shadow-sm transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
          href={formatHash({ page: 'research-inspect' })}
        >
          Inspect a QR code
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </section>

      <div className="stat-grid grid grid-cols-1 gap-3 sm:grid-cols-2" role="group" aria-label="Local inspection summary">
        <Card className="stat-card border-slate-200 bg-white shadow-sm">
          <CardHeader className="gap-1 px-4 pt-4 pb-0">
            <CardTitle className="text-sm font-medium text-slate-600">Inspections saved</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pt-2 pb-4">
            <strong className="block font-heading text-2xl font-semibold tabular-nums text-slate-950">{inspectionCount}</strong>
            <small className="mt-1 block text-xs text-slate-500">Stored in this browser only</small>
          </CardContent>
        </Card>
        <Card className="stat-card border-slate-200 bg-white shadow-sm">
          <CardHeader className="gap-1 px-4 pt-4 pb-0">
            <CardTitle className="text-sm font-medium text-slate-600">Payment verification</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pt-2 pb-4">
            <strong className="block font-heading text-2xl font-semibold text-slate-950">Not available</strong>
            <small className="mt-1 block text-xs text-slate-500">No bank or merchant connection</small>
          </CardContent>
        </Card>
      </div>

      <Alert role="note" className="border-amber-200 bg-amber-50/80 p-4 text-amber-950">
        <ShieldCheck className="size-5 text-amber-700" aria-hidden="true" />
        <AlertTitle className="font-heading text-base font-semibold">A clean check is not proof of authenticity</AlertTitle>
        <AlertDescription className="mt-1 text-sm leading-relaxed text-amber-950">
          A copied QR code can contain the same details as an original. Independently confirm the
          recipient and amount with the merchant before approving a payment.
        </AlertDescription>
      </Alert>
    </section>
  );
}
