"use client";

import React, { useState } from "react";
import { submitInquiryRequest } from "@/lib/contact-client";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import SendIcon from "@mui/icons-material/Send";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("General Query");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [ticketId, setTicketId] = useState<string | null>(null);

  const submitForm = async () => {
    if (!name.trim() || (!phone.trim() && !email.trim()) || message.trim().length < 5) {
      setSubmitError("Please fill your name, phone or email, and message details.");
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    const result = await submitInquiryRequest({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      subject,
      message: message.trim(),
      source: "contact",
    });

    setSubmitting(false);
    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    setTicketId(result.id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitForm();
  };

  return (
    <div className="min-h-screen bg-canvas text-ink pb-20 md:pb-8">
      {/* Hero Header */}
      <section className="bg-[#101A20] text-white py-14 px-4 sm:px-6 border-b border-[#31434C] text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-[#0F766E]/25 text-[#2DD4BF] text-xs font-bold rounded-full border border-[#2DD4BF]/30">
            <SupportAgentIcon style={{ fontSize: 16 }} /> Prayagraj Support · 7 AM – 10 PM
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            We&apos;re Here to Help You
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
            Have questions about a booking, membership, or service emergency in Prayagraj? Get in touch with our team.
          </p>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-10 sm:space-y-12">
        {/* Contact Info Cards */}
        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-surface border border-line rounded-2xl p-6 shadow-card space-y-2">
            <div className="w-10 h-10 rounded-xl bg-accent-amber-light text-status-warning flex items-center justify-center font-bold">
              <PhoneIcon />
            </div>
            <h2 className="text-xs font-bold text-ink-secondary uppercase">Phone Helpline</h2>
            <a href="tel:+919198065478" className="block text-sm font-extrabold text-ink hover:text-primary hover:underline">
              +91 91980 65478
            </a>
            <p className="text-[11px] text-ink-secondary">Helpdesk · 8:00 AM – 9:00 PM</p>
          </div>

          <div className="bg-surface border border-line rounded-2xl p-6 shadow-card space-y-2">
            <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center font-bold">
              <EmailIcon />
            </div>
            <h2 className="text-xs font-bold text-ink-secondary uppercase">Email Support</h2>
            <a href="mailto:rayaraservices@gmail.com" className="block text-sm font-extrabold text-ink hover:text-primary hover:underline break-all">
              rayaraservices@gmail.com
            </a>
            <p className="text-[11px] text-ink-secondary">Average response: &lt; 2 hours</p>
          </div>

          <div className="bg-surface border border-line rounded-2xl p-6 shadow-card space-y-2">
            <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center font-bold">
              <LocationOnIcon />
            </div>
            <h2 className="text-xs font-bold text-ink-secondary uppercase">Headquarters</h2>
            <p className="text-sm font-extrabold text-ink">Civil Lines, Prayagraj</p>
            <p className="text-[11px] text-ink-secondary">Uttar Pradesh - 211001</p>
          </div>

          <div className="bg-surface border border-line rounded-2xl p-6 shadow-card space-y-2">
            <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center font-bold">
              <AccessTimeIcon />
            </div>
            <h2 className="text-xs font-bold text-ink-secondary uppercase">Priority Scheduling</h2>
            <p className="text-sm font-extrabold text-primary">Priority Member Desk</p>
            <p className="text-[11px] text-ink-secondary">For Family Care Plus members (7 AM – 10 PM)</p>
          </div>
        </section>

        {/* Form & Service Areas Section */}
        <section className="grid lg:grid-cols-3 gap-8">
          {/* Contact Form */}
          <div className="lg:col-span-2 bg-surface border border-line rounded-3xl p-6 sm:p-8 shadow-card">
            <h2 className="font-display text-xl font-extrabold text-ink mb-1">Send Us a Message</h2>
            <p className="text-xs text-ink-secondary mb-6">
              Fill out the form below and our Prayagraj support lead will reach out shortly.
            </p>

            {submitError && (
              <div
                role="alert"
                className="mb-5 p-3.5 rounded-xl bg-accent-red-light border border-accent-red/25 text-xs text-accent-red font-medium space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex items-start gap-2">
                    <ErrorOutlineIcon style={{ fontSize: 16 }} className="shrink-0 mt-0.5" />
                    <span>{submitError}</span>
                  </span>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={submitForm}
                    className="px-2.5 py-1 rounded-lg bg-accent-red text-white text-[11px] font-bold shrink-0 cursor-pointer hover:opacity-90"
                  >
                    Retry
                  </button>
                </div>
                <div className="flex flex-wrap gap-3 pl-6 text-[11px] font-bold">
                  <a href="tel:+919198065478" className="underline">
                    Call +91 91980 65478
                  </a>
                  <a
                    href={`mailto:rayaraservices@gmail.com?subject=${encodeURIComponent(subject)}`}
                    className="underline"
                  >
                    Email rayaraservices@gmail.com
                  </a>
                </div>
              </div>
            )}

            {ticketId ? (
              <div className="p-6 sm:p-8 bg-primary-tint border border-primary/25 rounded-2xl text-center space-y-2.5">
                <CheckCircleIcon className="text-primary" style={{ fontSize: 40 }} />
                <h3 className="text-base font-bold text-ink">Inquiry Saved (#{ticketId})</h3>
                <p className="text-xs text-ink-secondary max-w-sm mx-auto">
                  Thank you {name}! Our team has logged your query regarding &quot;{subject}&quot; and will reach out on{" "}
                  <span className="font-semibold text-ink">{phone || email}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setTicketId(null);
                    setMessage("");
                  }}
                  className="mt-3 px-4 py-2 bg-primary-cta hover:bg-primary-deep text-white rounded-xl text-xs font-bold cursor-pointer transition-colors"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-[11px] font-bold text-ink-secondary uppercase mb-1">
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      maxLength={80}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Vikram Singh"
                      className="w-full px-3.5 py-2.5 text-xs bg-canvas text-ink placeholder:text-ink-secondary border border-line rounded-xl font-medium outline-none focus:border-primary"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-phone" className="block text-[11px] font-bold text-ink-secondary uppercase mb-1">
                      Phone Number *
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      maxLength={20}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile or +91..."
                      className="w-full px-3.5 py-2.5 text-xs bg-canvas text-ink placeholder:text-ink-secondary border border-line rounded-xl font-medium outline-none focus:border-primary"
                      required
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-email" className="block text-[11px] font-bold text-ink-secondary uppercase mb-1">
                      Email (Optional)
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@gmail.com"
                      className="w-full px-3.5 py-2.5 text-xs bg-canvas text-ink placeholder:text-ink-secondary border border-line rounded-xl font-medium outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-subject" className="block text-[11px] font-bold text-ink-secondary uppercase mb-1">
                      Query Subject
                    </label>
                    <select
                      id="contact-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-canvas text-ink border border-line rounded-xl font-medium outline-none focus:border-primary cursor-pointer"
                    >
                      <option value="General Query">General Query</option>
                      <option value="Booking Assistance">Booking Assistance</option>
                      <option value="Technician Feedback">Technician / Job Feedback</option>
                      <option value="Membership Plan Question">Membership Plan Question</option>
                      <option value="Partner Registration">Partner / Worker Registration</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-[11px] font-bold text-ink-secondary uppercase mb-1">
                    Message Details *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    maxLength={1500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe how we can assist you..."
                    className="w-full px-3.5 py-2.5 text-xs bg-canvas text-ink placeholder:text-ink-secondary border border-line rounded-xl font-medium outline-none focus:border-primary"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-6 py-3 bg-primary-cta hover:bg-primary-deep disabled:opacity-60 text-white rounded-xl font-bold text-xs transition-all shadow-sm cursor-pointer"
                >
                  <SendIcon style={{ fontSize: 14 }} />
                  {submitting ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </div>

          {/* Service Areas Sidebar */}
          <div className="bg-[#101A20] text-[#F2F6F7] border border-[#22323B] rounded-3xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Serving All Prayagraj Localities</h3>
            <p className="text-xs text-[#A9BAC3] leading-relaxed">
              Our verified technicians are stationed across key hubs for prompt dispatch across Prayagraj.
            </p>

            <div className="space-y-2 pt-2 border-t border-[#22323B] text-xs">
              <div className="p-2.5 bg-[#19262E] rounded-xl border border-[#31434C] flex justify-between">
                <span className="font-bold text-white">Civil Lines &amp; Subhash Chauraha</span>
                <span className="text-[#F4B544] font-bold">211001</span>
              </div>
              <div className="p-2.5 bg-[#19262E] rounded-xl border border-[#31434C] flex justify-between">
                <span className="font-bold text-white">Allahpur &amp; Salori</span>
                <span className="text-[#F4B544] font-bold">211003</span>
              </div>
              <div className="p-2.5 bg-[#19262E] rounded-xl border border-[#31434C] flex justify-between">
                <span className="font-bold text-white">Mumfordganj &amp; Katra</span>
                <span className="text-[#F4B544] font-bold">211002</span>
              </div>
              <div className="p-2.5 bg-[#19262E] rounded-xl border border-[#31434C] flex justify-between">
                <span className="font-bold text-white">Naini Industrial Area</span>
                <span className="text-[#F4B544] font-bold">211008</span>
              </div>
              <div className="p-2.5 bg-[#19262E] rounded-xl border border-[#31434C] flex justify-between">
                <span className="font-bold text-white">Teliyarganj &amp; Phaphamau</span>
                <span className="text-[#F4B544] font-bold">211004</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
