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

const PREVIEW_MAX_WIDTH = 900;

/**
 * Progressive multi-step downscale (<= 2x per pass) so high-res 2160x2880 frames
 * with fine typography and halftone textures look crisp in a ~400px preview box
 * without browser 1-pass downscale aliasing/shimmer.
 * Export ALWAYS uses the untouched native 2160x2880 frame image.
 */
function buildCrispPreviewBlob(
  img: HTMLImageElement,
  targetMaxWidth: number
): Promise<Blob | null> {
  const srcW = img.naturalWidth;
  const srcH = img.naturalHeight;
  if (!srcW || !srcH || srcW <= targetMaxWidth) {
    return Promise.resolve(null);
  }

  let currSource: CanvasImageSource = img;
  let currW = srcW;
  let currH = srcH;

  // Step down by at most 2x per pass until close to target width
  while (currW / 2 > targetMaxWidth) {
    const nextW = Math.round(currW / 2);
    const nextH = Math.round(currH / 2);
    const stepCanvas = document.createElement("canvas");
    stepCanvas.width = nextW;
    stepCanvas.height = nextH;
    const stepCtx = stepCanvas.getContext("2d");
    if (!stepCtx) return Promise.resolve(null);
    stepCtx.imageSmoothingEnabled = true;
    stepCtx.imageSmoothingQuality = "high";
    stepCtx.drawImage(currSource, 0, 0, nextW, nextH);
    currSource = stepCanvas;
    currW = nextW;
    currH = nextH;
  }

  const finalW = targetMaxWidth;
  const finalH = Math.round((srcH * targetMaxWidth) / srcW);
  const finalCanvas = document.createElement("canvas");
  finalCanvas.width = finalW;
  finalCanvas.height = finalH;
  const finalCtx = finalCanvas.getContext("2d");
  if (!finalCtx) return Promise.resolve(null);

  finalCtx.imageSmoothingEnabled = true;
  finalCtx.imageSmoothingQuality = "high";
  finalCtx.drawImage(currSource, 0, 0, finalW, finalH);

  return new Promise<Blob | null>((resolve) => {
    finalCanvas.toBlob((blob) => resolve(blob), "image/png");
  });
}

