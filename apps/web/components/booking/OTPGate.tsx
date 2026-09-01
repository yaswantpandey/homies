"use client";

import React, { useState, useRef, useEffect } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import LockIcon from "@mui/icons-material/Lock";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

interface OTPGateProps {
  isOpen: boolean;
  onClose: () => void;
  type: "start" | "end";
  correctOtp: string;
  onSuccess: () => void;
}

export function OTPGate({ isOpen, onClose, type, correctOtp, onSuccess }: OTPGateProps) {
  const [digits, setDigits] = useState(["", "", "", ""]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (isOpen) {
      setDigits(["", "", "", ""]);
      setError("");
      setSuccess(false);
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    }
  }, [isOpen]);

  const handleDigit = (idx: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const newDigits = [...digits];
    newDigits[idx] = digit;
    setDigits(newDigits);
    setError("");
    if (digit && idx < 3) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handleVerify = () => {
    const entered = digits.join("");
    if (entered.length < 4) { setError("Please enter all 4 digits."); return; }
    if (entered === correctOtp) {
      setSuccess(true);
      setTimeout(() => { onSuccess(); onClose(); }, 1200);
    } else {
      setError("Incorrect OTP. Please try again.");
      setDigits(["", "", "", ""]);
      inputRefs.current[0]?.focus();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={type === "start" ? "Enter Job Start OTP" : "Enter Job Completion OTP"}
      size="sm"
    >
      <div className="text-center space-y-5">
        <div className="w-14 h-14 bg-accent-indigo-light rounded-2xl flex items-center justify-center mx-auto">
          {success
            ? <CheckCircleIcon className="text-accent-emerald" style={{ fontSize: 32 }} />
            : <LockIcon className="text-accent-indigo" style={{ fontSize: 28 }} />}
        </div>

        <div>
          <p className="text-sm text-text-secondary">
            {type === "start"
              ? "Share this 4-digit OTP with your technician to start the job."
              : "Enter the completion OTP provided by your technician to confirm the work is done."}
          </p>
        </div>

        {/* OTP Input Grid */}
        <div className="flex gap-3 justify-center">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => { inputRefs.current[i] = el; }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={d}
              onChange={(e) => handleDigit(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className="otp-input"
            />
          ))}
        </div>

        {error && <p className="text-sm text-accent-red font-medium">{error}</p>}
        {success && <p className="text-sm text-accent-emerald font-bold animate-fade-in">✓ OTP Verified!</p>}

        <Button fullWidth variant="secondary" onClick={handleVerify} disabled={success}>
          Verify OTP
        </Button>
      </div>
    </Modal>
  );
}
