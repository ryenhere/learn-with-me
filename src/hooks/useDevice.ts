// ── Adaptive Responsive Intelligence & Device-Aware UI System ──
import { useState, useEffect } from "react";

export type DeviceType = "mobile" | "tablet" | "laptop" | "desktop" | "ultrawide";
export type Orientation = "portrait" | "landscape";
export type PerformanceTier = "low" | "medium" | "high" | "ultra";

export interface DeviceInfo {
  type: DeviceType;
  orientation: Orientation;
  width: number;
  height: number;
  isTouch: boolean;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  performance: PerformanceTier;
  reducedMotion: boolean;
}

function getDeviceType(width: number): DeviceType {
  if (width < 768) return "mobile";
  if (width < 1024) return "tablet";
  if (width < 1440) return "laptop";
  if (width < 1920) return "desktop";
  return "ultrawide";
}

function getOrientation(): Orientation {
  return window.innerWidth > window.innerHeight ? "landscape" : "portrait";
}

function getPerformanceTier(): PerformanceTier {
  // Estimate from hardware concurrency + memory
  const cores = (navigator as any).hardwareConcurrency || 4;
  const memory = (navigator as any).deviceMemory || 4;
  const score = cores + memory;
  if (score >= 16) return "ultra";
  if (score >= 10) return "high";
  if (score >= 6) return "medium";
  return "low";
}

function isTouchDevice(): boolean {
  return "ontouchstart" in window || navigator.maxTouchPoints > 0;
}

function buildDeviceInfo(): DeviceInfo {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const type = getDeviceType(w);
  return {
    type,
    orientation: getOrientation(),
    width: w,
    height: h,
    isTouch: isTouchDevice(),
    isMobile: type === "mobile",
    isTablet: type === "tablet",
    isDesktop: type === "desktop" || type === "ultrawide" || type === "laptop",
    performance: getPerformanceTier(),
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  };
}

export function useDevice(): DeviceInfo {
  const [device, setDevice] = useState<DeviceInfo>(buildDeviceInfo);

  useEffect(() => {
    let frameId: number;
    let prevW = window.innerWidth;
    let prevH = window.innerHeight;

    const handle = () => {
      // Throttle to animation frame for 60fps
      if (frameId) cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (w !== prevW || h !== prevH) {
          prevW = w;
          prevH = h;
          setDevice(buildDeviceInfo());
        }
      });
    };

    window.addEventListener("resize", handle, { passive: true });
    window.addEventListener("orientationchange", handle, { passive: true });
    return () => {
      window.removeEventListener("resize", handle);
      window.removeEventListener("orientationchange", handle);
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, []);

  return device;
}

// ── Breakpoint helpers ──
export function useBreakpoint() {
  const d = useDevice();
  return {
    sm: d.width >= 640,
    md: d.width >= 768,
    lg: d.width >= 1024,
    xl: d.width >= 1280,
    xxl: d.width >= 1536,
    device: d,
  };
}