function renderPhotoToContext(
  ctx: CanvasRenderingContext2D,
  userPhoto: HTMLImageElement | null,
  canvasWidth: number,
  canvasHeight: number,
  nativeWidth: number,
  nativeHeight: number,
  transform: TwibbonTransform
) {
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  if (userPhoto && userPhoto.naturalWidth > 0 && userPhoto.naturalHeight > 0) {
    const baseScale = Math.max(
      canvasWidth / userPhoto.naturalWidth,
      canvasHeight / userPhoto.naturalHeight
    );
    const effectiveScale = baseScale * (transform.scale / 100);
    const offsetScaleX = canvasWidth / (nativeWidth || canvasWidth);
    const offsetScaleY = canvasHeight / (nativeHeight || canvasHeight);

    ctx.save();
    ctx.translate(
      canvasWidth / 2 + transform.x * offsetScaleX,
      canvasHeight / 2 + transform.y * offsetScaleY
    );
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
  const [previewOverlay, setPreviewOverlay] = useState<{
    src: string;
    blobUrl: string;
  } | null>(null);
  const resolvedFrameSrc = frameSrc.trim();
  const overlaySrc =
    previewOverlay && previewOverlay.src === resolvedFrameSrc
      ? previewOverlay.blobUrl
      : resolvedFrameSrc;
  const isDraggingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });
  const activePointerIdRef = useRef<number | null>(null);
  const onFrameStatusChangeRef = useRef(onFrameStatusChange);
  const onFrameDimensionsDetectedRef = useRef(onFrameDimensionsDetected);

  // Keep live interactive canvas near Retina display resolution (<= 900px wide)
  // for crisp downsampling & smooth 60fps dragging, while export renders at full native 2160x2880.
  const previewWidth = Math.min(width, PREVIEW_MAX_WIDTH);
  const previewHeight = Math.max(1, Math.round((height * previewWidth) / (width || 1)));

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

    ctx.clearRect(0, 0, previewWidth, previewHeight);
    renderPhotoToContext(
      ctx,
      userPhoto,
      previewWidth,
      previewHeight,
      width,
      height,
      transform
    );
  }, [canvasRef, height, previewHeight, previewWidth, transform, userPhoto, width]);

  useIsomorphicLayoutEffect(() => {
    drawPhoto();
  }, [drawPhoto]);

  // Load native full-res frame image for 1:1 HD export + build crisp progressive preview overlay
  useEffect(() => {
    let cancelled = false;
    const blobUrlsToRevoke: string[] = [];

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

    const finalizeLoadedFrame = async (img: HTMLImageElement) => {
      if (cancelled) return;
      frameImgRef.current = img;

      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        onFrameDimensionsDetectedRef.current?.({
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
      }

      // Generate progressive anti-aliased preview overlay so 2160x2880 text/halftones stay sharp in ~400px UI
      try {
        const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 2, 2.5) : 2;
        const targetPreviewW = Math.min(PREVIEW_MAX_WIDTH, Math.round(420 * dpr));
        const previewBlob = await buildCrispPreviewBlob(img, targetPreviewW);
        if (!cancelled && previewBlob) {
          const previewUrl = URL.createObjectURL(previewBlob);
          blobUrlsToRevoke.push(previewUrl);
          setPreviewOverlay({ src: resolvedFrameSrc, blobUrl: previewUrl });
        }
      } catch {
        // Gracefully keep direct frame URL if preview canvas fails
      }

      if (!cancelled) {
        onFrameStatusChangeRef.current?.("ready");
      }
    };

    const loadFrame = async () => {
      try {
        const img = await loadImageElement(resolvedFrameSrc, true);
        await finalizeLoadedFrame(img);
        return;
      } catch {
        if (resolvedFrameSrc.startsWith("http://") || resolvedFrameSrc.startsWith("https://")) {
          try {
            const response = await fetch(resolvedFrameSrc, { mode: "cors" });
            if (!response.ok) throw new Error("Frame fetch failed");
            const blob = await response.blob();
            const fetchedBlobUrl = URL.createObjectURL(blob);
            blobUrlsToRevoke.push(fetchedBlobUrl);
            const img = await loadImageElement(fetchedBlobUrl, false);
            if (!cancelled) {
              setPreviewOverlay({ src: resolvedFrameSrc, blobUrl: fetchedBlobUrl });
            }
            await finalizeLoadedFrame(img);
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
      for (const url of blobUrlsToRevoke) {
        URL.revokeObjectURL(url);
      }
    };
  }, [resolvedFrameSrc]);

  // Expose full-resolution lossless PNG compositor (direct userPhoto + native 2160x2880 frame -> Blob)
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

      // Solid white backing prevents dark/transparent gaps behind semi-transparent frame elements
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, exportWidth, exportHeight);

      // Draw original full-res user photo directly (no double-resampling)
      renderPhotoToContext(
        ctx,
        userPhoto,
        exportWidth,
        exportHeight,
        width,
        height,
        transform
      );

      // Draw full-res 2160x2880 frame PNG 1:1 on top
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

    // Convert display pixels directly into native (2160x2880) transform space
    const ratioX = width / (canvas.clientWidth || width);
    const ratioY = height / (canvas.clientHeight || height);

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
      className="relative w-full max-w-[400px] mx-auto rounded-[14px] overflow-hidden border border-[#E3E3E3] shadow-sm bg-white"
      style={{
        aspectRatio: `${width} / ${height}`,
      }}
    >
      <canvas
        ref={canvasRef}
        width={previewWidth}
        height={previewHeight}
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
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-contain"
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
