import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { submitContactMessage } from '../lib/portfolioService';
import { EMAIL_REGEX, FIELD_LIMITS, type ConnectContent } from '../types/portfolio';

interface ConnectSectionProps {
  connect: ConnectContent;
}

export function ConnectSection({ connect }: ConnectSectionProps) {
  const [copied, setCopied] = useState(false);

  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(connect.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFieldError(null);
    setSubmittedSuccess(false);

    if (senderName.trim().length < FIELD_LIMITS.contactNameMin) {
      setFieldError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!EMAIL_REGEX.test(senderEmail.trim())) {
      setFieldError('Please enter a valid email address so Swastik can reply.');
      return;
    }
    if (subject.trim().length < FIELD_LIMITS.contactSubjectMin) {
      setFieldError('Please add a brief subject line.');
      return;
    }
    if (message.trim().length < FIELD_LIMITS.contactMessageMin) {
      setFieldError('Please write a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({
        senderName,
        senderEmail,
        subject,
        message,
      });
      setSubmittedSuccess(true);
      setSenderName('');
      setSenderEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setFieldError(
        err instanceof Error
          ? err.message
          : 'Unable to send your message right now. You can also reach out directly via email or WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const socialChannels = [
    {
      label: 'LinkedIn',
      handle: 'swastik-subas-pradhan',
      href: connect.linkedinUrl,
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      ),
    },
    {
      label: 'Instagram',
      handle: '@s__was_tik',
      href: connect.instagramUrl,
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
        </svg>
      ),
    },
    {
      label: 'X (Twitter)',
      handle: '@SWASTIKsubash',
      href: connect.twitterUrl,
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      label: 'Threads',
      handle: '@s__was_tik',
      href: connect.threadsUrl,
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z" />
        </svg>
      ),
    },
    {
      label: 'Personal Profile',
      handle: 'abcxon.com/profile/subasswastikpradhan',
      href: connect.personalProfileUrl,
      icon: <ArrowUpRight className="h-4 w-4" aria-hidden="true" />,
    },
  ].filter((item) => Boolean(item.href));

  return (
    <section id="connect" className="relative py-24 sm:py-28 bg-[#070d1e]/60 border-t border-white/[0.06]">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wider text-sky-400">My Digital Connect</p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
            Let&apos;s Start a Meaningful Conversation
          </h2>
          <p className="mt-4 text-base text-slate-300 leading-relaxed">
            Whether it&apos;s aviation, aerospace projects, collaborations, entrepreneurship, or sharing ideas — feel free to reach out directly or send a message below.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: Direct Contact & Social Channels */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="skyverse-glass rounded-2xl p-7 sm:p-8 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold text-white">
                  {connect.fullName}
                </h3>
                {connect.location && (
                  <p className="mt-1 text-sm text-slate-400">{connect.location}</p>
                )}

                {/* Direct Coordinates */}
                <div className="mt-7 space-y-5">
                  <div>
                    <p className="text-xs text-slate-400">Email</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <a
                        href={`mailto:${connect.email}`}
                        className="text-sm font-medium text-sky-300 hover:text-sky-200 break-all transition-colors"
                      >
                        {connect.email}
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        aria-label="Copy email address"
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] hover:bg-white/[0.09] px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                            <span className="text-emerald-300">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Phone</p>
                    <a
                      href={`tel:${connect.phone.replace(/\s+/g, '')}`}
                      className="mt-1.5 inline-flex items-center gap-2 font-mono text-sm tabular-nums text-slate-100 hover:text-sky-300 transition-colors"
                    >
                      <Phone className="h-4 w-4 text-sky-400" aria-hidden="true" />
                      <span>{connect.phone}</span>
                    </a>
                  </div>
                </div>

                {/* Primary Direct Buttons: Email & WhatsApp */}
                <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a
                    href={`mailto:${connect.email}`}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>Email Me</span>
                  </a>

                  {connect.whatsappUrl && (
                    <a
                      href={connect.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-sky-400/30 bg-sky-500/10 hover:bg-sky-500/20 px-4 py-2.5 text-sm font-semibold text-sky-200 transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Social Links Directory */}
              <div className="mt-8 pt-7 border-t border-white/[0.08]">
                <p className="text-xs font-medium text-slate-400 mb-4">Social & Digital Profiles</p>
                <div className="space-y-2">
                  {socialChannels.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-[44px] items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-white/[0.06] hover:text-white transition-colors"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="text-sky-400 shrink-0">{item.icon}</span>
                        <span className="font-medium shrink-0">{item.label}</span>
                        <span className="text-xs text-slate-400 truncate hidden sm:inline">
                          {item.handle}
                        </span>
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Functional Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="skyverse-glass rounded-2xl p-7 sm:p-9 h-full flex flex-col justify-between"
            >
              <div>
                <h3 className="font-display text-xl font-semibold text-white">
                  Send a Direct Message
                </h3>
                <p className="mt-1.5 text-sm text-slate-400">
                  Messages are securely delivered to Swastik&apos;s private inbox.
                </p>

                <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-slate-300 mb-2"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.contactNameMax}
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Full name"
                      className="w-full min-h-[44px] rounded-lg border border-white/12 bg-[#050914]/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-slate-300 mb-2"
                    >
                      Your Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={FIELD_LIMITS.email}
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full min-h-[44px] rounded-lg border border-white/12 bg-[#050914]/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-medium text-slate-300 mb-2"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.contactSubjectMax}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Collaboration, aviation discussion, opportunity..."
                    className="w-full min-h-[44px] rounded-lg border border-white/12 bg-[#050914]/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <div className="mt-5">
                  <div className="flex items-center justify-between mb-2">
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Message
                    </label>
                    <span className="font-mono text-[11px] tabular-nums text-slate-500">
                      {message.length}/{FIELD_LIMITS.contactMessageMax}
                    </span>
                  </div>
                  <textarea
                    id="contact-message"
                    required
                    rows={5}
                    maxLength={FIELD_LIMITS.contactMessageMax}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share what you would like to connect about..."
                    className="w-full rounded-lg border border-white/12 bg-[#050914]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none resize-y"
                  />
                </div>

                {/* Accessible Non-Hue-Only Validation & Success Feedback */}
                {fieldError && (
                  <div
                    role="alert"
                    className="mt-5 flex items-start gap-2.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
                  >
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-rose-400" aria-hidden="true" />
                    <span>{fieldError}</span>
                  </div>
                )}

                {submittedSuccess && (
                  <div
                    role="status"
                    className="mt-5 flex items-start gap-2.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
                  >
                    <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-emerald-400" aria-hidden="true" />
                    <span>
                      Message received. Thank you for reaching out — Swastik will review it shortly.
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-7 pt-5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-slate-400">
                  Direct replies go to the email address you provide.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 px-6 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
