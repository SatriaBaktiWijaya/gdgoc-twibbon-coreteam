"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import TwibbonCanvas, {
  type FrameLoadStatus,
  type TwibbonExportFn,
  type TwibbonTransform,
} from "@/components/twibbon/TwibbonCanvas";
import {
  CORE_TEAM_MEMBERS,
  DEFAULT_CORE_TEAM_CAPTION,
  DIVISION_BADGE_CLASS,
  formatCanvasDimensions,
  getMemberInitials,
  getMemberTemplate,
  resolveCoreTeamCaption,
  type CoreTeamMember,
} from "@/lib/coreTeam";

interface TwibbonWorkspaceProps {
  member: CoreTeamMember;
  onSelectMember: (member: CoreTeamMember) => void;
  onOpenDirectory: () => void;
}

const INITIAL_TRANSFORM: TwibbonTransform = {
  x: 0,
  y: 0,
  scale: 100,
  rotate: 0,
};

export default function TwibbonWorkspace({
  member,
  onSelectMember,
  onOpenDirectory,
}: TwibbonWorkspaceProps) {
  const template = useMemo(() => getMemberTemplate(member), [member]);

  const [step, setStep] = useState<"upload" | "adjust" | "download">("upload");
  const [userPhoto, setUserPhoto] = useState<HTMLImageElement | null>(null);
  const [transform, setTransform] = useState<TwibbonTransform>(INITIAL_TRANSFORM);
  const [frameStatus, setFrameStatus] = useState<FrameLoadStatus>("loading");
  const [detectedDims, setDetectedDims] = useState<{
    frameUrl: string;
    width: number;
    height: number;
  } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const exportPngRef = useRef<TwibbonExportFn | null>(null);
  const photoObjectUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const dimensions = useMemo(() => {
    const activeW =
      detectedDims && detectedDims.frameUrl === template.frameUrl
        ? detectedDims.width
        : template.defaultWidth;
    const activeH =
      detectedDims && detectedDims.frameUrl === template.frameUrl
        ? detectedDims.height
        : template.defaultHeight;
    return formatCanvasDimensions(activeW, activeH);
  }, [detectedDims, template.defaultHeight, template.defaultWidth, template.frameUrl]);

  const resolvedDefaultCaption = useMemo(() => {
    return resolveCoreTeamCaption(DEFAULT_CORE_TEAM_CAPTION, member);
  }, [member]);

  const [captionState, setCaptionState] = useState<{
    memberId: number;
    value: string;
  } | null>(null);

  const isCaptionOverridden = captionState !== null && captionState.memberId === member.id;
  const captionValue = isCaptionOverridden ? captionState.value : resolvedDefaultCaption;

  // Cleanup photo blob URL on unmount
  useEffect(() => {
    return () => {
      if (photoObjectUrlRef.current) {
        URL.revokeObjectURL(photoObjectUrlRef.current);
      }
    };
  }, []);

  const handleFrameDimensionsDetected = useCallback(
    (dims: { width: number; height: number }) => {
      setDetectedDims({
        frameUrl: template.frameUrl,
        width: dims.width,
        height: dims.height,
      });
    },
    [template.frameUrl]
  );

  const handleQuickMemberSwitch = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextId = Number(e.target.value);
    const nextMember = CORE_TEAM_MEMBERS.find((m) => m.id === nextId);
    if (!nextMember || nextMember.id === member.id) return;
    setDownloadError(null);
    setCopied(false);
    onSelectMember(nextMember);
  };

  const handlePhotoFile = useCallback((file: File | null | undefined) => {
    if (!file) return;
    setUploadError(null);
    setDownloadError(null);

    const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setUploadError("Format foto tidak didukung. Gunakan file PNG, JPG, JPEG, atau WEBP.");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setUploadError("Ukuran foto maksimal 15MB agar proses render tetap cepat.");
      return;
    }

    const nextObjectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (photoObjectUrlRef.current) {
        URL.revokeObjectURL(photoObjectUrlRef.current);
      }
      photoObjectUrlRef.current = nextObjectUrl;
      setUserPhoto(img);
      setTransform(INITIAL_TRANSFORM);
      setStep("adjust");
    };
    img.onerror = () => {
      URL.revokeObjectURL(nextObjectUrl);
      setUploadError("Gagal membaca file gambar. Coba pilih foto lain.");
    };
    img.src = nextObjectUrl;
  }, []);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    handlePhotoFile(file);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    handlePhotoFile(file);
  };

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(captionValue);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = captionValue;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownloadPng = async () => {
    if (isExporting || frameStatus !== "ready") return;
    setDownloadError(null);
    setIsExporting(true);

    try {
      const blob = await exportPngRef.current?.();
      if (!blob) {
        throw new Error("Export canvas returned empty blob");
      }

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const nameSlug = member.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      link.href = objectUrl;
      link.download = `twibbon-${template.key}-${nameSlug || "coreteam"}-${dimensions.width}x${dimensions.height}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    } catch (err) {
      console.error("Failed to export Twibbon canvas:", err);
      setDownloadError(
        "Gagal mengunduh gambar PNG resolusi penuh. Pastikan frame Twibbon sudah termuat lalu coba lagi."
      );
    } finally {
      setIsExporting(false);
    }
  };

  const initials = getMemberInitials(member.name);

  return (
    <div className="space-y-5">
      {/* Hidden shared file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp"
        onChange={handleFileInputChange}
        className="hidden"
        aria-label="Pilih foto untuk twibbon"
      />

      {/* Selected Core Team Bar (Quick Switch + Auto-matched Template Info) */}
      <div className="bg-white border border-[#E3E3E3] rounded-[14px] p-4 shadow-2xs flex flex-col md:flex-row md:items-center md:justify-between gap-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-full bg-[#4383F3] text-white flex items-center justify-center text-[13px] font-bold shrink-0 shadow-2xs">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[14.5px] font-bold text-dark leading-tight truncate">
                {member.name}
              </p>
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                  DIVISION_BADGE_CLASS[member.division]
                }`}
              >
                {member.division}
              </span>
            </div>
            <p className="text-[12.5px] text-gray-medium mt-0.5 truncate">
              {member.role} • Template otomatis:{" "}
              <strong className="text-dark">{template.label}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          <select
            aria-label="Ganti cepat nama Core Team"
            value={member.id}
            onChange={handleQuickMemberSwitch}
            className="h-[38px] max-w-full sm:max-w-[230px] px-3 rounded-[10px] border border-[#E6E6E6] bg-[#FAFAFA] hover:bg-white text-[12.5px] font-medium text-dark focus:outline-none focus:border-[#4383F3] transition-colors cursor-pointer"
          >
            {CORE_TEAM_MEMBERS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.id}. {m.name} ({m.role})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onOpenDirectory}
            className="h-[38px] px-3.5 rounded-[10px] bg-[#F0F0F0] hover:bg-[#E5E5E5] border border-[#E3E3E3] text-[12.5px] font-semibold text-dark inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <span>Ganti Nama</span>
          </button>
        </div>
      </div>

      {/* Main Editor Grid (Identical to web-gdgoc TwibbonWorkspace) */}
      <div className="bg-white border border-[#E3E3E3] rounded-[20px] p-5 sm:p-7 shadow-xs">
        {/* Top Meta Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-[#F0F0F0]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${template.badgeClass}`}
              >
                Template: {template.label}
              </span>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                  DIVISION_BADGE_CLASS[member.division]
                }`}
              >
                Divisi: {member.division}
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F0F0F0] text-dark/80 border border-[#E3E3E3]">
                Ukuran: {dimensions.shortLabel}
              </span>
            </div>
            <h2 className="text-[19px] sm:text-[21px] font-bold text-dark tracking-tight mt-2">
              {template.title}
            </h2>
          </div>

          {/* Stepper Indicators */}
          <div className="flex items-center gap-1.5 text-[12px] font-medium">
            {[
              { id: "upload", label: "1. Unggah" },
              { id: "adjust", label: "2. Atur Foto" },
              { id: "download", label: "3. Caption & Unduh" },
            ].map((s) => {
              const isCurrent = step === s.id;
              const isDone =
                (s.id === "upload" && step !== "upload") ||
                (s.id === "adjust" && step === "download");
              return (
                <span
                  key={s.id}
                  className={`px-2.5 py-1 rounded-full transition-colors ${
                    isCurrent
                      ? "bg-[#4383F3] text-white"
                      : isDone
                      ? "bg-[#E6F4EA] text-[#137333]"
                      : "bg-[#F0F0F0] text-gray-medium"
                  }`}
                >
                  {s.label}
                </span>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Column: Live Canvas */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <TwibbonCanvas
              userPhoto={userPhoto}
              frameSrc={template.frameUrl}
              width={dimensions.width}
              height={dimensions.height}
              transform={transform}
              setTransform={setTransform}
              isEditMode={step === "adjust"}
              canvasRef={canvasRef}
              onFrameStatusChange={setFrameStatus}
              onFrameDimensionsDetected={handleFrameDimensionsDetected}
              exportPngRef={exportPngRef}
            />

            {frameStatus === "loading" && (
              <p className="text-[12px] text-gray-medium mt-3">Memuat frame Twibbon...</p>
            )}
            {frameStatus === "error" && (
              <div className="mt-3 w-full max-w-[420px] p-3 bg-red-50 border border-red-200 rounded-[10px] text-[12px] text-red-700">
                Frame Twibbon gagal dimuat dari <code className="font-mono">{template.frameUrl}</code>. Pastikan file PNG frame tersedia di folder <code className="font-mono">public/frames/</code>.
              </div>
            )}
          </div>

          {/* Right Column: Controls per Step */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
            {uploadError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-[10px] text-[12.5px]">
                {uploadError}
              </div>
            )}

            {downloadError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-[10px] text-[12.5px]">
                {downloadError}
              </div>
            )}

            {/* STEP 1: UPLOAD */}
            {step === "upload" && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-[17px] font-bold text-dark">Unggah Foto Terbaikmu</h3>
                  <p className="text-[13px] text-gray-medium mt-1 leading-relaxed">
                    Pilih foto dari perangkatmu untuk dipasang ke frame Twibbon{" "}
                    <span className="font-semibold text-dark">{template.label}</span> ({dimensions.label}).
                  </p>
                </div>

                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className="border-2 border-dashed border-[#4383F3]/45 hover:border-[#4383F3] bg-[#F8FBFF] hover:bg-[#E9F1FF]/60 rounded-[14px] p-8 text-center transition-all cursor-pointer"
                >
                  <div className="w-12 h-12 mx-auto rounded-full bg-[#E9F1FF] text-[#4383F3] flex items-center justify-center mb-3">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  </div>
                  <p className="text-[14px] font-semibold text-dark">
                    Klik untuk pilih foto atau tarik file ke sini
                  </p>
                  <p className="text-[12px] text-gray-medium mt-1">
                    Mendukung PNG, JPG, JPEG, atau WEBP (maks. 15MB)
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full sm:w-auto h-[44px] px-6 bg-[#4383F3] hover:bg-[#3876e0] active:scale-[0.99] text-white font-semibold text-[13.5px] rounded-[10px] inline-flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                    />
                  </svg>
                  <span>Unggah Foto</span>
                </button>
              </div>
            )}

            {/* STEP 2: ADJUST */}
            {step === "adjust" && (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-[17px] font-bold text-dark">Sesuaikan Posisi Foto</h3>
                    <p className="text-[13px] text-gray-medium mt-0.5">
                      Geser foto langsung di kanvas, lalu atur perbesaran dan rotasi sesuai keinginan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTransform(INITIAL_TRANSFORM)}
                    className="shrink-0 px-3 py-1.5 text-[12px] font-medium text-dark/80 bg-[#F0F0F0] hover:bg-[#E5E5E5] border border-[#E3E3E3] rounded-[8px] transition-colors cursor-pointer"
                  >
                    Reset Posisi
                  </button>
                </div>

                {/* Zoom Slider */}
                <div className="p-4 rounded-[12px] border border-[#E3E3E3] bg-[#FAFAFA] space-y-2.5">
                  <div className="flex items-center justify-between text-[13px]">
                    <label htmlFor="twibbon-scale" className="font-semibold text-dark">
                      Perbesaran (Zoom)
                    </label>
                    <span className="font-mono font-semibold text-[#4383F3]">{transform.scale}%</span>
                  </div>
                  <input
                    id="twibbon-scale"
                    type="range"
                    min={20}
                    max={300}
                    step={1}
                    value={transform.scale}
                    onChange={(e) =>
                      setTransform((prev) => ({ ...prev, scale: Number(e.target.value) }))
                    }
                    className="w-full accent-[#4383F3] cursor-pointer"
                  />
                </div>

                {/* Rotate Slider */}
                <div className="p-4 rounded-[12px] border border-[#E3E3E3] bg-[#FAFAFA] space-y-2.5">
                  <div className="flex items-center justify-between text-[13px]">
                    <label htmlFor="twibbon-rotate" className="font-semibold text-dark">
                      Rotasi
                    </label>
                    <span className="font-mono font-semibold text-[#4383F3]">{transform.rotate}°</span>
                  </div>
                  <input
                    id="twibbon-rotate"
                    type="range"
                    min={-180}
                    max={180}
                    step={1}
                    value={transform.rotate}
                    onChange={(e) =>
                      setTransform((prev) => ({ ...prev, rotate: Number(e.target.value) }))
                    }
                    className="w-full accent-[#4383F3] cursor-pointer"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 h-[44px] px-4 bg-[#F0F0F0] hover:bg-[#E5E5E5] text-dark border border-[#E3E3E3] font-semibold text-[13.5px] rounded-[10px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.9}
                        d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.9}
                        d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    <span>Ganti Foto</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep("download")}
                    className="flex-1 h-[44px] px-5 bg-[#4383F3] hover:bg-[#3876e0] active:scale-[0.99] text-white font-semibold text-[13.5px] rounded-[10px] inline-flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                  >
                    <span>Lanjut ke Unduh</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 7l5 5m0 0l-5 5m5-5H6"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: CAPTION & DOWNLOAD */}
            {step === "download" && (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-[17px] font-bold text-dark">Siap Dibagikan!</h3>
                    <p className="text-[13px] text-gray-medium mt-0.5">
                      Unduh hasil Twibbon resolusi tinggi ({dimensions.width}×{dimensions.height} px) dan salin caption di bawah ini.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep("adjust")}
                    className="shrink-0 px-3 py-1.5 text-[12px] font-medium text-dark/80 bg-[#F0F0F0] hover:bg-[#E5E5E5] border border-[#E3E3E3] rounded-[8px] transition-colors cursor-pointer"
                  >
                    Atur Ulang Foto
                  </button>
                </div>

                {/* Auto-filled data summary */}
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <span className="px-2.5 py-1 rounded-full bg-[#F5F7FA] border border-[#E3E3E3] text-dark/75">
                    @nama: <strong className="text-dark">{member.name}</strong>
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#F5F7FA] border border-[#E3E3E3] text-dark/75">
                    @role: <strong className="text-dark">{member.role}</strong>
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#F5F7FA] border border-[#E3E3E3] text-dark/75">
                    @divisi: <strong className="text-dark">{member.division}</strong>
                  </span>
                </div>

                {/* Editable Caption Box */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="twibbon-caption-editor" className="text-[13px] font-semibold text-dark">
                      Caption (dapat diedit bebas)
                    </label>
                    {isCaptionOverridden && (
                      <button
                        type="button"
                        onClick={() => setCaptionState(null)}
                        className="text-[12px] font-medium text-[#4383F3] hover:underline cursor-pointer"
                      >
                        Reset ke Template
                      </button>
                    )}
                  </div>
                  <textarea
                    id="twibbon-caption-editor"
                    rows={6}
                    value={captionValue}
                    onChange={(e) =>
                      setCaptionState({ memberId: member.id, value: e.target.value })
                    }
                    placeholder="Tulis atau sesuaikan caption kamu di sini..."
                    className="w-full p-3.5 rounded-[10px] border border-[#E6E6E6] bg-white text-[13px] text-dark leading-relaxed focus:outline-none focus:border-[#4383F3] focus:ring-2 focus:ring-[#4383F3]/20 transition-all resize-y"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleCopyCaption}
                    className="flex-1 h-[44px] px-4 bg-[#F0F0F0] hover:bg-[#E5E5E5] text-dark border border-[#E3E3E3] font-semibold text-[13.5px] rounded-[10px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <svg className="w-4 h-4 text-[#34A853]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="text-[#137333]">Caption Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.9}
                            d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                          />
                        </svg>
                        <span>Salin Caption</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDownloadPng()}
                    disabled={frameStatus !== "ready" || isExporting}
                    className="flex-1 h-[44px] px-5 bg-[#4383F3] hover:bg-[#3876e0] active:scale-[0.99] disabled:opacity-50 text-white font-semibold text-[13.5px] rounded-[10px] inline-flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                      />
                    </svg>
                    <span>{isExporting ? "Menyiapkan PNG HD..." : "Unduh Twibbon (.PNG)"}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
