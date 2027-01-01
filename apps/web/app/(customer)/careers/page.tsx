"use client";

import React, { useState } from "react";
import { submitInquiryRequest } from "@/lib/contact-client";
import WorkIcon from "@mui/icons-material/Work";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import SendIcon from "@mui/icons-material/Send";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";

const OPEN_POSITIONS = [
  {
    id: "job-1",
    title: "Senior Full Stack Engineer (Next.js / Node / TS)",
    department: "Engineering",
    location: "Remote / Hybrid (Prayagraj / NCR)",
    type: "Full-Time",
    experience: "3+ Years",
    summary: "Architect customer-facing web portals, real-time dispatch systems, and Gemini AI integration pipelines.",
  },
  {
    id: "job-2",
    title: "Mobile App Developer (React Native / Expo)",
    department: "Engineering",
    location: "Remote / Hybrid",
    type: "Full-Time",
    experience: "2+ Years",
    summary: "Build high-performance React Native & Expo customer mobile applications with offline-first state and real-time GPS tracking.",
  },
  {
    id: "job-3",
    title: "Operations & Partner Success Manager",
    department: "Operations",
    location: "Prayagraj, UP",
    type: "Full-Time",
    experience: "2+ Years",
    summary: "Lead local technician onboarding, KYC verification processes, and service quality control across active pincodes.",
  },
  {
    id: "job-4",
    title: "Growth & Performance Marketing Lead",
    department: "Marketing",
    location: "Remote / Hybrid",
    type: "Full-Time",
    experience: "3+ Years",
    summary: "Drive user acquisition, retention loops, and hyper-local marketing campaigns across tier 2/3 markets.",
  },
];

