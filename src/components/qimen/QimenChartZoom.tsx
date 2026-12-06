"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import "./QimenChartZoom.css";

const CHART_WIDTH = 1024;
const MAX_ZOOM = 2.5;

export function QimenChartZoom({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [availableWidth, setAvailableWidth] = useState(0);
  const [selectedZoom, setSelectedZoom] = useState<number | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setAvailableWidth(entry.contentRect.width);
    });
    observer.observe(root);
    setAvailableWidth(root.clientWidth);
    return () => observer.disconnect();
  }, []);

  const fitZoom = availableWidth ? Math.min(1, availableWidth / CHART_WIDTH) : 1;
  const zoom = Math.max(fitZoom, selectedZoom ?? fitZoom);
  const zoomed = zoom > fitZoom + 0.01;

  return (
    <div className="qimen-chart-zoom" ref={rootRef}>
      {availableWidth > 0 && <div className="qimen-chart-zoom-controls" role="group" aria-label="Chart zoom">
        <span className="qimen-chart-zoom-level">{Math.round(zoom * 100)}%</span>
        <button type="button" aria-label="Zoom out" disabled={!zoomed} onClick={() => {
          const next = zoom / 1.4;
          setSelectedZoom(next <= fitZoom + 0.01 ? null : next);
        }}>−</button>
        <button type="button" aria-label="Zoom in" disabled={zoom >= MAX_ZOOM} onClick={() => setSelectedZoom(Math.min(MAX_ZOOM, zoom * 1.4))}>+</button>
        <button type="button" disabled={!zoomed} onClick={() => setSelectedZoom(null)}>Fit</button>
      </div>}
      <div className={`qimen-chart-zoom-viewport${zoomed ? " qimen-chart-zoom-viewport-expanded" : ""}`} aria-label="Qimen chart; scroll to pan when zoomed" tabIndex={zoomed ? 0 : -1} style={{ display: availableWidth > 0 ? undefined : "none" }}>
        <div className="qimen-chart-zoom-content" style={{ width: CHART_WIDTH, zoom }}>
          {children}
        </div>
      </div>
    </div>
  );
}
