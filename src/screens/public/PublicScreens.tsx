import { ArrowRight, BookOpenCheck, CircleHelp, FileSearch, LockKeyhole, ScanLine } from 'lucide-react';

const checks = [
  ['Name vs ID mismatch', 'Looks for a mismatch between the payee name and the username in the payment ID.'],
  ['Unknown handle', 'Flags payment handles that are not on the app’s built-in reference list.'],
  ['Look-alike ID', 'Looks for IDs that resemble a configured payee ID.'],
  ['Refund/cashback wording', 'Flags notes that suggest money is coming to you when the QR requests a payment.'],
  ['Unusual amount', 'Compares the amount with a placeholder limit.'],
  ['Web link or invalid QR', 'Flags web links and QR contents that are not a supported payment code.'],
  ['Urgency wording', 'Looks for wording that pressures you to act quickly.'],
];

const howSteps = [
  ['Scan or paste', 'Scan a QR code with your camera, upload an image, or paste its contents.'],
  ['Seven checks run on your device', 'QRShield reads the QR contents locally in your browser.'],
  ['You see the result and reasons', 'Review the payee details, any warning signs, and why they were flagged.'],
];

const pageClass = 'mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14';
const sectionTitleClass = 'text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl';

export function HomeScreen() {
  return (
    <div>
      <section className={`${pageClass} grid gap-10 py-16 sm:py-24 lg:grid-cols-[1.2fr_0.8fr] lg:items-center`}>
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-sm font-medium text-teal-800">
            <LockKeyhole className="size-4" aria-hidden="true" />
            Private, on-device checks
          </p>
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
            Check a payment QR before you pay
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
            QRShield reads what is inside a QR code and flags common warning signs. It cannot tell whether a code is genuine.
          </p>
          <a
            href="#/check"
            className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-base font-semibold text-white no-underline shadow-sm transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
          >
            Check a QR
            <ArrowRight className="size-5" aria-hidden="true" />
          </a>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
          <div className="grid size-14 place-items-center rounded-2xl bg-teal-700 text-white">
            <ScanLine className="size-7" aria-hidden="true" />
          </div>
          <h2 className="mt-5 text-xl font-semibold text-slate-950">A closer look, not a guarantee</h2>
          <p className="mt-2 text-base leading-relaxed text-slate-600">
            A QR code contains readable information. Checking that information can help you notice warning signs, but it does not confirm who created the code.
          </p>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className={pageClass}>
          <div className="max-w-2xl">
            <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-teal-800">Three simple steps</p>
            <h2 className={sectionTitleClass}>How it works</h2>
          </div>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {howSteps.map(([title, description], index) => (
              <li key={title} className="rounded-2xl border border-slate-200 bg-white p-5">
                <span className="grid size-9 place-items-center rounded-full bg-teal-100 text-sm font-semibold text-teal-900">{index + 1}</span>
                <h3 className="mt-4 text-lg font-semibold text-slate-950">{title}</h3>
                <p className="mt-2 text-base leading-relaxed text-slate-600">{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={pageClass}>
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-teal-800">Seven warning signs</p>
        <h2 className={sectionTitleClass}>What it checks</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {checks.map(([title, description]) => (
            <li key={title} className="rounded-2xl border border-slate-200 bg-white p-5">
              <FileSearch className="size-5 text-teal-700" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-slate-950">{title}</h3>
              <p className="mt-2 text-base leading-relaxed text-slate-600">{description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-slate-950 text-white">
        <div className={pageClass}>
          <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-teal-200">Know the limits</p>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">What it cannot do</h2>
            </div>
            <ul className="grid gap-4 text-base leading-relaxed text-slate-200">
              <li>Exact copies of a real QR look the same.</li>
              <li>No bank or merchant verification.</li>
              <li>Amount limits are placeholders.</li>
              <li>Not tested with real users yet.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

export function HowItWorksScreen() {
  return (
    <section className={`${pageClass} min-h-[65vh]`}>
      <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-teal-800">A plain-language guide</p>
      <h1 className={sectionTitleClass}>How it works</h1>
      <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600">
        QRShield reads the contents of a QR code in your browser, then checks for these seven patterns. Each check can miss things and can also flag something that is harmless.
      </p>
      <ol className="mt-8 grid gap-4 sm:grid-cols-2">
        {checks.map(([title, description], index) => (
          <li key={title} className="rounded-2xl border border-slate-200 bg-white p-5">
            <span className="text-sm font-semibold text-teal-800">Check {index + 1}</span>
            <h2 className="mt-2 text-lg font-semibold text-slate-950">{title}</h2>
            <p className="mt-2 text-base leading-relaxed text-slate-600">{description}</p>
          </li>
        ))}
      </ol>
      <section className="mt-12 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8" aria-labelledby="verdict-logic-heading">
        <div className="flex items-start gap-3">
          <BookOpenCheck className="mt-1 size-6 shrink-0 text-teal-800" aria-hidden="true" />
          <div>
            <h2 id="verdict-logic-heading" className="text-xl font-semibold text-slate-950">How the result is chosen</h2>
            <ul className="mt-4 space-y-3 text-base leading-relaxed text-slate-700">
              <li><strong>No risk indicators found:</strong> none of the seven checks matched. This does not mean the QR code is safe or genuine.</li>
              <li><strong>Check first:</strong> one warning sign was found, except for refund/cashback wording or a web/invalid QR, which are treated as higher risk.</li>
              <li><strong>Risky:</strong> two or more warning signs were found, or a high-risk pattern such as refund/cashback wording or a web/invalid QR.</li>
            </ul>
          </div>
        </div>
      </section>
      <p className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-base leading-relaxed text-amber-950">
        <CircleHelp className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        QRShield cannot tell whether a code is genuine. Confirm the recipient and amount directly with the merchant before paying.
      </p>
    </section>
  );
}

export function AboutScreen() {
  return (
    <section className={`${pageClass} min-h-[65vh]`}>
      <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-teal-800">About QRShield</p>
      <h1 className={sectionTitleClass}>A student innovation research prototype</h1>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-950">Purpose</h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            QRShield explores how QR payment contents and common warning signs can be presented in a clear, explainable way. It is a student innovation research prototype, not a bank or merchant service.
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-950">Privacy and limitations</h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Checks run in your browser and QR contents are not sent to a server. QRShield has no bank or merchant connection, amount limits are placeholders, and it has not been tested with real users.
          </p>
        </article>
      </div>
      <a
        href="https://github.com/SanjayK-netizen/Protection"
        target="_blank"
        rel="noreferrer"
        className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-base font-medium text-slate-800 no-underline hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
      >
        View the project on GitHub
        <ArrowRight className="size-4" aria-hidden="true" />
      </a>
    </section>
  );
}
