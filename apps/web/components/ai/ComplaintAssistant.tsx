"use client";

import React, { useState, useRef, useEffect } from "react";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import CameraAltOutlinedIcon from "@mui/icons-material/CameraAltOutlined";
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
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import type { AIAnalysisResult } from "@/lib/types";
import { useCartStore } from "@/lib/store";
import { useLiveCatalog } from "@/lib/use-catalog";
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

export function ComplaintAssistant({ initialMode = "text" }: { initialMode?: "text" | "image" }) {
  const [mode, setMode] = useState<"text" | "image">(initialMode);
  const [text, setText] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIAnalysisResult | null>(null);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const { addItem } = useCartStore();
  const { services } = useLiveCatalog();

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please upload a JPG, PNG, or WEBP image.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }
    setError("");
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
      const payload = (await res.json().catch(() => null)) as
        | (AIAnalysisResult & { error?: string })
        | null;
      if (!res.ok || !payload) {
        throw new Error(payload?.error || "Analysis failed. Please try again.");
      }
      setResult(payload);
    } catch (err: unknown) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Analysis failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBookSuggested = () => {
    if (!result) return;
    const match = services.find((s) => s.category === result.category);
    if (match) addItem(match);
  };

  return (
    <div className="bg-surface border border-line rounded-2xl overflow-hidden shadow-card">
      {/* Calm Teal Header */}
      <div className="flex items-center gap-3 px-5 py-4 bg-primary-tint/70 border-b border-line">
        <div className="w-10 h-10 bg-primary-cta text-white rounded-xl flex items-center justify-center shrink-0">
          <AutoAwesomeIcon style={{ fontSize: 20 }} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm sm:text-base font-bold text-ink">AI Issue &amp; Price Estimator</p>
          <p className="text-xs text-ink-secondary">
            Describe a fault or upload a photo for a quick service recommendation
          </p>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-primary-cta/15 text-primary text-[11px] font-bold uppercase tracking-wide shrink-0">
          Beta
        </span>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {/* Mode Tabs */}
        <div className="flex gap-2 p-1 bg-elevated rounded-xl border border-line">
          {([
            { id: "text",  label: "Describe Issue", icon: <TextFieldsIcon style={{ fontSize: 16 }} /> },
            { id: "image", label: "Upload Photo",   icon: <CameraAltOutlinedIcon style={{ fontSize: 16 }} /> },
          ] as const).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={clsx(
                "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all min-h-[40px]",
                mode === m.id
                  ? "bg-primary-cta text-white shadow-xs"
                  : "text-ink-secondary hover:text-ink"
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
            placeholder="e.g. My ceiling fan is making a grinding noise or split AC is dripping water indoors..."
            value={text}
            onChange={(e) => { setText(e.target.value); setError(""); }}
            className="w-full px-4 py-3 bg-canvas border border-line rounded-xl text-sm text-ink placeholder:text-ink-secondary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none transition-all"
          />
        ) : (
          <div>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageSelect} className="hidden" />
            {preview ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="Uploaded" className="w-full h-44 object-cover rounded-xl border border-line" />
                <button
                  type="button"
                  onClick={() => { setPreview(null); setImageFile(null); if (fileRef.current) fileRef.current.value = ""; }}
                  aria-label="Remove uploaded photo"
                  className="absolute top-2 right-2 w-8 h-8 bg-surface/95 border border-line rounded-full text-sm font-bold text-ink hover:bg-surface shadow"
                >
                  ✕
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full h-32 flex flex-col items-center justify-center gap-2 border-2 border-dashed border-line rounded-xl text-ink-secondary hover:border-primary hover:text-primary transition-all bg-canvas/50"
              >
                <CameraAltOutlinedIcon style={{ fontSize: 28 }} />
                <span className="text-sm font-medium">Tap to upload damage or appliance photo</span>
              </button>
            )}
          </div>
        )}

        {error && <p className="text-xs text-status-error font-semibold">{error}</p>}

        <Button
          fullWidth
          variant="primary"
          loading={loading}
          onClick={handleAnalyze}
          leftIcon={<SendIcon style={{ fontSize: 16 }} />}
        >
          {loading ? "Analyzing issue..." : "Get Estimate"}
        </Button>

        {/* Honest Indicative Estimate Disclaimer */}
        <p className="flex items-start gap-1.5 text-[11px] text-ink-secondary leading-snug">
          <InfoOutlinedIcon className="text-primary shrink-0 mt-0.5" style={{ fontSize: 14 }} />
          <span>
            Estimates are indicative only; final scope &amp; spare-part costs are confirmed after
            on-site inspection. For active gas leaks or electrical sparks/fires, switch off mains
            and call local emergency services immediately.
          </span>
        </p>

        {/* Results */}
        {result && (
          <div className="border border-line rounded-xl overflow-hidden bg-elevated/40 animate-slide-up">
            <div className="flex items-center gap-3 px-4 py-3 bg-primary-tint/80 border-b border-line">
              <div className="w-9 h-9 bg-primary-cta/15 rounded-lg flex items-center justify-center text-primary">
                {ICON_MAP[result.category]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-ink capitalize truncate">
                  {result.category} · {result.subcategory}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <Badge variant={URGENCY_BADGE[result.urgency]} size="sm">
                    {result.urgency.toUpperCase()} urgency
                  </Badge>
                  <span className="text-[11px] text-ink-secondary font-medium">
                    {Math.round(result.confidence * 100)}% confidence
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 space-y-3">
              <p className="text-sm text-ink-secondary leading-relaxed">{result.issueDescription}</p>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2 p-2.5 bg-surface border border-line rounded-lg">
                  <CurrencyRupeeIcon className="text-status-success" style={{ fontSize: 16 }} />
                  <div>
                    <p className="text-[10px] text-ink-secondary">Estimated Cost</p>
                    <p className="text-sm font-bold text-ink">
                      ₹{result.estimatedPrice.min}–₹{result.estimatedPrice.max}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-2.5 bg-surface border border-line rounded-lg">
                  <AccessTimeIcon className="text-primary" style={{ fontSize: 16 }} />
                  <div>
                    <p className="text-[10px] text-ink-secondary">Est. Duration</p>
                    <p className="text-sm font-bold text-ink">{result.estimatedDuration} min</p>
                  </div>
                </div>
              </div>

              {result.requiredParts.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold text-ink-secondary uppercase tracking-wider mb-1.5">
                    Likely Parts / Checks
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {result.requiredParts.map((p: string) => (
                      <span
                        key={p}
                        className="px-2.5 py-1 bg-surface border border-line text-xs text-ink-secondary rounded-full font-medium"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <Button fullWidth size="sm" variant="primary" onClick={handleBookSuggested}>
                Add {result.subcategory} · ₹{result.estimatedPrice.min} onwards
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
