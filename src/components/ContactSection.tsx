import { FormEvent, useState } from 'react';
import { Check, Copy, FileText, Mail } from 'lucide-react';
import { safariMedia } from '../assets/safariMedia';
import { portfolioProfile } from '../data/portfolio';
import { ContactFormValues, ContactValidationErrors } from '../types/portfolio';
import { buildMailtoHref, validateContactForm } from '../utils/portfolioLogic';

interface ContactSectionProps {
  onOpenCv: () => void;
}

const initialFormValues: ContactFormValues = {
  name: '',
  email: '',
  organization: '',
  opportunityType: 'Internship / Attachment',
  message: '',
};

export function ContactSection({ onOpenCv }: ContactSectionProps) {
  const [values, setValues] = useState<ContactFormValues>(initialFormValues);
  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [submittedValues, setSubmittedValues] =
    useState<ContactFormValues | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(portfolioProfile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateContactForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      setSubmittedValues(values);
    }
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-[#0D0B09] py-14 text-[#F5F0E6] md:py-20 lg:py-28"
    >
      {/* Kenyan Highland Twilight Horizon Backdrop */}
      <img
        src={safariMedia.safariDuskCamp}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom opacity-45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0D0B09]/92 via-[#0D0B09]/76 to-[#0D0B09]/95"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8 lg:gap-12">
          {/* Left Column: Direct Dispatch Channels */}
          <div className="md:col-span-5">
            <p className="font-mono text-xs text-[#E08A3C]">
              Contact · Direct Channels
            </p>
            <h2 className="mt-3 font-editorial text-3xl font-medium tracking-tight text-[#F5F0E6] sm:text-4xl lg:text-5xl [text-wrap:balance]">
              Start a Conversation
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#D2C9BC]">
              {portfolioProfile.availabilityNote}
            </p>

            <div className="mt-8 space-y-5 border-t border-white/15 pt-6">
              <div>
                <p className="font-mono text-xs text-[#A99F92]">Direct Email</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${portfolioProfile.email}`}
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#F5F0E6] hover:text-[#E08A3C]"
                  >
                    <Mail className="h-4 w-4 text-[#E08A3C]" />
                    <span>{portfolioProfile.email}</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-sm border border-white/18 bg-[#120F0C]/90 px-2.5 py-1 text-xs text-[#E0D8CC] hover:border-[#E08A3C]"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#E08A3C]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <p className="font-mono text-xs text-[#A99F92]">
                  Curriculum Vitae
                </p>
                <button
                  type="button"
                  onClick={onOpenCv}
                  className="mt-1.5 inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#F5F0E6] hover:text-[#E08A3C]"
                >
                  <FileText className="h-4 w-4 text-[#E08A3C]" />
                  <span>Inspect &amp; Download CV</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-white/15 pt-4 sm:grid-cols-2">
                <div>
                  <p className="font-mono text-xs text-[#A99F92]">LinkedIn</p>
                  {portfolioProfile.linkedinUrl ? (
                    <a
                      href={portfolioProfile.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-block text-sm text-[#F5F0E6] underline hover:text-[#E08A3C]"
                    >
                      View LinkedIn Profile
                    </a>
                  ) : (
                    <p className="mt-1 text-xs text-[#BFB6A9]">
                      URL pending configuration in profile data
                    </p>
                  )}
                </div>

                <div>
                  <p className="font-mono text-xs text-[#A99F92]">GitHub</p>
                  {portfolioProfile.githubUrl ? (
                    <a
                      href={portfolioProfile.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-block text-sm text-[#F5F0E6] underline hover:text-[#E08A3C]"
                    >
                      View GitHub Repositories
                    </a>
                  ) : (
                    <p className="mt-1 text-xs text-[#BFB6A9]">
                      URL pending configuration in profile data
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Validated Inquiry Composer */}
          <div className="md:col-span-7">
            <div className="rounded-sm border border-white/15 bg-[#120F0C]/92 p-5 sm:p-8">
              {submittedValues ? (
                <div data-testid="contact-confirmation" className="space-y-5">
                  <div className="flex items-center gap-2 text-[#E08A3C]">
                    <Check className="h-5 w-5" />
                    <h3 className="font-editorial text-2xl font-medium text-[#F5F0E6]">
                      Inquiry Prepared for Dispatch
                    </h3>
                  </div>

                  <p className="text-sm leading-relaxed text-[#C8CDD6]">
                    Your structured message has been validated. Launch your default email client below to send it directly to{' '}
                    <span className="font-medium text-[#F4F1EA]">
                      {portfolioProfile.email}
                    </span>
                    .
                  </p>

                  <div className="rounded-sm border border-white/10 bg-[#090B0E] p-4 text-xs leading-relaxed text-[#A6AEBA]">
                    <p>
                      <strong className="text-[#F4F1EA]">From:</strong>{' '}
                      {submittedValues.name} ({submittedValues.email})
                    </p>
                    {submittedValues.organization && (
                      <p className="mt-1">
                        <strong className="text-[#F4F1EA]">
                          Organization:
                        </strong>{' '}
                        {submittedValues.organization}
                      </p>
                    )}
                    <p className="mt-1">
                      <strong className="text-[#F4F1EA]">Focus:</strong>{' '}
                      {submittedValues.opportunityType}
                    </p>
                    <p className="mt-2 border-t border-white/8 pt-2 text-[#D6D9DF]">
                      {submittedValues.message}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={buildMailtoHref(
                        portfolioProfile.email,
                        submittedValues
                      )}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-[#F4F1EA] px-5 py-2.5 text-sm font-semibold text-[#090B0E] hover:bg-[#F05A36]"
                    >
                      <Mail className="h-4 w-4" />
                      <span>Open in Email Client</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedValues(null);
                        setValues(initialFormValues);
                      }}
                      className="inline-flex min-h-[44px] items-center rounded-sm border border-white/15 px-4 py-2.5 text-sm font-medium text-[#F4F1EA] hover:border-white/30"
                    >
                      Compose Another Note
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium text-[#D6D9DF]"
                      >
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={values.name}
                        onChange={(e) =>
                          setValues({ ...values, name: e.target.value })
                        }
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={
                          errors.name ? 'contact-name-error' : undefined
                        }
                        placeholder="e.g. Sarah Kimani"
                        className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#090B0E] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#6E7684] focus:border-[#F05A36] focus:outline-none"
                      />
                      {errors.name && (
                        <p
                          id="contact-name-error"
                          className="mt-1.5 text-xs text-rose-400"
                        >
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-[#D6D9DF]"
                      >
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={values.email}
                        onChange={(e) =>
                          setValues({ ...values, email: e.target.value })
                        }
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={
                          errors.email ? 'contact-email-error' : undefined
                        }
                        placeholder="you@company.com"
                        className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#090B0E] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#6E7684] focus:border-[#F05A36] focus:outline-none"
                      />
                      {errors.email && (
                        <p
                          id="contact-email-error"
                          className="mt-1.5 text-xs text-rose-400"
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-org"
                        className="block text-xs font-medium text-[#D6D9DF]"
                      >
                        Organization (Optional)
                      </label>
                      <input
                        id="contact-org"
                        type="text"
                        value={values.organization}
                        onChange={(e) =>
                          setValues({ ...values, organization: e.target.value })
                        }
                        placeholder="Company or team name"
                        className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#090B0E] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#6E7684] focus:border-[#F05A36] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-type"
                        className="block text-xs font-medium text-[#D6D9DF]"
                      >
                        Opportunity Type
                      </label>
                      <select
                        id="contact-type"
                        value={values.opportunityType}
                        onChange={(e) =>
                          setValues({
                            ...values,
                            opportunityType: e.target
                              .value as ContactFormValues['opportunityType'],
                          })
                        }
                        className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#090B0E] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:border-[#F05A36] focus:outline-none"
                      >
                        <option value="Internship / Attachment">
                          Internship / Attachment
                        </option>
                        <option value="Junior Data / Software Role">
                          Junior Data / Software Role
                        </option>
                        <option value="Project Collaboration">
                          Project Collaboration
                        </option>
                        <option value="General Inquiry">General Inquiry</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-[#D6D9DF]"
                    >
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={values.message}
                      onChange={(e) =>
                        setValues({ ...values, message: e.target.value })
                      }
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={
                        errors.message ? 'contact-message-error' : undefined
                      }
                      placeholder="Share details on the role, attachment timeline, or project scope..."
                      className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#090B0E] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#6E7684] focus:border-[#F05A36] focus:outline-none"
                    />
                    {errors.message && (
                      <p
                        id="contact-message-error"
                        className="mt-1.5 text-xs text-rose-400"
                      >
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <p className="text-xs text-[#9EA6B2]">
                      Direct client-side inquiry composer — no account required.
                    </p>
                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] items-center justify-center rounded-sm bg-[#F4F1EA] px-6 py-2.5 text-sm font-semibold text-[#090B0E] transition-colors hover:bg-[#F05A36] focus-visible:outline-2 focus-visible:outline-[#F05A36]"
                    >
                      Prepare Inquiry
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
