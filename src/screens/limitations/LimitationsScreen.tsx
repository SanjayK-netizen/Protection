export const LIMITATIONS = [
  {
    severity: 'critical',
    title: 'The local reference list is not an authoritative source',
    detail: 'The Inspect screen can compare a scanned UPI payload with references saved in this browser. Anyone using this browser can add or remove references; there is no admin authentication, issuer signature, or merchant connection.',
  },
  {
    severity: 'high',
    title: 'A reference match does not prove authenticity',
    detail: 'An exact payload match means only that the decoded UPI parameters equal a locally saved reference. It does not prove who registered that reference or that the scanned physical QR is the original; an exact copy also matches.',
  },
  {
    severity: 'high',
    title: 'No match does not prove a QR is fake',
    detail: '“Not registered here” means no saved reference has the same decoded UPI payload. A suspicious risk result points to patterns that need review, not confirmed fraud.',
  },
  {
    severity: 'high',
    title: 'No authoritative account verification',
    detail: 'The app does not contact a bank, merchant, payment network, or authoritative registry. A listed UPI handle does not validate the specific account.',
  },
  {
    severity: 'medium',
    title: 'Payee look-alike checks need trusted reference data',
    detail: 'No merchant payees are preconfigured. Look-alike checks only work when a reliable trusted-payee list is supplied.',
  },
  {
    severity: 'medium',
    title: 'Amount thresholds are placeholders',
    detail: 'Thresholds vary by context but have not been established by user research.',
  },
  {
    severity: 'low',
    title: 'QR decoding runs locally',
    detail: 'Camera video frames and uploaded images are decoded in-browser via jsQR. No payment or verification request is sent.',
  },
  {
    severity: 'low',
    title: 'History exists only in this browser',
    detail: 'History can be reviewed, exported, or deleted from the History screen. CSV exports include decisions, study metadata, and any explanation text, but not raw QR payloads or images. Exports are unencrypted; local storage can be cleared or blocked.',
  },
] as const;

export function LimitationsScreen() {
  return (
    <section className="workspace-screen">
      <header className="page-header">
        <div>
          <p className="eyebrow">Read before interpreting results</p>
          <h1>Limitations</h1>
          <p>QRShield offers a local reference comparison and risk-pattern checks; it does not verify a payment destination.</p>
        </div>
      </header>
      <div className="limitations-list">
        {LIMITATIONS.map((item, index) => (
          <article className={`limitation-card severity-${item.severity}`} key={item.title}>
            <span className="limitation-number">{String(index + 1).padStart(2, '0')}</span>
            <div>
              <span className="severity-label">{item.severity.toUpperCase()}</span>
              <h2>{item.title}</h2>
              <p>{item.detail}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
