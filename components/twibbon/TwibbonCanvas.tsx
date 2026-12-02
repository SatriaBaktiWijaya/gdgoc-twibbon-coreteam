"use client";

import { useEffect, useLayoutEffect, useRef, useCallback, useState } from "react";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export interface TwibbonTransform {
  x: number;
  y: number;
  scale: number;
  rotate: number;
}

export type FrameLoadStatus = "loading" | "ready" | "error";

export type TwibbonExportFn = () => Promise<Blob | null>;

interface TwibbonCanvasProps {
  userPhoto: HTMLImageElement | null;
  frameSrc: string;
  width: number;
  height: number;
  transform: TwibbonTransform;
  setTransform: React.Dispatch<React.SetStateAction<TwibbonTransform>>;
  isEditMode: boolean;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  onFrameStatusChange?: (status: FrameLoadStatus) => void;
  onFrameDimensionsDetected?: (dims: { width: number; height: number }) => void;
  exportPngRef?: React.MutableRefObject<TwibbonExportFn | null>;
}

function renderPhotoToContext(
  ctx: CanvasRenderingContext2D,
  userPhoto: HTMLImageElement | null,
  width: number,
  height: number,
  transform: TwibbonTransform
) {
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  if (userPhoto && userPhoto.naturalWidth > 0 && userPhoto.naturalHeight > 0) {
    const baseScale = Math.max(width / userPhoto.naturalWidth, height / userPhoto.naturalHeight);
    const effectiveScale = baseScale * (transform.scale / 100);

    ctx.save();
    ctx.translate(width / 2 + transform.x, height / 2 + transform.y);
    ctx.rotate((transform.rotate * Math.PI) / 180);
    ctx.scale(effectiveScale, effectiveScale);
    ctx.drawImage(
      userPhoto,
      -userPhoto.naturalWidth / 2,
      -userPhoto.naturalHeight / 2,
      userPhoto.naturalWidth,
      userPhoto.naturalHeight
    );
    ctx.restore();
  }
}

