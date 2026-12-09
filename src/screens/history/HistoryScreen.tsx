import { useMemo, useState } from 'react';
import { downloadHistoryCsv } from '../../study/csv';
import { clearHistory, useHistoryRecords } from '../../study/history';
import { verdictLabel } from '../../components/VerdictBadge';
import { Alert, AlertDescription, AlertTitle } from '../../components/ui/alert';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import GradientButton from '../../components/kokonutui/gradient-button';
import { Info, ShieldCheck } from 'lucide-react';

export function HistoryScreen() {
  const records = useHistoryRecords();
  const [filter, setFilter] = useState<'all' | 'inspect' | 'session'>('all');
  const [search, setSearch] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState('');
  const filtered = useMemo(() => records.filter(record =>
    (filter === 'all' || record.record_type === filter) &&
    `${record.participant_code} ${record.scenario_id} ${record.decision} ${record.explanation_text}`
      .toLowerCase().includes(search.toLowerCase())
  ), [records, filter, search]);
  const inspectionCount = records.filter(record => record.record_type === 'inspect').length;
  const previousSessionCount = records.filter(record => record.record_type === 'session').length;

  function deleteAll() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    const deletedFromStorage = clearHistory();
    setConfirmDelete(false);
    setMessage(deletedFromStorage
      ? 'All local history was deleted from this browser.'
      : 'This tab’s in-memory history was cleared, but browser storage could not be cleared or confirmed. Use browser site-data settings to remove any saved records.');
  }

  return (
    <section className="workspace-screen">
      <header className="page-header">
        <div>
          <p className="eyebrow">This browser only</p>
          <h1>History &amp; export</h1>
          <Alert role="note" className="local-data-warning mt-3 max-w-4xl border-amber-200 bg-amber-50/80 text-amber-950">
            <Info className="size-4 text-amber-700" aria-hidden="true" />
            <AlertDescription className="text-sm leading-relaxed text-amber-950">
              History is stored in this browser and is not uploaded. If browser storage is blocked, saved history may be unavailable; use your browser’s site-data settings to remove data that QRShield cannot access.
            </AlertDescription>
          </Alert>
        </div>
      </header>
      <div className="stat-grid history-stats grid grid-cols-1 gap-3 md:grid-cols-3" role="group" aria-label="History totals">
        <Card className="stat-card border-slate-200 bg-white shadow-sm">
          <CardHeader className="px-4 pt-4 pb-0"><CardTitle className="text-sm font-medium text-slate-600">Total records</CardTitle></CardHeader>
          <CardContent className="px-4 pt-2 pb-4"><strong className="font-heading text-2xl font-semibold tabular-nums text-slate-950">{records.length}</strong></CardContent>
        </Card>
        <Card className="stat-card border-slate-200 bg-white shadow-sm">
          <CardHeader className="px-4 pt-4 pb-0"><CardTitle className="text-sm font-medium text-slate-600">QR inspections</CardTitle></CardHeader>
          <CardContent className="px-4 pt-2 pb-4"><strong className="font-heading text-2xl font-semibold tabular-nums text-slate-950">{inspectionCount}</strong></CardContent>
        </Card>
        <Card className="stat-card border-slate-200 bg-white shadow-sm">
          <CardHeader className="px-4 pt-4 pb-0"><CardTitle className="text-sm font-medium text-slate-600">Earlier study records</CardTitle></CardHeader>
          <CardContent className="px-4 pt-2 pb-4"><strong className="font-heading text-2xl font-semibold tabular-nums text-slate-950">{previousSessionCount}</strong></CardContent>
        </Card>
      </div>
      <section className="panel table-panel rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
        <Card className="history-privacy-note mb-5 border-slate-200 bg-slate-50 shadow-none">
          <CardHeader className="px-4 pt-4 pb-0">
            <CardTitle className="flex items-center gap-2 font-heading text-base font-semibold text-slate-950">
              <ShieldCheck className="size-4 text-teal-700" aria-hidden="true" />
              Review, export, or delete your records
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 px-4 pt-2 pb-4 text-sm leading-relaxed text-slate-600">
            <p>Review saved records in the table below. Export downloads the currently visible records only; search and record-type filters apply. Exporting does not upload data or delete the local copy.</p>
            <p><strong className="font-semibold text-slate-900">The CSV contains:</strong> participant codes, study mode and labels, scenario or record references, decisions, correctness and recommendation-following fields, timestamps, context, consent, verdicts, triggered rule IDs, and any explanation text you entered.</p>
            <p><strong className="font-semibold text-slate-900">The CSV does not contain:</strong> raw QR payloads, decoded payment addresses, camera frames, or uploaded images. The file is unencrypted; review free-text explanations before sharing it.</p>
          </CardContent>
        </Card>
        <div className="history-toolbar">
          <label className="field-label text-sm font-medium text-slate-700" htmlFor="history-search">Search records</label>
          <Input id="history-search" className="h-11 border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus-visible:border-teal-600 focus-visible:ring-teal-600/20" value={search} onChange={event => setSearch(event.target.value)} placeholder="Participant code, record ID, decision..." />
          <label className="field-label text-sm font-medium text-slate-700" htmlFor="history-mode">Record type</label>
          <select id="history-mode" className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2" value={filter} onChange={event => setFilter(event.target.value as typeof filter)}>
            <option value="all">All records</option><option value="inspect">QR inspections</option><option value="session">Earlier study records</option>
          </select>
          <div className="history-actions flex flex-wrap gap-2">
            <GradientButton type="button" className="h-10" disabled={filtered.length === 0} onClick={() => downloadHistoryCsv(filtered)}>Export {filtered.length} visible records</GradientButton>
            {!confirmDelete ? (
              <Button type="button" variant="outline" className="h-10 border-rose-300 bg-white text-rose-700 hover:bg-rose-50" disabled={records.length === 0} onClick={deleteAll}>Delete all local records</Button>
            ) : (
              <div className="confirm-delete flex flex-wrap items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3" role="group" aria-label="Confirm deletion">
                <p className="w-full text-sm leading-relaxed text-rose-900">Delete all {records.length} local records, including records hidden by filters? This cannot be undone.</p>
                <Button type="button" variant="destructive" className="h-10 border-rose-700 bg-rose-700 text-white hover:bg-rose-800" onClick={deleteAll}>Confirm delete all records</Button>
                <Button type="button" variant="outline" className="h-10 border-slate-300 bg-white text-slate-700 hover:bg-slate-50" onClick={() => setConfirmDelete(false)}>Cancel</Button>
              </div>
            )}
          </div>
          {message && (
            <Alert role="status" className="border-slate-200 bg-slate-50 text-slate-700">
              <AlertTitle className="sr-only">History update</AlertTitle>
              <AlertDescription className="text-slate-700">{message}</AlertDescription>
            </Alert>
          )}
        </div>
        <div className="table-scroll">
          <table>
            <thead><tr><th>Time</th><th>Record type</th><th>Scenario / record ID</th><th>Decision</th><th>Verdict</th><th>Seconds</th><th>Explanation</th></tr></thead>
            <tbody>{filtered.map((record, index) => (
              <tr key={`${record.timestamp}-${record.scenario_id}-${index}`}>
                <td>{record.timestamp}</td>
                <td>{record.record_type === 'session' ? 'Earlier study data' : 'QR inspection'}</td>
                <td>{record.scenario_id}</td>
                <td>{record.decision || '—'}</td>
                <td>{record.engine_verdict ? verdictLabel(record.engine_verdict) : '—'}</td>
                <td>{record.time_to_decision_seconds === '' ? '—' : record.time_to_decision_seconds}</td><td>{record.explanation_text || '—'}</td>
              </tr>
            ))}</tbody>
          </table>
          {filtered.length === 0 && <p className="empty-state">No local records match this filter.</p>}
        </div>
      </section>
    </section>
  );
}
