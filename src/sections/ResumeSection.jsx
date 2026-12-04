import { useState } from 'react';
import { Download, ExternalLink, FileText, AlertCircle } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { api } from '../lib/api';
import { Reveal, SectionHeading } from '../components/ui/primitives';

export default function ResumeSection() {
  const { personal } = useSiteContent();
  const [preview, setPreview] = useState(false);

  const track = (type) => {
    api.track({ type, label: 'resume' });
  };

  return (
    <section id="resume" className="relative px-5 py-20 sm:px-8 lg:py-28">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="10 — Resume"
              title={<>The updated resume.</>}
              lead="The current PDF is used directly — no regenerated or outdated resume. View it, download it, or preview it inline."
            />
            <div className="mt-6 flex flex-wrap gap-2">
              <a
                href={personal.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('resume_view')}
                className="btn-primary text-xs"
              >
                <ExternalLink className="h-3.5 w-3.5" /> View resume
              </a>
              <a
                href={personal.resumeUrl}
                download
                onClick={() => track('resume_download')}
                className="btn-accent text-xs"
              >
                <Download className="h-3.5 w-3.5" /> Download PDF
              </a>
              <button type="button" onClick={() => setPreview((v) => !v)} className="btn-quiet text-xs">
                <FileText className="h-3.5 w-3.5" /> {preview ? 'Hide preview' : 'Preview inline'}
              </button>
            </div>
            <div className="mt-5 rounded-xl border border-line/10 bg-panel2/50 p-4">
              <p className="text-[10px] uppercase tracking-[0.2em] text-faint">File</p>
              <p className="mt-1 font-mono text-xs text-ink">Abhay_Updated_Resume.pdf</p>
              <p className="mt-2 text-[11px] leading-5 text-faint">
                The resume includes selected work; this portfolio documents the current project set from
                the public project database, including RosterNex and VivaMate AI.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Reveal>
              <div className="overflow-hidden rounded-2xl border border-line/15 bg-elev">
                <div className="flex items-center justify-between border-b border-line/10 px-4 py-3">
                  <span className="flex items-center gap-2 text-xs font-medium text-ink">
                    <FileText className="h-4 w-4 text-accent" /> Resume preview
                  </span>
                  <a href={personal.resumeUrl} target="_blank" rel="noopener noreferrer" className="text-[11px] text-muted hover:text-ink">
                    Open in new tab
                  </a>
                </div>
                {preview ? (
                  <object
                    data={personal.resumeUrl}
                    type="application/pdf"
                    className="h-[520px] w-full bg-panel2"
                    aria-label="Abhay Pratap Singh Rajawat resume PDF preview"
                  >
                    <div className="flex h-[520px] flex-col items-center justify-center gap-3 p-6 text-center">
                      <AlertCircle className="h-6 w-6 text-accent" />
                      <p className="text-sm text-muted">Your browser cannot display the PDF inline.</p>
                      <a href={personal.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn-quiet text-xs">
                        Open resume PDF
                      </a>
                    </div>
                  </object>
                ) : (
                  <div className="relative flex h-[320px] flex-col items-center justify-center overflow-hidden p-8 text-center">
                    <div className="pointer-events-none absolute inset-0 grid-paper opacity-50" />
                    <div className="pointer-events-none absolute inset-x-10 top-8 h-40 rounded-lg border border-line/10 bg-panel2/70 shadow-soft" />
                    <div className="pointer-events-none absolute inset-x-16 top-12 h-40 rounded-lg border border-line/10 bg-panel/80 shadow-soft" />
                    <div className="relative">
                      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
                        <FileText className="h-5 w-5" />
                      </span>
                      <p className="mt-4 text-sm font-medium text-ink">PDF preview is available inline</p>
                      <p className="mt-1 text-[11px] text-faint">Tap “Preview inline” or open the PDF directly.</p>
                      <button type="button" onClick={() => setPreview(true)} className="btn-accent mt-4 text-xs">
                        Preview inline
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </Reveal>
            <p className="mt-3 text-[10px] text-faint">
              Resume views and downloads are counted as anonymous analytics events. No personal identity is stored.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
