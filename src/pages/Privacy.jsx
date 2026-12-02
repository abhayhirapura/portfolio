import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export default function Privacy() {
  useDocumentMeta(
    'Privacy Notice — Abhay Pratap Singh Rajawat',
    'How this portfolio handles analytics, contact messages, cookies and third-party services.',
  );

  return (
    <div className="px-5 pb-20 pt-28 sm:px-8 lg:pt-32">
      <div className="mx-auto w-full max-w-3xl">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to studio
        </Link>
        <span className="eyebrow mt-6 block">Privacy notice</span>
        <h1 className="display mt-3 text-4xl text-ink sm:text-5xl">A privacy-conscious portfolio.</h1>
        <p className="prose-muted mt-4">
          This site is a personal portfolio. It collects the minimum needed to understand whether it is
          useful and to reply to people who contact Abhay. It does not sell data, fingerprint visitors or
          build advertising profiles.
        </p>

        <div className="mt-8 space-y-6">
          {[
            {
              title: 'Analytics events',
              body:
                'Anonymous events such as page views, project views, project link clicks, resume views and downloads, recruiter mode usage and contact submissions may be stored. Device category (desktop, tablet, mobile) may be recorded. No names, IP-based profiles or advertising identifiers are stored in analytics records.',
            },
            {
              title: 'Cookies and local storage',
              body:
                'The site uses local storage for preferences only: theme, intro visibility, lamp state and ambient-sound preference. Admin authentication uses a secure, HttpOnly cookie when the backend is configured. Preference storage can be cleared from your browser at any time.',
            },
            {
              title: 'Contact messages',
              body:
                'If you submit the contact form, the name, email, subject, message and any optional company or reason you provide are stored in the portfolio database so Abhay can reply. Messages are not exposed through public APIs. Email notification delivery may use a configured transactional email provider.',
            },
            {
              title: 'AI assistant',
              body:
                'Questions sent to the AI assistant are processed to generate an answer grounded in public portfolio content. Do not send confidential information. If the assistant is not configured, a static FAQ is shown and labelled as such.',
            },
            {
              title: 'Third-party requests',
              body:
                'The GitHub section may request public data from api.github.com. External profile links open third-party sites with their own privacy policies. No third-party analytics or advertising scripts are embedded by default.',
            },
            {
              title: 'Retention and control',
              body:
                'Analytics records are intended to be retained for a limited operational period. Contact messages are retained only as long as needed for correspondence and record-keeping. You can request deletion of a message you sent by emailing chhotuhirapura@gmail.com.',
            },
          ].map((section) => (
            <section key={section.title} className="rounded-2xl border border-line/10 bg-panel/50 p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                <ShieldCheck className="h-4 w-4 text-accent" /> {section.title}
              </h2>
              <p className="mt-2 text-[13px] leading-7 text-muted">{section.body}</p>
            </section>
          ))}
        </div>

        <p className="mt-8 rounded-xl border border-line/10 bg-panel2/50 p-4 text-[11px] leading-6 text-faint">
          This notice describes the implemented portfolio behaviour and is not legal advice. Contact
          chhotuhirapura@gmail.com for privacy questions or deletion requests. Last updated: 2026.
        </p>
      </div>
    </div>
  );
}
