import type { ParsedUpiPayload } from '../engine/types';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Card, CardContent, CardHeader } from './ui/card';
import { Link2 } from 'lucide-react';

interface PaymentCardProps {
  payload: ParsedUpiPayload;
}

function formatAmount(amount: number | undefined, currency: string | undefined): string {
  if (amount === undefined) return 'Not specified';
  return `${currency || 'INR'} ${amount.toFixed(2)}`;
}

export function PaymentCard({ payload }: PaymentCardProps) {
  if (payload.isUrl) {
    return (
      <section className="payment-card my-4" aria-label="QR link details">
        <Card className="border-amber-300 bg-amber-50/70 text-slate-900 shadow-sm">
          <CardContent className="p-4 sm:p-5">
            <Alert className="border-amber-300 bg-transparent text-amber-950">
              <Link2 aria-hidden="true" />
              <AlertTitle className="link-warning font-semibold">This QR opens a web link</AlertTitle>
              <AlertDescription className="link-text break-all font-mono text-xs leading-relaxed">
                {payload.raw}
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </section>
    );
  }

  if (!payload.isUpi) {
    return (
      <section className="payment-card my-4" aria-label="QR details">
        <Card className="border-slate-200 bg-white text-slate-900 shadow-sm">
          <CardContent className="p-4 sm:p-5">
            <p className="text-sm leading-relaxed text-slate-600">
              This QR is not a supported UPI payment code.
            </p>
          </CardContent>
        </Card>
      </section>
    );
  }

  return (
    <section className="payment-card my-4" aria-label="Payment details">
      <Card className="border-slate-200 bg-white text-slate-900 shadow-sm">
        <CardHeader className="gap-1 p-4 pb-3 sm:p-5 sm:pb-4">
          <p className="eyebrow mb-0 text-teal-700">Payment summary</p>
          <h2 className="font-heading text-lg font-semibold tracking-tight">Payment details</h2>
        </CardHeader>
        <CardContent className="p-4 pt-0 sm:p-5 sm:pt-0">
          <dl className="payment-details grid divide-y divide-slate-100">
            <div className="grid gap-1 py-3 first:pt-0 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4">
              <dt className="text-sm text-slate-500">Payee name</dt>
              <dd className="break-words text-sm font-medium text-slate-900">{payload.pn || 'Not provided'}</dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4">
              <dt className="text-sm text-slate-500">UPI ID</dt>
              <dd className="break-all font-mono text-sm font-medium text-slate-900">{payload.pa || 'Not provided'}</dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4">
              <dt className="text-sm text-slate-500">Amount</dt>
              <dd className="text-sm font-semibold tabular-nums text-slate-900">{formatAmount(payload.am, payload.cu)}</dd>
            </div>
            <div className="grid gap-1 py-3 last:pb-0 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4">
              <dt className="text-sm text-slate-500">Note</dt>
              <dd className="break-words text-sm text-slate-800">{payload.tn || 'No note'}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </section>
  );
}
