import React, { useState } from "react";
import { Sliders, Activity, Focus, Shield, AlertTriangle } from "lucide-react";

interface MRIViewerProps {
  hasTumor: boolean;
  tumorClass?: "Glioma" | "Meningioma" | "Normal";
  segmentationCoords?: Array<{ x: number; y: number; r: number; label: string }>;
}

export default function MRIViewer({ hasTumor, tumorClass = "Glioma", segmentationCoords }: MRIViewerProps) {
  const [sliceIndex, setSliceIndex] = useState<number>(12); // Slice 1 to 24
  const [showMask, setShowMask] = useState<boolean>(true);
  const [maskOpacity, setMaskOpacity] = useState<number>(0.6);
  const [windowCenter, setWindowCenter] = useState<number>(40); // Hounsfield units
  const [windowWidth, setWindowWidth] = useState<number>(80);

  // Derive coordinates based on slice index - closer to middle slice (12) has larger tumor radius
  const maxRadius = segmentationCoords && segmentationCoords[0] ? segmentationCoords[0].r : 14;
  const tumorX = segmentationCoords && segmentationCoords[0] ? segmentationCoords[0].x : 45;
  const tumorY = segmentationCoords && segmentationCoords[0] ? segmentationCoords[0].y : 40;
  
  // Slices 8 to 18 have the tumor visible in standard axial view
  const isSliceVisible = sliceIndex >= 7 && sliceIndex <= 19;
  const currentRadius = isSliceVisible 
    ? Math.max(0, maxRadius * (1 - Math.abs(sliceIndex - 12) / 8))
    : 0;

  // Render a simulated brain scan cross-section using pure styling / canvas
  return (
    <div className="bg-slate-900 text-slate-100 p-5 rounded-2xl border border-slate-800 shadow-md flex flex-col h-full" id="mri-viewer">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
        <div>
          <span className="text-[10px] font-mono text-indigo-400 bg-indigo-950/40 border border-indigo-900/50 px-2.5 py-1 rounded inline-block uppercase tracking-wider mb-1">
            Segmenter Viewport (Mask R-CNN Engine)
          </span>
          <h3 className="text-sm font-semibold text-white">Interactive Slice Segmentation Visualizer</h3>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
          <Activity className="h-4.5 w-4.5 text-emerald-400 animate-pulse" />
          <span>Active Patient Stream</span>
        </div>
      </div>

      {/* Main Viewport Container */}
      <div className="relative flex-1 bg-black rounded-lg border border-slate-800 overflow-hidden flex items-center justify-center min-h-[280px]">
        {/* Brain Background outline simulation */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {/* Simulated head skull boundary */}
          <div className="w-64 h-64 rounded-full border-4 border-slate-800/60 flex items-center justify-center opacity-85 transition-all duration-300"
               style={{
                 transform: `scale(${0.9 + (sliceIndex / 150)})`,
                 filter: `contrast(${windowWidth / 40}) brightness(${windowCenter / 45})`
               }}>
            {/* Ventricles / standard brain lobes representation */}
            <div className="w-48 h-56 bg-slate-900/50 rounded-[45%] relative border border-slate-700/30 flex items-center justify-center">
              {/* Left & Right Hemisphere split */}
              <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-slate-800/40"></div>
              
              {/* Ventrical Butterfly patterns */}
              <div className="absolute top-[35%] left-[28%] w-10 h-16 bg-slate-950 rounded-full border border-slate-800/50 transform rotate-12 opacity-80"></div>
              <div className="absolute top-[35%] right-[28%] w-10 h-16 bg-slate-950 rounded-full border border-slate-800/50 transform -rotate-12 opacity-80"></div>
              
              {/* Baseline grey-white matter lobes gradient */}
              <div className="w-36 h-36 rounded-full border border-slate-850/40 opacity-50 bg-gradient-to-tr from-slate-950 via-slate-900 to-slate-950"></div>
            </div>
          </div>
        </div>

        {/* Tumor Mask overlay if slice shows it using Mask R-CNN predictor */}
        {hasTumor && isSliceVisible && showMask && (
          <div 
            id="tumor-mask-overlay"
            className="absolute bg-rose-500/40 border-2 border-rose-500 rounded-full flex items-center justify-center transition-all duration-200"
            style={{
              left: `${tumorX}%`,
              top: `${tumorY}%`,
              width: `${currentRadius * 5.5}px`,
              height: `${currentRadius * 5.5}px`,
              opacity: maskOpacity,
              boxShadow: "0 0 16px rgba(239, 68, 68, 0.75)",
              transform: "translate(-50%, -50%)"
            }}
          >
            {/* Pulsing focal outline */}
            <span className="absolute inset-0 border border-white rounded-full animate-ping opacity-60"></span>
            <span className="absolute bg-white h-1.5 w-1.5 rounded-full"></span>
          </div>
        )}

        {/* Label Tag Overlay */}
        {hasTumor && isSliceVisible && showMask && (
          <div className="absolute px-2.5 py-1 rounded bg-rose-950/90 border border-rose-500/80 text-[10px] font-mono font-bold text-rose-300 shadow-xl pointer-events-none"
               style={{
                 left: `${tumorX}%`,
                 top: `${tumorY - 14}%`,
                 transform: "translateX(-50%)"
               }}>
            {tumorClass} - Slice {sliceIndex} (M-RCNN: 97.4%)
          </div>
        )}

        {/* HUD clinical details panel */}
        <div className="absolute bottom-3 left-3 bg-slate-950/85 border border-slate-800 p-2.5 rounded text-[10px] font-mono text-slate-400 space-y-0.5">
          <div>SCAN MODE: Axial Brain T2-FLAIR</div>
          <div>SLICE: {sliceIndex} / 24</div>
          <div>MRI RESOLUTION: 512 x 512 DICOM</div>
          <div>M-RCNN MASK: {hasTumor && isSliceVisible && showMask ? "ACTIVE DETECTED" : "NONE DETECTED"}</div>
        </div>

        <div className="absolute top-3 right-3 bg-indigo-950/50 border border-indigo-900/40 px-2 py-1 rounded text-[10px] font-mono text-indigo-300">
          DICE COEFFICIENT: <span className="text-emerald-400 font-bold">{hasTumor ? "0.963" : "1.00"}</span>
        </div>
      </div>

      {/* Controller Parameters Grid */}
      <div className="mt-4 bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
        {/* Slice Navigation Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-slate-400 flex items-center gap-1 font-semibold">
              <Focus className="h-3.5 w-3.5 text-indigo-400" /> Axial Scan Depth Navigator
            </span>
            <span className="font-mono text-white">Slice {sliceIndex} of 24</span>
          </div>
          <input 
            type="range" 
            min="1" 
            max="24"
            id="slice-slider"
            value={sliceIndex}
            onChange={(e) => setSliceIndex(Number(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4 pt-1">
          {/* Mask Opacity Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-400">Mask Visibility Opacity</span>
              <span className="font-mono text-slate-250">{Math.round(maskOpacity * 100)}%</span>
            </div>
            <input 
              type="range" 
              min="10" 
              max="100"
              id="opacity-slider"
              value={maskOpacity * 100}
              onChange={(e) => setMaskOpacity(Number(e.target.value) / 100)}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none"
              disabled={!hasTumor}
            />
          </div>

          {/* Mask Visibility Button */}
          <div className="flex items-center justify-end">
            <button 
              id="btn-toggle-mask"
              onClick={() => setShowMask(!showMask)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold w-full transition-colors flex items-center justify-center gap-1.5 border ${
                showMask 
                  ? "bg-indigo-600 text-white border-transparent hover:bg-indigo-500" 
                  : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-850"
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              <span>{showMask ? "Hide Tumor Mask" : "Show Tumor Mask"}</span>
            </button>
          </div>
        </div>

        {/* Window Width & Center sliders for authentic DICOM windowing */}
        <div className="grid grid-cols-2 gap-4 border-t border-slate-850 pt-2.5">
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>Window Level (HU)</span>
              <span className="font-mono text-slate-400">{windowCenter}</span>
            </div>
            <input 
              type="range" 
              min="20" 
              max="100" 
              value={windowCenter} 
              id="wc-slider"
              onChange={(e) => setWindowCenter(Number(e.target.value))}
              className="w-full h-1 bg-slate-850 rounded accent-slate-500"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>Window Width (HU)</span>
              <span className="font-mono text-slate-400">{windowWidth}</span>
            </div>
            <input 
              type="range" 
              min="40" 
              max="200" 
              value={windowWidth} 
              id="ww-slider"
              onChange={(e) => setWindowWidth(Number(e.target.value))}
              className="w-full h-1 bg-slate-850 rounded accent-slate-500"
            />
          </div>
        </div>
      </div>
      
      {/* HIPAA / DICOM compliance warnings */}
      <div className="mt-3 text-[10px] text-slate-500 flex items-start gap-1 p-2 bg-slate-950/30 rounded border border-slate-850">
        <AlertTriangle className="h-3.5 w-3.5 text-amber-500/80 shrink-0" />
        <p>Preloaded brain sequences are parsed correctly. For HIPAA clearance, verify complete patient de-identification hash before pushing records to public storage.</p>
      </div>
    </div>
  );
}