export default function CareersPage() {
  const [selectedJob, setSelectedJob] = useState<(typeof OPEN_POSITIONS)[0] | null>(null);
  const [applicantName, setApplicantName] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");
  const [applicantResume, setApplicantResume] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    setSubmitting(true);
    setSubmitError("");

    const result = await submitInquiryRequest({
      name: applicantName.trim(),
      email: applicantEmail.trim(),
      subject: `Career Application: ${selectedJob.title}`,
      message: `Role: ${selectedJob.title} (${selectedJob.department}, ${selectedJob.location}). Portfolio/LinkedIn: ${applicantResume.trim()}`,
      referenceUrl: applicantResume.trim(),
      source: "careers",
    });

    setSubmitting(false);
    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    setSubmittedId(result.id);
  };

  return (
    <div className="min-h-screen bg-canvas text-ink pb-20 md:pb-8">
      {/* Hero Section */}
      <section className="bg-[#101A20] text-white py-16 px-4 sm:px-6 border-b border-[#31434C] text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-[#0F766E]/25 text-[#2DD4BF] text-xs font-bold rounded-full border border-[#2DD4BF]/30">
            <WorkIcon style={{ fontSize: 16 }} /> We Are Hiring
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Build the Tech Platform Powering Prayagraj Homes
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Join a fast-growing team of engineers, designers, and operators solving real-world home maintenance challenges.
          </p>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        {/* Perks Section */}
        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-surface border border-line rounded-2xl p-6 shadow-card space-y-2">
            <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center font-bold">
              01
            </div>
            <h2 className="text-base font-extrabold text-ink">High Growth &amp; Ownership</h2>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Work directly on core booking, dispatch, and AI health diagnostics impacting local households.
            </p>
          </div>

          <div className="bg-surface border border-line rounded-2xl p-6 shadow-card space-y-2">
            <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center font-bold">
              02
            </div>
            <h2 className="text-base font-extrabold text-ink">Full Health Cover</h2>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Comprehensive health &amp; medical insurance for you and your family dependents.
            </p>
          </div>

          <div className="bg-surface border border-line rounded-2xl p-6 shadow-card space-y-2">
            <div className="w-10 h-10 rounded-xl bg-accent-amber-light text-status-warning flex items-center justify-center font-bold">
              03
            </div>
            <h2 className="text-base font-extrabold text-ink">Hybrid &amp; Remote Flex</h2>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Work with flexible hours across Prayagraj operations or remote engineering setups.
            </p>
          </div>

          <div className="bg-surface border border-line rounded-2xl p-6 shadow-card space-y-2">
            <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center font-bold">
              04
            </div>
            <h2 className="text-base font-extrabold text-ink">Learning Budget</h2>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Annual stipend for books, online courses, technical certifications, and conferences.
            </p>
          </div>
        </section>

        {/* Open Positions List */}
        <section className="space-y-6">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-ink">Open Positions</h2>
            <p className="text-xs sm:text-sm text-ink-secondary mt-0.5">
              Explore current opportunities across engineering, operations, and marketing
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {OPEN_POSITIONS.map((job) => (
              <div
                key={job.id}
                className="bg-surface border border-line rounded-2xl p-6 shadow-card hover:border-primary/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold uppercase text-primary bg-primary-tint px-2.5 py-0.5 rounded-md border border-primary/25">
                      {job.department}
                    </span>
                    <span className="text-xs font-bold text-status-success">{job.type}</span>
                  </div>

                  <h3 className="text-base font-extrabold text-ink mt-2">{job.title}</h3>
                  <p className="text-xs text-ink-secondary mt-1 leading-relaxed">{job.summary}</p>

                  <div className="mt-4 pt-3 border-t border-line flex items-center justify-between text-xs text-ink-secondary font-medium">
                    <span className="flex items-center gap-1">
                      <LocationOnIcon style={{ fontSize: 14 }} className="text-accent-amber" /> {job.location}
                    </span>
                    <span>Exp: {job.experience}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedJob(job);
                    setSubmitError("");
                    setSubmittedId(null);
                  }}
                  className="mt-5 w-full py-2.5 bg-primary-cta text-white hover:bg-primary-deep rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Apply Now
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Application Modal */}
        {selectedJob && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="career-modal-title"
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div className="bg-surface border border-line rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4 animate-scale-up text-ink">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase text-primary">{selectedJob.department}</span>
                  <h4 id="career-modal-title" className="text-base font-bold text-ink leading-tight">
                    {selectedJob.title}
                  </h4>
                </div>
                <button
                  type="button"
                  aria-label="Close application modal"
                  onClick={() => setSelectedJob(null)}
                  className="text-xs text-ink-secondary hover:text-ink font-bold cursor-pointer p-1"
                >
                  ✕
                </button>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-accent-red-light border border-accent-red/25 text-xs text-accent-red font-medium flex items-start gap-2"
                >
                  <ErrorOutlineIcon style={{ fontSize: 16 }} className="shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              {submittedId ? (
                <div className="py-8 text-center space-y-2">
                  <div className="w-12 h-12 bg-primary-tint text-primary rounded-full flex items-center justify-center mx-auto text-xl font-bold">
                    ✓
                  </div>
                  <h4 className="text-base font-bold text-ink">Application Saved (#{submittedId})</h4>
                  <p className="text-xs text-ink-secondary">
                    Thank you for applying for {selectedJob.title}. Our team will review your profile and reach out to {applicantEmail}.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedJob(null)}
                    className="mt-4 px-4 py-2 bg-primary-cta text-white rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApply} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-ink-secondary uppercase mb-1">Full Name</label>
                    <input
                      type="text"
                      maxLength={80}
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="e.g. Rahul Verma"
                      className="w-full px-3 py-2 text-xs bg-canvas text-ink border border-line rounded-xl font-medium outline-none focus:border-primary"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-ink-secondary uppercase mb-1">Email Address</label>
                    <input
                      type="email"
                      maxLength={160}
                      value={applicantEmail}
                      onChange={(e) => setApplicantEmail(e.target.value)}
                      placeholder="rahul@gmail.com"
                      className="w-full px-3 py-2 text-xs bg-canvas text-ink border border-line rounded-xl font-medium outline-none focus:border-primary"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-ink-secondary uppercase mb-1">LinkedIn / Portfolio URL (HTTPS)</label>
                    <input
                      type="url"
                      maxLength={300}
                      value={applicantResume}
                      onChange={(e) => setApplicantResume(e.target.value)}
                      placeholder="https://linkedin.com/in/username"
                      className="w-full px-3 py-2 text-xs bg-canvas text-ink border border-line rounded-xl font-medium outline-none focus:border-primary"
                      required
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
                    <button
                      type="button"
                      onClick={() => setSelectedJob(null)}
                      className="px-4 py-2 bg-elevated text-ink-secondary text-xs font-bold rounded-xl cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex items-center gap-1 px-4 py-2 bg-primary-cta text-white text-xs font-bold rounded-xl hover:bg-primary-deep disabled:opacity-60 cursor-pointer"
                    >
                      <SendIcon style={{ fontSize: 14 }} />
                      {submitting ? "Submitting..." : "Submit Application"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