export default function TwibbonCanvas({
  userPhoto,
  frameSrc,
  width,
  height,
  transform,
  setTransform,
  isEditMode,
  canvasRef,
  onFrameStatusChange,
  onFrameDimensionsDetected,
  exportPngRef,
}: TwibbonCanvasProps) {
  const frameImgRef = useRef<HTMLImageElement | null>(null);
  const [blobOverlay, setBlobOverlay] = useState<{ src: string; blobUrl: string } | null>(null);
  const resolvedFrameSrc = frameSrc.trim();
  const overlaySrc =
    blobOverlay && blobOverlay.src === resolvedFrameSrc ? blobOverlay.blobUrl : resolvedFrameSrc;
  const isDraggingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });
  const activePointerIdRef = useRef<number | null>(null);
  const onFrameStatusChangeRef = useRef(onFrameStatusChange);
  const onFrameDimensionsDetectedRef = useRef(onFrameDimensionsDetected);

  useEffect(() => {
    onFrameStatusChangeRef.current = onFrameStatusChange;
  }, [onFrameStatusChange]);

  useEffect(() => {
    onFrameDimensionsDetectedRef.current = onFrameDimensionsDetected;
  }, [onFrameDimensionsDetected]);

  // Draw only the user's photo on the live interactive canvas.
  // The Twibbon frame is rendered as a static DOM <img> overlay above it so it NEVER flickers
  // even on high-resolution 2160x2880 frames while dragging sliders.
  const drawPhoto = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    renderPhotoToContext(ctx, userPhoto, width, height, transform);
  }, [canvasRef, height, transform, userPhoto, width]);

  useIsomorphicLayoutEffect(() => {
    drawPhoto();
  }, [drawPhoto]);

  // Load CORS-safe frame image once per frameSrc and auto-detect native frame resolution
  useEffect(() => {
    let cancelled = false;
    let blobUrlToRevoke: string | null = null;

    frameImgRef.current = null;

    if (!resolvedFrameSrc) {
      onFrameStatusChangeRef.current?.("error");
      return;
    }

    onFrameStatusChangeRef.current?.("loading");

    const loadImageElement = (src: string, useAnonymousCors: boolean): Promise<HTMLImageElement> =>
      new Promise((resolve, reject) => {
        const img = new Image();
        if (useAnonymousCors && !src.startsWith("data:") && !src.startsWith("blob:")) {
          img.crossOrigin = "anonymous";
        }
        img.decoding = "async";
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Failed to load frame image"));
        img.src = src;
      });

    const loadFrame = async () => {
      try {
        const img = await loadImageElement(resolvedFrameSrc, true);
        if (cancelled) return;
        frameImgRef.current = img;
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
          onFrameDimensionsDetectedRef.current?.({
            width: img.naturalWidth,
            height: img.naturalHeight,
          });
        }
        onFrameStatusChangeRef.current?.("ready");
        return;
      } catch {
        if (resolvedFrameSrc.startsWith("http://") || resolvedFrameSrc.startsWith("https://")) {
          try {
            const response = await fetch(resolvedFrameSrc, { mode: "cors" });
            if (!response.ok) throw new Error("Frame fetch failed");
            const blob = await response.blob();
            blobUrlToRevoke = URL.createObjectURL(blob);
            const img = await loadImageElement(blobUrlToRevoke, false);
            if (cancelled) return;
            frameImgRef.current = img;
            setBlobOverlay({ src: resolvedFrameSrc, blobUrl: blobUrlToRevoke });
            if (img.naturalWidth > 0 && img.naturalHeight > 0) {
              onFrameDimensionsDetectedRef.current?.({
                width: img.naturalWidth,
                height: img.naturalHeight,
              });
            }
            onFrameStatusChangeRef.current?.("ready");
            return;
          } catch {
            // Fall through to error status
          }
        }

        if (!cancelled) {
          frameImgRef.current = null;
          onFrameStatusChangeRef.current?.("error");
        }
      }
    };

    void loadFrame();

    return () => {
      cancelled = true;
      if (blobUrlToRevoke) {
        URL.revokeObjectURL(blobUrlToRevoke);
      }
    };
  }, [resolvedFrameSrc]);

  // Expose full-resolution lossless PNG compositor (direct userPhoto + native frame overlay -> Blob)
  useEffect(() => {
    if (!exportPngRef) return;
    exportPngRef.current = async () => {
      const frameImg = frameImgRef.current;
      const exportWidth = frameImg?.naturalWidth || width;
      const exportHeight = frameImg?.naturalHeight || height;

      const exportCanvas = document.createElement("canvas");
      exportCanvas.width = exportWidth;
      exportCanvas.height = exportHeight;
      const ctx = exportCanvas.getContext("2d", { alpha: true });
      if (!ctx) return null;

      // Solid white backing prevents black/transparent gaps if the user shifts or shrinks their photo
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, exportWidth, exportHeight);

      // Scale transform offset proportionally if export dimensions differ from live canvas dimensions
      const scaledTransform: TwibbonTransform = {
        ...transform,
        x: transform.x * (exportWidth / (width || exportWidth)),
        y: transform.y * (exportHeight / (height || exportHeight)),
      };

      // Draw original full-res user photo directly (no double-resampling)
      renderPhotoToContext(ctx, userPhoto, exportWidth, exportHeight, scaledTransform);

      // Draw full-res frame PNG on top with high-quality smoothing
      if (frameImg) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(frameImg, 0, 0, exportWidth, exportHeight);
      }

      return new Promise<Blob | null>((resolve) => {
        exportCanvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
              return;
            }
            // Fallback for older environments where toBlob returns null
            try {
              const dataUrl = exportCanvas.toDataURL("image/png");
              const byteString = atob(dataUrl.split(",")[1] || "");
              const bytes = new Uint8Array(byteString.length);
              for (let i = 0; i < byteString.length; i += 1) {
                bytes[i] = byteString.charCodeAt(i);
              }
              resolve(new Blob([bytes], { type: "image/png" }));
            } catch {
              resolve(null);
            }
          },
          "image/png"
        );
      });
    };

    return () => {
      exportPngRef.current = null;
    };
  }, [exportPngRef, height, transform, userPhoto, width]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isEditMode || !userPhoto) return;
    isDraggingRef.current = true;
    activePointerIdRef.current = e.pointerId;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unsupported
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isEditMode || !isDraggingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dx = e.clientX - lastPosRef.current.x;
    const dy = e.clientY - lastPosRef.current.y;
    lastPosRef.current = { x: e.clientX, y: e.clientY };

    const ratioX = canvas.width / (canvas.clientWidth || canvas.width);
    const ratioY = canvas.height / (canvas.clientHeight || canvas.height);

    setTransform((prev) => ({
      ...prev,
      x: prev.x + dx * ratioX,
      y: prev.y + dy * ratioY,
    }));
  };

  const finishDrag = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (activePointerIdRef.current !== null) {
      try {
        e.currentTarget.releasePointerCapture(activePointerIdRef.current);
      } catch {
        // Ignore if already released
      }
      activePointerIdRef.current = null;
    }
  };

  return (
    <div
      className="relative w-full max-w-[400px] mx-auto rounded-[14px] overflow-hidden border border-[#E3E3E3] shadow-sm"
      style={{
        aspectRatio: `${width} / ${height}`,
        backgroundImage:
          "linear-gradient(45deg, #f3f4f6 25%, transparent 25%), linear-gradient(-45deg, #f3f4f6 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f3f4f6 75%), linear-gradient(-45deg, transparent 75%, #f3f4f6 75%)",
        backgroundSize: "20px 20px",
        backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0px",
        backgroundColor: "#ffffff",
      }}
    >
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        aria-label="Pratinjau kanvas Twibbon"
        className={`w-full h-full block touch-none select-none ${
          isEditMode && userPhoto ? "cursor-grab active:cursor-grabbing" : "cursor-default"
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      />

      {overlaySrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={overlaySrc}
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-fill"
        />
      )}

      {isEditMode && userPhoto && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/65 backdrop-blur-xs text-white text-[11px] font-medium px-3 py-1 rounded-full whitespace-nowrap">
          Geser foto langsung di kanvas
        </div>
      )}
    </div>
  );
}
