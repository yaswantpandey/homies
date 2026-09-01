"use client";

import React, { useState } from "react";
import WorkIcon from "@mui/icons-material/Work";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import StarIcon from "@mui/icons-material/Star";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import SendIcon from "@mui/icons-material/Send";
import { clsx } from "clsx";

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
  const [selectedJob, setSelectedJob] = useState<typeof OPEN_POSITIONS[0] | null>(null);
  const [applicantName, setApplicantName] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");
  const [applicantResume, setApplicantResume] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-brand-bg">
      {/* Hero Section */}
      <section className="bg-brand-black text-white py-16 px-4 sm:px-6 border-b border-gray-800 text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-indigo-500/20 text-indigo-300 text-xs font-bold rounded-full border border-indigo-500/30">
            <WorkIcon style={{ fontSize: 16 }} /> We Are Hiring
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Build the Tech Platform Powering Millions of Indian Homes
          </h1>
          <p className="text-sm sm:text-base text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Join a fast-growing team of engineers, designers, and operators solving real-world home maintenance challenges with cutting-edge tech.
          </p>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        
        {/* Perks Section */}
        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white border border-brand-border rounded-2xl p-6 shadow-xs space-y-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              🚀
            </div>
            <h3 className="text-base font-extrabold text-text-primary">High Growth & ESOPs</h3>
            <p className="text-xs text-text-muted leading-relaxed">
              Generous stock options for early team members in a rapidly expanding sector.
            </p>
          </div>

          <div className="bg-white border border-brand-border rounded-2xl p-6 shadow-xs space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              🏥
            </div>
            <h3 className="text-base font-extrabold text-text-primary">Full Health Cover</h3>
            <p className="text-xs text-text-muted leading-relaxed">
              Comprehensive health & medical insurance for you and your family dependents.
            </p>
          </div>

          <div className="bg-white border border-brand-border rounded-2xl p-6 shadow-xs space-y-2">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              🏡
            </div>
            <h3 className="text-base font-extrabold text-text-primary">Hybrid & Remote Flex</h3>
            <p className="text-xs text-text-muted leading-relaxed">
              Work from anywhere with flexible hours and top-tier setup allowances.
            </p>
          </div>

          <div className="bg-white border border-brand-border rounded-2xl p-6 shadow-xs space-y-2">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              📚
            </div>
            <h3 className="text-base font-extrabold text-text-primary">Learning Budget</h3>
            <p className="text-xs text-text-muted leading-relaxed">
              Annual stipend for books, online courses, technical certifications, and conferences.
            </p>
          </div>
        </section>

        {/* Open Positions List */}
        <section className="space-y-6">
          <div>
            <h2 className="text-2xl font-black text-text-primary">Open Positions</h2>
            <p className="text-xs sm:text-sm text-text-muted mt-0.5">Explore current opportunities across engineering, operations, and marketing</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {OPEN_POSITIONS.map((job) => (
              <div
                key={job.id}
                className="bg-white border border-brand-border rounded-2xl p-6 shadow-xs hover:border-brand-black hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-black uppercase text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-md border border-indigo-200">
                      {job.department}
                    </span>
                    <span className="text-xs font-bold text-emerald-600">{job.type}</span>
                  </div>

                  <h3 className="text-base font-extrabold text-text-primary mt-2">{job.title}</h3>
                  <p className="text-xs text-text-muted mt-1 leading-relaxed">{job.summary}</p>

                  <div className="mt-4 pt-3 border-t border-brand-border flex items-center justify-between text-xs text-text-muted font-medium">
                    <span className="flex items-center gap-1">
                      <LocationOnIcon style={{ fontSize: 14 }} className="text-amber-500" /> {job.location}
                    </span>
                    <span>Exp: {job.experience}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedJob(job);
                    setSubmitted(false);
                  }}
                  className="mt-5 w-full py-2.5 bg-brand-black text-white hover:bg-slate-800 rounded-xl text-xs font-bold transition-all"
                >
                  Apply Now
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Application Modal */}
        {selectedJob && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white border border-brand-border rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4 animate-scale-up">
              <div className="flex items-center justify-between border-b border-brand-border pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase text-indigo-600">{selectedJob.department}</span>
                  <h4 className="text-base font-bold text-text-primary leading-tight">{selectedJob.title}</h4>
                </div>
                <button onClick={() => setSelectedJob(null)} className="text-xs text-text-muted hover:text-black font-bold">
                  ✕
                </button>
              </div>

              {submitted ? (
                <div className="py-8 text-center space-y-2">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-xl font-bold">
                    ✓
                  </div>
                  <h4 className="text-base font-bold text-emerald-900">Application Submitted!</h4>
                  <p className="text-xs text-text-muted">
                    Thank you for applying for {selectedJob.title}. Our talent acquisition team will review your profile and reach out to {applicantEmail}.
                  </p>
                  <button
                    onClick={() => setSelectedJob(null)}
                    className="mt-4 px-4 py-2 bg-brand-black text-white rounded-xl text-xs font-bold"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApply} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-text-muted uppercase mb-1">Full Name</label>
                    <input
                      type="text"
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="e.g. Rahul Verma"
                      className="w-full px-3 py-2 text-xs border border-brand-border rounded-xl font-medium outline-none focus:border-brand-black"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-text-muted uppercase mb-1">Email Address</label>
                    <input
                      type="email"
                      value={applicantEmail}
                      onChange={(e) => setApplicantEmail(e.target.value)}
                      placeholder="rahul@example.com"
                      className="w-full px-3 py-2 text-xs border border-brand-border rounded-xl font-medium outline-none focus:border-brand-black"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-text-muted uppercase mb-1">LinkedIn / Portfolio URL</label>
                    <input
                      type="url"
                      value={applicantResume}
                      onChange={(e) => setApplicantResume(e.target.value)}
                      placeholder="https://linkedin.com/in/username"
                      className="w-full px-3 py-2 text-xs border border-brand-border rounded-xl font-medium outline-none focus:border-brand-black"
                      required
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-brand-border">
                    <button
                      type="button"
                      onClick={() => setSelectedJob(null)}
                      className="px-4 py-2 bg-gray-100 text-text-secondary text-xs font-bold rounded-xl"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex items-center gap-1 px-4 py-2 bg-brand-black text-white text-xs font-bold rounded-xl hover:bg-slate-800"
                    >
                      <SendIcon style={{ fontSize: 14 }} /> Submit Application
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
