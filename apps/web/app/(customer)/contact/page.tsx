"use client";

import React, { useState } from "react";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import SendIcon from "@mui/icons-material/Send";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("General Query");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-brand-bg">
      {/* Hero Header */}
      <section className="bg-[#101A20] text-white py-14 px-4 sm:px-6 border-b border-[#31434C] text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-[#0F766E]/25 text-[#2DD4BF] text-xs font-bold rounded-full border border-[#2DD4BF]/30">
            <SupportAgentIcon style={{ fontSize: 16 }} /> Prayagraj Support · 7 AM – 10 PM
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            We&apos;re Here to Help You
          </h1>
          <p className="text-sm sm:text-base text-gray-300 max-w-xl mx-auto">
            Have questions about a booking, membership, or service emergency in Prayagraj? Get in touch with our team.
          </p>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        
        {/* Contact Info Cards */}
        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white border border-brand-border rounded-2xl p-6 shadow-xs space-y-2">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <PhoneIcon />
            </div>
            <h3 className="text-xs font-bold text-text-muted uppercase">Phone Helpline</h3>
            <a href="tel:+919198065478" className="block text-sm font-extrabold text-text-primary hover:text-fk-blue hover:underline">
              +91 91980 65478
            </a>
            <p className="text-[11px] text-text-muted">Helpdesk · 8:00 AM – 9:00 PM</p>
          </div>

          <div className="bg-white border border-brand-border rounded-2xl p-6 shadow-xs space-y-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <EmailIcon />
            </div>
            <h3 className="text-xs font-bold text-text-muted uppercase">Email Support</h3>
            <a href="mailto:rayaraservices@gmail.com" className="block text-sm font-extrabold text-text-primary hover:text-fk-blue hover:underline break-all">
              rayaraservices@gmail.com
            </a>
            <p className="text-[11px] text-text-muted">Average response: &lt; 2 hours</p>
          </div>

          <div className="bg-white border border-brand-border rounded-2xl p-6 shadow-xs space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <LocationOnIcon />
            </div>
            <h3 className="text-xs font-bold text-text-muted uppercase">Headquarters</h3>
            <p className="text-sm font-extrabold text-text-primary">Civil Lines, Prayagraj</p>
            <p className="text-[11px] text-text-muted">Uttar Pradesh - 211001</p>
          </div>

          <div className="bg-white border border-brand-border rounded-2xl p-6 shadow-xs space-y-2">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              <AccessTimeIcon />
            </div>
            <h3 className="text-xs font-bold text-text-muted uppercase">Priority Scheduling</h3>
            <p className="text-sm font-extrabold text-primary">Priority Member Desk</p>
            <p className="text-[11px] text-text-muted">For Family Care Plus members (7 AM – 10 PM)</p>
          </div>
        </section>

        {/* Form & Map Section */}
        <section className="grid lg:grid-cols-3 gap-8">
          
          {/* Contact Form */}
          <div className="lg:col-span-2 bg-white border border-brand-border rounded-3xl p-8 shadow-xs">
            <h2 className="text-xl font-extrabold text-text-primary mb-1">Send Us a Message</h2>
            <p className="text-xs text-text-muted mb-6">Fill out the form below and our support lead will reach out shortly.</p>

            {submitted ? (
              <div className="p-8 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2">
                <CheckCircleIcon className="text-emerald-600" style={{ fontSize: 40 }} />
                <h3 className="text-base font-bold text-emerald-900">Message Delivered</h3>
                <p className="text-xs text-emerald-700 max-w-sm mx-auto">
                  Thank you {name}! Our team has received your query regarding &quot;{subject}&quot; and will call you back at {phone}.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-4 px-4 py-2 bg-emerald-700 text-white rounded-xl text-xs font-bold"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-text-muted uppercase mb-1">Your Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Vikram Singh"
                      className="w-full px-3.5 py-2.5 text-xs border border-brand-border rounded-xl font-medium outline-none focus:border-brand-black"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-text-muted uppercase mb-1">Phone Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile or +91..."
                      className="w-full px-3.5 py-2.5 text-xs border border-brand-border rounded-xl font-medium outline-none focus:border-brand-black"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-text-muted uppercase mb-1">Query Subject</label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs border border-brand-border rounded-xl font-medium outline-none focus:border-brand-black cursor-pointer bg-white"
                  >
                    <option value="General Query">General Query</option>
                    <option value="Booking Assistance">Booking Assistance</option>
                    <option value="Technician Feedback">Technician / Job Feedback</option>
                    <option value="Membership Plan Question">Membership Plan Question</option>
                    <option value="Partner Registration">Partner / Worker Registration</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-text-muted uppercase mb-1">Message Details</label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe how we can assist you..."
                    className="w-full px-3.5 py-2.5 text-xs border border-brand-border rounded-xl font-medium outline-none focus:border-brand-black"
                    required
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="flex items-center gap-1 px-6 py-3 bg-brand-black text-white rounded-xl font-bold text-xs hover:bg-slate-800 transition-all shadow-md"
                >
                  <SendIcon style={{ fontSize: 14 }} /> Send Message
                </button>
              </form>
            )}
          </div>

          {/* Service Areas Sidebar */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Serving All Prayagraj Localities</h3>
            <p className="text-xs text-gray-300 leading-relaxed">
              Our verified technicians are stationed across key hubs for under-45-minute response times.
            </p>

            <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
              <div className="p-2.5 bg-slate-800/70 rounded-xl border border-slate-700 flex justify-between">
                <span className="font-bold text-white">Civil Lines & Subhash Chauraha</span>
                <span className="text-amber-400 font-bold">211001</span>
              </div>
              <div className="p-2.5 bg-slate-800/70 rounded-xl border border-slate-700 flex justify-between">
                <span className="font-bold text-white">Allahpur & Salori</span>
                <span className="text-amber-400 font-bold">211003</span>
              </div>
              <div className="p-2.5 bg-slate-800/70 rounded-xl border border-slate-700 flex justify-between">
                <span className="font-bold text-white">Mumfordganj & Katra</span>
                <span className="text-amber-400 font-bold">211002</span>
              </div>
              <div className="p-2.5 bg-slate-800/70 rounded-xl border border-slate-700 flex justify-between">
                <span className="font-bold text-white">Naini Industrial Area</span>
                <span className="text-amber-400 font-bold">211008</span>
              </div>
              <div className="p-2.5 bg-slate-800/70 rounded-xl border border-slate-700 flex justify-between">
                <span className="font-bold text-white">Teliyarganj & Phaphamau</span>
                <span className="text-amber-400 font-bold">211004</span>
              </div>
            </div>
          </div>

        </section>

      </div>
    </div>
  );
}
