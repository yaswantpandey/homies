import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/api-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const MAX_DOC_BYTES = 5 * 1024 * 1024; // 5 MB

function detectSafeMimeAndExt(bytes: Uint8Array): { mime: string; ext: string } | null {
  if (bytes.length < 5) return null;

  // PDF: %PDF-
  if (
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return { mime: "application/pdf", ext: "pdf" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mime: "image/png", ext: "png" };
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }

  // WEBP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mime: "image/webp", ext: "webp" };
  }

  return null;
}

// POST /api/worker/kyc-upload — Magic-byte validated upload into private Supabase Storage bucket
export async function POST(req: NextRequest) {
  const auth = await authenticate(req);
  if (auth.error) return auth.error;

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Storage unavailable" }, { status: 503 });
  }

  try {
    const form = await req.formData().catch(() => null);
    if (!form) {
      return NextResponse.json({ error: "Expected multipart form upload" }, { status: 400 });
    }

    const docType = String(form.get("docType") ?? "").trim().toLowerCase();
    if (docType !== "aadhaar" && docType !== "pan") {
      return NextResponse.json({ error: "docType must be aadhaar or pan" }, { status: 400 });
    }

    const fileEntry = form.get("file");
    if (!(fileEntry instanceof File) || fileEntry.size <= 0) {
      return NextResponse.json({ error: "Document file is required" }, { status: 400 });
    }
    if (fileEntry.size > MAX_DOC_BYTES) {
      return NextResponse.json(
        { error: "Document must be 5 MB or smaller" },
        { status: 413 }
      );
    }

    const bytes = new Uint8Array(await fileEntry.arrayBuffer());
    const detected = detectSafeMimeAndExt(bytes);
    if (!detected) {
      return NextResponse.json(
        { error: "Unsupported file format. Upload a JPEG, PNG, WebP image or PDF." },
        { status: 415 }
      );
    }

    const cleanOriginalName =
      fileEntry.name
        .split(/[/\\]/)
        .pop()
        ?.replace(/[^\w.\-() ]+/g, "")
        .slice(0, 120) || `${docType}.${detected.ext}`;

    const storagePath = `${auth.principal.uid}/${docType}_${Date.now()}.${detected.ext}`;
    const { error: uploadErr } = await supabase.storage
      .from("kyc-documents")
      .upload(storagePath, bytes, {
        contentType: detected.mime,
        upsert: true,
      });

    if (uploadErr) {
      return NextResponse.json(
        { error: "Failed to store verification document" },
        { status: 500 }
      );
    }

    // If partner row already exists, attach metadata cleanly without auto-approving KYC.
    const columnUpdate =
      docType === "aadhaar"
        ? { aadhaar_doc_name: cleanOriginalName, aadhaar_doc_path: storagePath }
        : { pan_doc_name: cleanOriginalName, pan_doc_path: storagePath };

    await supabase
      .from("workers")
      .update({ ...columnUpdate, updated_at: new Date().toISOString() })
      .eq("id", auth.principal.uid);

    return NextResponse.json(
      {
        success: true,
        docType,
        fileName: cleanOriginalName,
        path: storagePath,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
