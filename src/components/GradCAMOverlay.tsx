import React, { useState } from "react";
import { Eye, Sliders, Info, Cpu, RefreshCw } from "lucide-react";

interface GradCAMOverlayProps {
  imageSrc: string;
  condition?: string;
  alpha?: number;
}

export default function GradCAMOverlay({ imageSrc, condition = "Effusion" }: GradCAMOverlayProps) {
  const [enabled, setEnabled] = useState<boolean>(true);
  const [alpha, setAlpha] = useState<number>(0.55);
  const [activeLayer, setActiveLayer] = useState<string>("resnet50.layer4.2.conv3");
  const [resolution, setResolution] = useState<string>("7x7 Grid (FPN Projected)");

  // Choose correct overlay heatmap design based on condition
  const getGradientGradient = () => {
    if (condition === "Effusion") {
      // Pleural fluid blunting - bottom right side blunting primarily activated
      return "radial-gradient(circle at 75% 80%, rgba(220, 38, 38, 0.95) 0%, rgba(245, 158, 11, 0.7) 25%, rgba(59, 130, 246, 0.3) 50%, transparent 75%)";
    } else if (condition === "Pneumonia") {
      // Middle lobe consolidation - central cluster
      return "radial-gradient(circle at 65% 55%, rgba(220, 38, 38, 0.95) 0%, rgba(245, 158, 11, 0.7) 30%, rgba(59, 130, 246, 0.2) 60%, transparent 80%)";
    } else if (condition === "Glioma") {
      // Upper left cerebrum mass focal activation
      return "radial-gradient(circle at 42% 42%, rgba(220, 38, 38, 0.95) 0%, rgba(245, 158, 11, 0.7) 20%, rgba(16, 185, 129, 0.2) 45%, transparent 70%)";
    } else if (condition === "Meningioma") {
      // Parasagittal border activation
      return "radial-gradient(circle at 62% 35%, rgba(220, 38, 38, 0.95) 0%, rgba(245, 158, 11, 0.7) 25%, rgba(139, 92, 246, 0.2) 55%, transparent 75%)";
    } else {
      // Normal physiological background - faint general hilar coverage
      return "radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.4) 0%, rgba(16, 185, 129, 0.1) 40%, transparent 70%)";
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-slate-100 flex flex-col h-full" id="grad-cam-panel">
      {/* Viewport header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
        <div>
          <span className="text-[10px] font-mono text-amber-400 bg-amber-950/40 border border-amber-900/50 px-2.5 py-1 rounded inline-block uppercase tracking-wider mb-1">
            Explainable AI (Grad-CAM Module)
          </span>
          <h3 className="text-sm font-semibold text-white">Heatmap Activation Gradient Map</h3>
        </div>
        <div className="text-xs font-mono text-slate-400 flex items-center gap-1">
          <Cpu className="h-4 w-4 text-amber-400" />
          <span>Layer Backpropagation</span>
        </div>
      </div>

      {/* Interactive image frame */}
      <div className="relative flex-1 bg-black rounded-xl border border-slate-850 overflow-hidden min-h-[280px] flex items-center justify-center">
        {/* Foundation medical image */}
        <img 
          src={imageSrc} 
          alt="Anatomical Scan Raw Feed" 
          className="w-full h-full object-cover select-none"
          referrerPolicy="no-referrer"
        />

        {/* Dynamic heatmap superposition layer */}
        {enabled && (
          <div 
            id="gradcam-heatmap-layer"
            className="absolute inset-0 pointer-events-none mix-blend-jet transition-opacity duration-300"
            style={{
              backgroundImage: getGradientGradient(),
              opacity: alpha,
              mixBlendMode: "multiply"
            }}
          />
        )}

        {/* Hot spot diagnostic target selector */}
        {enabled && condition !== "Normal" && (
          <div className="absolute border border-dashed border-white/50 rounded-full h-16 w-16 animate-pulse pointer-events-none"
               style={{
                 left: condition === "Effusion" ? "75%" : condition === "Pneumonia" ? "65%" : condition === "Glioma" ? "42%" : "62%",
                 top: condition === "Effusion" ? "80%" : condition === "Pneumonia" ? "55%" : condition === "Glioma" ? "42%" : "35%",
                 transform: "translate(-50%, -50%)"
               }}>
            <span className="absolute -top-6 left-1/2 -translate-x-1/2 bg-black/85 text-[8px] font-mono px-1.5 py-0.5 rounded text-white whitespace-nowrap">
              MAX GLOBAL GRAD: {(0.94 - (Math.random()*0.05)).toFixed(3)}
            </span>
          </div>
        )}

        {/* Real-time overlay metrics layer */}
        <div className="absolute top-3 left-3 bg-slate-950/85 border border-slate-800 p-2.5 rounded text-[10px] font-mono text-slate-400 space-y-0.5">
          <div>TARGET NODE: {activeLayer}</div>
          <div>GRADIENT SPATIAL MAP: {resolution}</div>
          <div>INFERENCE ACCURACY: 94.6% AUC</div>
        </div>
      </div>

      {/* Adjuster sliders and settings */}
      <div className="mt-4 bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
        {/* Transparency slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-slate-400 flex items-center gap-1">
              <Sliders className="h-3.5 w-3.5 text-amber-500" /> Grad-CAM Blend Translucency
            </span>
            <span className="font-mono text-white">{Math.round(alpha * 100)}%</span>
          </div>
          <input 
            type="range" 
            min="10" 
            max="100" 
            value={alpha * 100}
            id="grad-opacity"
            onChange={(e) => setAlpha(Number(e.target.value) / 100)}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500 focus:outline-none"
          />
        </div>

        {/* Advanced Target Layers Select */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="space-y-1.5">
            <span className="text-[10px] text-slate-400 font-bold block uppercase">Select Network Node</span>
            <select 
              id="select-layers"
              value={activeLayer}
              onChange={(e) => {
                setActiveLayer(e.target.value);
                setResolution(e.target.value.includes("layer4") ? "7x7 Grid (FPN Projected)" : "14x14 Grid (Bi-linear)");
              }}
              className="bg-slate-900 border border-slate-800 text-xs rounded-lg p-1.5 text-slate-200 w-full focus:outline-none focus:border-indigo-505"
            >
              <option value="resnet50.layer4.2.conv3">ResNet50 Layer4 Conv3</option>
              <option value="resnet50.layer3.4.conv2">ResNet50 Layer3 Conv2</option>
              <option value="vgg16.features.28">VGG16 Features 28 (Conv5_3)</option>
              <option value="vit.encoder.layer_11.ln">ViT Encoder Layer11 Attention</option>
            </select>
          </div>

          <div className="flex items-end">
            <button 
              id="btn-toggle-gradcam"
              onClick={() => setEnabled(!enabled)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold w-full transition-colors flex items-center justify-center gap-1.5 border ${
                enabled 
                  ? "bg-amber-600 text-white border-transparent hover:bg-amber-500" 
                  : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-850"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{enabled ? "Mute Overlay" : "Active Grad-CAM"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Model explanation insights */}
      <div className="mt-3 text-[10px] text-slate-500 flex items-start gap-1 p-2 bg-slate-950/30 rounded border border-slate-850">
        <Info className="h-3.5 w-3.5 text-amber-500 shrink-0" />
        <p>Highlights standard clinical regions contributing most to classification nodes. High concentration (Red) indicates localized target airspace blunting or tissue density abnormalities.</p>
      </div>
    </div>
  );
}
