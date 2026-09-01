"use client";

import React, { useState, useRef } from "react";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import MicIcon from "@mui/icons-material/Mic";
import TextFieldsIcon from "@mui/icons-material/TextFields";
import SendIcon from "@mui/icons-material/Send";
import ElectricalServicesIcon from "@mui/icons-material/ElectricalServices";
import PlumbingIcon from "@mui/icons-material/Plumbing";
import CleaningServicesIcon from "@mui/icons-material/CleaningServices";
import AcUnitIcon from "@mui/icons-material/AcUnit";
import HandymanIcon from "@mui/icons-material/Handyman";
import FormatPaintIcon from "@mui/icons-material/FormatPaint";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import PriorityHighIcon from "@mui/icons-material/PriorityHigh";
import type { AIAnalysisResult } from "@/lib/types";
import { useCartStore } from "@/lib/store";
import { SERVICES } from "@/lib/constants";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { clsx } from "clsx";

const ICON_MAP: Record<string, React.ReactNode> = {
  electrical: <ElectricalServicesIcon />,
  plumbing:   <PlumbingIcon />,
  cleaning:   <CleaningServicesIcon />,
  appliances: <AcUnitIcon />,
  carpentry:  <HandymanIcon />,
  painting:   <FormatPaintIcon />,
};

const URGENCY_BADGE: Record<string, "muted" | "info" | "warning" | "danger"> = {
  low: "muted", medium: "info", high: "warning", emergency: "danger",
};

export function ComplaintAssistant() {
  const [mode, setMode] = useState<"text" | "image">("text");
  const [text, setText] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIAnalysisResult | null>(null);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const { addItem } = useCartStore();

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleAnalyze = async () => {
    if (mode === "text" && !text.trim()) { setError("Describe the problem."); return; }
    if (mode === "image" && !imageFile) { setError("Upload an image."); return; }
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const form = new FormData();
      if (text) form.append("text", text);
      if (imageFile) form.append("image", imageFile);
      const res = await fetch("/api/ai/analyze", { method: "POST", body: form });
      if (!res.ok) throw new Error("API error");
      const data: AIAnalysisResult = await res.json();
      setResult(data);
    } catch {
      setError("Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleBookSuggested = () => {
    if (!result) return;
    const match = SERVICES.find((s) => s.category === result.category);
    if (match) addItem(match);
  };

  return (
    <div className="bg-white border border-brand-border rounded-2xl overflow-hidden shadow-card">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 bg-gradient-to-r from-slate-900 to-slate-800 text-white">
        <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center">
          <AutoAwesomeIcon className="text-yellow-300" style={{ fontSize: 20 }} />
        </div>
        <div>
          <p className="text-sm font-bold">AI Complaint Assistant</p>
          <p className="text-xs text-white/60">Powered by Gemini 2.5 Flash</p>
        </div>
        <Badge variant="success" size="sm" className="ml-auto">Live</Badge>
      </div>

      <div className="p-5 space-y-4">
        {/* Mode Tabs */}
        <div className="flex gap-2 p-1 bg-brand-bg rounded-xl">
          {([
            { id: "text",  label: "Describe Issue",   icon: <TextFieldsIcon style={{ fontSize: 16 }} /> },
            { id: "image", label: "Upload Photo",     icon: <CameraAltIcon  style={{ fontSize: 16 }} /> },
          ] as const).map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={clsx(
                "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all",
                mode === m.id ? "bg-white shadow-sm text-text-primary" : "text-text-muted hover:text-text-primary"
              )}
            >
              {m.icon}
              {m.label}
            </button>
          ))}
        </div>

        {/* Input Area */}
        {mode === "text" ? (
          <textarea
            rows={3}
            placeholder="e.g. My ceiling fan is making a grinding noise and sparks when switched on..."
            value={text}
            onChange={(e) => { setText(e.target.value); setError(""); }}
            className="w-full px-4 py-3 border border-brand-border rounded-xl text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-indigo focus:ring-3 focus:ring-accent-indigo-light resize-none transition-all"
          />
        ) : (
          <div>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleImageSelect} className="hidden" />
            {preview ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="Uploaded" className="w-full h-40 object-cover rounded-xl border border-brand-border" />
                <button
                  onClick={() => { setPreview(null); setImageFile(null); }}
                  className="absolute top-2 right-2 w-7 h-7 bg-white/90 rounded-full text-sm font-bold text-text-primary hover:bg-white shadow"
                >
                  ✕
                </button>
              </div>
            ) : (
              <button
                onClick={() => fileRef.current?.click()}
                className="w-full h-32 flex flex-col items-center justify-center gap-2 border-2 border-dashed border-brand-border rounded-xl text-text-muted hover:border-accent-indigo hover:text-accent-indigo transition-all"
              >
                <CameraAltIcon style={{ fontSize: 28 }} />
                <span className="text-sm font-medium">Tap to upload damage photo</span>
              </button>
            )}
          </div>
        )}

        {error && <p className="text-xs text-accent-red font-medium">{error}</p>}

        <Button
          fullWidth
          variant="secondary"
          loading={loading}
          onClick={handleAnalyze}
          leftIcon={<SendIcon style={{ fontSize: 16 }} />}
        >
          {loading ? "Analyzing with AI..." : "Analyze Issue"}
        </Button>

        {/* Results */}
        {result && (
          <div className="border border-brand-border rounded-xl overflow-hidden animate-slide-up">
            {/* Category Header */}
            <div className="flex items-center gap-3 px-4 py-3 bg-accent-indigo-light border-b border-accent-indigo/20">
              <div className="w-8 h-8 bg-accent-indigo/10 rounded-lg flex items-center justify-center text-accent-indigo">
                {ICON_MAP[result.category]}
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-accent-indigo capitalize">{result.category} · {result.subcategory}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <Badge variant={URGENCY_BADGE[result.urgency]} size="sm">
                    {result.urgency.toUpperCase()} urgency
                  </Badge>
                  <span className="text-[11px] text-accent-indigo/70 font-medium">
                    {Math.round(result.confidence * 100)}% confidence
                  </span>
                </div>
              </div>
            </div>

            {/* Details */}
            <div className="p-4 space-y-3">
              <p className="text-sm text-text-secondary leading-relaxed">{result.issueDescription}</p>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2 p-2.5 bg-brand-bg rounded-lg">
                  <CurrencyRupeeIcon className="text-accent-emerald" style={{ fontSize: 16 }} />
                  <div>
                    <p className="text-[10px] text-text-muted">Estimated Cost</p>
                    <p className="text-sm font-bold text-text-primary">
                      ₹{result.estimatedPrice.min}–₹{result.estimatedPrice.max}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-2.5 bg-brand-bg rounded-lg">
                  <AccessTimeIcon className="text-accent-indigo" style={{ fontSize: 16 }} />
                  <div>
                    <p className="text-[10px] text-text-muted">Est. Duration</p>
                    <p className="text-sm font-bold text-text-primary">{result.estimatedDuration} min</p>
                  </div>
                </div>
              </div>

              {result.requiredParts.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold text-text-muted uppercase tracking-wider mb-1.5">Parts Needed</p>
                  <div className="flex flex-wrap gap-1.5">
                    {result.requiredParts.map((p: string) => (
                      <span key={p} className="px-2.5 py-1 bg-gray-100 text-xs text-text-secondary rounded-full font-medium">{p}</span>
                    ))}
                  </div>
                </div>
              )}

              <Button fullWidth size="sm" variant="success" onClick={handleBookSuggested}>
                Book {result.subcategory} · ₹{result.estimatedPrice.min} onwards
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
