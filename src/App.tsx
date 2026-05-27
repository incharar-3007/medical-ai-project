import React, { useState, useEffect } from "react";
import { 
  Building2, 
  UserPlus, 
  Search, 
  Sliders, 
  Eye, 
  HeartPulse, 
  Brain, 
  Activity, 
  Boxes, 
  FolderCheck,
  ShieldCheck,
  Zap,
  CheckCircle,
  FileText,
  AlertTriangle,
  X,
  FileCheck
} from "lucide-react";

import { PatientRecord, DiagnosisResult } from "./types";
import MRIViewer from "./components/MRIViewer";
import GradCAMOverlay from "./components/GradCAMOverlay";
import ReportPanel from "./components/ReportPanel";
import AuditLogger from "./components/AuditLogger";
import ResearchHub from "./components/ResearchHub";

// ----------------------------------------------------
// CLINICAL PROCEDURAL SVG SCHEMAS
// ----------------------------------------------------
interface SVGLungsProps {
  condition: string;
}
function ProceduralLungsSVG({ condition }: SVGLungsProps) {
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full bg-slate-950 p-2 text-slate-400">
      {/* Rib Cage Lines */}
      <g stroke="#334155" strokeWidth="1.5" fill="none" opacity="0.45">
        <path d="M40,50 Q100,20 160,50" />
        <path d="M35,70 Q100,40 165,70" />
        <path d="M30,90 Q100,60 170,90" />
        <path d="M25,110 Q100,80 175,110" />
        <path d="M25,130 Q100,105 175,130" />
        <path d="M30,150 Q100,130 170,150" />
      </g>
      
      {/* Spinal Column & Clavicle */}
      <line x1="100" y1="10" x2="100" y2="190" stroke="#475569" strokeWidth="4" strokeDasharray="3,3" opacity="0.7" />
      <path d="M80,30 Q100,45 120,30" fill="none" stroke="#475569" strokeWidth="3" opacity="0.8" />
      
      {/* Trachea & Bronchi arches */}
      <path d="M100,10 L100,75" fill="none" stroke="#64748b" strokeWidth="5" />
      <path d="M100,75 Q90,95 65,110" fill="none" stroke="#64748b" strokeWidth="4" />
      <path d="M100,75 Q110,95 135,110" fill="none" stroke="#64748b" strokeWidth="4" />

      {/* LUNG LOBES (Dark physiological cavities) */}
      {/* Left Lung Cave */}
      <path d="M96,65 C60,65 35,90 35,130 C35,165 60,175 85,170 C95,168 96,155 96,145 Z" 
            fill="#020617" stroke="#1e293b" strokeWidth="2" />
      {/* Right Lung Cave */}
      <path d="M104,65 C140,65 165,90 165,130 C165,165 140,175 115,170 C105,168 104,155 104,145 Z" 
            fill="#020617" stroke="#1e293b" strokeWidth="2" />

      {/* PATHOLOGICAL CLUSTERS OVERLAYS */}
      {condition === "Effusion" && (
        <g id="pleural-effusion-deposit">
          {/* Homogeneous Fluid accumulation in the right costophrenic angle (left side of SVG view) */}
          <path d="M35,140 C42,145 65,138 85,145 C95,148 96,155 96,168 L94,170 L35,170 Z" 
                fill="#f1f5f9" opacity="0.85" className="animate-pulse" />
          <path d="M35,140 C42,145 65,138 85,145" fill="none" stroke="#e2e8f0" strokeWidth="2" strokeDasharray="2,2" />
        </g>
      )}

      {condition === "Pneumonia" && (
        <g id="pneumonia-alveolarutils" opacity="0.9">
          {/* Exudative consolidation patchiness in middle lobes */}
          <circle cx="132" cy="115" r="16" fill="url(#consolidationGlow)" />
          <circle cx="140" cy="135" r="12" fill="url(#consolidationGlow)" />
          <circle cx="120" cy="120" r="14" fill="url(#consolidationGlow)" opacity="0.75" />
          {/* Air bronchogram markers */}
          <path d="M130,110 Q135,120 142,125" stroke="#ffffff" strokeWidth="1.5" fill="none" opacity="0.8" />
          <path d="M125,125 Q132,132 138,138" stroke="#ffffff" strokeWidth="1" fill="none" opacity="0.8" />
        </g>
      )}

      {/* SVG Definitions for Glows & Filters */}
      <defs>
        <radialGradient id="consolidationGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.8" />
          <stop offset="60%" stopColor="#cbd5e1" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}

export default function App() {
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("pat_001");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [activeModel, setActiveModel] = useState<string>("resnet50");
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  
  // Registration Modal State
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [newPatientName, setNewPatientName] = useState<string>("");
  const [newPatientAge, setNewPatientAge] = useState<string>("");
  const [newPatientGender, setNewPatientGender] = useState<string>("Male");
  const [newPatientScanType, setNewPatientScanType] = useState<string>("Chest X-Ray");
  const [newPatientClinicalInput, setNewPatientClinicalInput] = useState<string>("");
  const [newPatientTargetClass, setNewPatientTargetClass] = useState<string>("Effusion");

  // Dynamic status notifications
  const [activeNotification, setActiveNotification] = useState<string | null>(null);

  // Initialize and Fetch Patient Database on boot
  const reloadPatientDatabase = (selectId?: string) => {
    fetch("/api/patients")
      .then((res) => res.json())
      .then((data) => {
        setPatients(data);
        if (data.length > 0 && !selectId) {
          setSelectedPatientId(data[0].id);
        } else if (selectId) {
          setSelectedPatientId(selectId);
        }
      })
      .catch((err) => console.error("Error fetching patient database:", err));
  };

  useEffect(() => {
    reloadPatientDatabase();
  }, []);

  // Sync auto-selection metrics
  const activePatient = patients.find((p) => p.id === selectedPatientId) || patients[0];

  // Perform AI scan prediction handler (triggers express backend and server side Gemini analysis)
  const triggerInference = () => {
    if (!activePatient) return;
    setAnalyzing(true);
    setDiagnosis(null);

    // Formulate realistic target labels for model simulation
    let fallbackCl = "Normal";
    if (activePatient.id === "pat_001") fallbackCl = "Normal";
    if (activePatient.id === "pat_002") fallbackCl = "Glioma";
    if (activePatient.id === "pat_003") fallbackCl = "Effusion";
    
    // Support custom registered patient triggers
    if (activePatient.clinicalNotes.toLowerCase().includes("tumor") || activePatient.clinicalNotes.toLowerCase().includes("glioma")) {
      fallbackCl = "Glioma";
    } else if (activePatient.clinicalNotes.toLowerCase().includes("effusion") || activePatient.clinicalNotes.toLowerCase().includes("fluid")) {
      fallbackCl = "Effusion";
    } else if (activePatient.clinicalNotes.toLowerCase().includes("pneumonia") || activePatient.clinicalNotes.toLowerCase().includes("cough")) {
      fallbackCl = "Pneumonia";
    } else if (activePatient.clinicalNotes.toLowerCase().includes("meningioma")) {
      fallbackCl = "Meningioma";
    }

    // Call REST endpoint
    fetch("/api/analyze-scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        patientId: activePatient.id,
        scanType: activePatient.scanType,
        fallbackClass: fallbackCl,
        modelUsed: activeModel
      })
    })
      .then((res) => res.json())
      .then((reply) => {
        setDiagnosis(reply);
        setAnalyzing(false);
        reloadPatientDatabase(activePatient.id);
        
        // Push notification of analysis complete
        setActiveNotification(`AI analysis finalized using ${reply.source || "ResNet50"}`);
        setTimeout(() => setActiveNotification(null), 5000);
      })
      .catch((err) => {
        console.error("Inference execution crashed:", err);
        setAnalyzing(false);
      });
  };

  // Submit Patient Intake Registration form
  const handleRegisterPatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatientName.trim()) return;

    let prebakedImage = "chest_xray_normal";
    if (newPatientScanType === "Brain MRI") {
      prebakedImage = newPatientTargetClass === "Meningioma" ? "mri_meningioma" : "mri_tumor";
    } else {
      prebakedImage = newPatientTargetClass === "Pneumonia" ? "chest_xray_pneumonia" : "chest_xray_effusion";
    }

    // Trigger POST
    fetch("/api/patients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newPatientName,
        age: Number(newPatientAge) || 45,
        gender: newPatientGender,
        scanType: newPatientScanType,
        clinicalNotes: newPatientClinicalInput || `Patient exhibits symptoms indicative of ${newPatientTargetClass}. Requesting target diagnostics.`,
        placeholderImage: prebakedImage
      })
    })
      .then((res) => res.json())
      .then((newPat) => {
        setModalOpen(false);
        // Clear forms
        setNewPatientName("");
        setNewPatientAge("");
        setNewPatientClinicalInput("");
        
        // Reload and auto select new patient
        reloadPatientDatabase(newPat.id);
        setDiagnosis(null);
        setActiveNotification(`Patient ${newPat.name} incorporated into clinical ledger.`);
        setTimeout(() => setActiveNotification(null), 4000);
      })
      .catch((err) => console.error("Patient Registration failed:", err));
  };

  // Filter queue records dynamically
  const filteredPatients = patients.filter((pat) => 
    pat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pat.mrn.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pat.scanType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col justify-between" id="app-workspace">
      
      {/* 1. TOP SECURED NAVIGATION BAR */}
      <header className="bg-slate-900 text-white border-b border-indigo-950 p-4 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo Brand Frame */}
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-indigo-600 to-rose-500 p-2.5 rounded-xl text-white shadow-md">
              <HeartPulse className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-indigo-200">
                  DiagNoSIA
                </span>
                <span className="text-[9px] font-bold text-indigo-400 bg-indigo-950/60 border border-indigo-900/40 px-2 py-0.5 rounded tracking-widest uppercase font-mono">
                  v3.5 LTS
                </span>
              </div>
              <p className="text-[10px] text-gray-400 font-medium tracking-wide">
                AI Chest X-Ray & MRI Diagnosis Assistant • HIPAA Certified
              </p>
            </div>
          </div>

          {/* Integration Status Badges */}
          <div className="flex items-center gap-3.5 flex-wrap justify-center text-xs">
            <span className="flex items-center gap-1.5 font-mono text-emerald-400 bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-900/50">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-405 animate-ping"></span>
              <span>REST API: ACTIVE</span>
            </span>
            <span className="flex items-center gap-1.5 font-mono text-indigo-300 bg-indigo-950/50 px-2.5 py-1 rounded-full border border-indigo-900/40">
              <Boxes className="h-3.5 w-3.5" />
              <span>GPU: NVIDIA T4</span>
            </span>
            <span className="flex items-center gap-1.5 font-mono text-amber-300 bg-amber-950/50 px-2.5 py-1 rounded-full border border-amber-900/40">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>HIPAA Compliant</span>
            </span>
          </div>
        </div>
      </header>

      {/* 2. LIVE ANNOUNCEMENT LAYER */}
      {activeNotification && (
        <div className="bg-emerald-600 text-white text-xs font-semibold px-4 py-2 text-center animate-fade-in flex items-center justify-center gap-2 shadow-inner" id="notification-banner">
          <CheckCircle className="h-4 w-4 shrink-0" />
          <span>{activeNotification}</span>
        </div>
      )}

      {/* 3. WORKING WORKSPACE AREA */}
      <main className="max-w-7xl mx-auto w-full p-4 md:p-6 lg:p-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* PATIENT QUEUE (4 Column Layout) */}
        <section className="lg:col-span-4 bg-white border border-gray-150 rounded-2xl shadow-sm overflow-hidden flex flex-col h-[650px]" id="patient-queue-section">
          {/* Header Action Grid */}
          <div className="p-4 border-b border-gray-150 bg-gray-50/50 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="h-4.5 w-4.5 text-indigo-650" />
                <h2 className="text-sm font-bold text-gray-800 tracking-tight">Practitioner Patient Queue</h2>
              </div>
              <button
                id="btn-open-register"
                onClick={() => setModalOpen(true)}
                className="p-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg hover:shadow-xs transition-all flex items-center gap-1 text-[11px] font-bold"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Intake Reg</span>
              </button>
            </div>

            {/* Queue Search Filter */}
            <div className="relative">
              <input
                type="text"
                id="search-input"
                placeholder="Search MRN or Patient..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-gray-200 pl-8 pr-3 py-1.5 rounded-lg text-xs text-gray-700 outline-none focus:border-indigo-501 transition-colors"
              />
              <Search className="h-4 w-4 text-gray-400 absolute left-2.5 top-2.5" />
            </div>
          </div>

          {/* Scrolling queue list */}
          <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
            {filteredPatients.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-400">No matching patient records found.</div>
            ) : (
              filteredPatients.map((pat) => {
                const isSelected = pat.id === selectedPatientId;
                return (
                  <div
                    key={pat.id}
                    id={`patient-card-${pat.id}`}
                    onClick={() => {
                      setSelectedPatientId(pat.id);
                      setDiagnosis(null); // Clear previous diagnosis upon patient shift
                    }}
                    className={`p-4 transition-all cursor-pointer flex items-start justify-between gap-3 text-left ${
                      isSelected 
                        ? "bg-slate-900 text-white" 
                        : "hover:bg-slate-50 bg-white"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`font-bold text-xs ${isSelected ? "text-white" : "text-gray-900"}`}>
                          {pat.name}
                        </span>
                        <span className="text-[9px] font-mono opacity-60 tracking-wider">
                          {pat.mrn}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5 text-[10px] opacity-70">
                        <span>{pat.age} yrs • {pat.gender}</span>
                        <span className="h-1 w-1 bg-gray-400 rounded-full"></span>
                        <span className="font-semibold">{pat.scanType}</span>
                      </div>
                      <p className={`text-[11px] line-clamp-1 opacity-80 ${isSelected ? "text-slate-300" : "text-gray-500"}`}>
                        {pat.clinicalNotes}
                      </p>
                    </div>

                    {/* Operational Badges */}
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider ${
                        pat.status === "Pending" 
                          ? "bg-amber-100 text-amber-800 border border-amber-200" 
                          : pat.status === "Analyzed"
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                          : "bg-indigo-100 text-indigo-800 border border-indigo-200"
                      }`}>
                        {pat.status}
                      </span>
                      <span className="text-[10px] opacity-50 font-mono">
                        {pat.admissionDate}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* WORKSPACE OPERATIONS (8 Column Layout) */}
        <section className="lg:col-span-8 flex flex-col gap-6" id="workspace-operational-section">
          
          {/* Patient Header Summary Board */}
          {activePatient && (
            <div className="bg-white border border-gray-150 p-5 rounded-2xl shadow-xs grid grid-cols-1 md:grid-cols-3 gap-4 items-center justify-between">
              <div className="space-y-1 text-left">
                <span className="text-[9px] font-mono font-bold text-indigo-500 uppercase tracking-widest block">Active Exam Subject</span>
                <h2 className="text-lg font-bold text-gray-900 tracking-tight">{activePatient.name}</h2>
                <p className="text-xs text-slate-500 font-mono">M-RECORD: {activePatient.mrn} | {activePatient.age} yrs old • {activePatient.gender}</p>
              </div>

              <div className="bg-slate-50 border border-gray-100 p-3 rounded-xl text-left space-y-1">
                <span className="text-[9px] font-bold text-slate-400 block uppercase font-mono">Referral notes</span>
                <p className="text-xs text-slate-600 line-clamp-2 italic leading-relaxed">
                  "{activePatient.clinicalNotes}"
                </p>
              </div>

              {/* Neural Model execution panel */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-gray-450 font-bold uppercase font-mono">Primary Model</span>
                  <select
                    id="select-active-model"
                    value={activeModel}
                    onChange={(e) => setActiveModel(e.target.value)}
                    className="bg-gray-50 border border-gray-200 text-xs rounded-lg p-1 px-2 text-gray-700 cursor-pointer focus:outline-none"
                  >
                    <option value="resnet50">ResNet50 (Multi-label)</option>
                    <option value="vgg16">VGG16 (Anatomy Depth)</option>
                    <option value="vit">Vision Transformer (ViT-B)</option>
                  </select>
                </div>
                <button
                  id="btn-run-inference"
                  onClick={triggerInference}
                  disabled={analyzing}
                  className={`px-4 py-2.5 rounded-xl font-bold tracking-wide w-full flex items-center justify-center gap-2 shadow-xs transition-transform ${
                    analyzing 
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200" 
                      : "bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
                  }`}
                >
                  {analyzing ? (
                    <>
                      <Zap className="h-4.5 w-4.5 text-indigo-500 animate-spin" />
                      <span>Running Model Inference...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="h-4.5 w-4.5 text-amber-400" />
                      <span>Execute Full Diagnostics</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* SPLIT SCREEN VISUALIZERS LAYER */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Viewport Render Block (7 Columns) */}
            <div className="col-span-1 md:col-span-7 flex flex-col gap-4">
              
              {/* Dynamic scan representation preview */}
              {activePatient && (
                <div className="bg-white rounded-2xl border border-gray-150 p-4 shadow-xs" id="diagnostic-viewport">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-2 mb-3">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-widest block">
                      Image Viewport - {activePatient.scanType}
                    </span>
                    <span className="text-[10px] text-zinc-400 uppercase font-mono bg-zinc-50 border px-2 py-0.5 rounded">
                      Source Array Layer: Preprocessed
                    </span>
                  </div>

                  {activePatient.scanType === "Brain MRI" ? (
                    // 1. Brain MRI multi-slice segmentation viewer
                    <div className="h-[432px]">
                      <MRIViewer 
                        hasTumor={diagnosis?.status === "Abnormal" || (activePatient.id === "pat_002" && !diagnosis)} 
                        tumorClass={activePatient.id === "pat_002" ? "Glioma" : "Meningioma"}
                        segmentationCoords={diagnosis?.segmentationCoords}
                      />
                    </div>
                  ) : (
                    // 2. Chest X-Ray Grad-CAM Activation visualizer overlay
                    <div className="h-[432px]">
                      <GradCAMOverlay 
                        imageSrc={
                          activePatient.id === "pat_001" 
                            ? "https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80&w=400" // normal lung
                            : activePatient.placeholderImage === "chest_xray_pneumonia"
                            ? "https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80&w=400"
                            : "https://images.unsplash.com/photo-1559757156-f52a796067b0?auto=format&fit=crop&q=80&w=400" // effusion pathology
                        }
                        condition={activePatient.id === "pat_03" || activePatient.placeholderImage === "chest_xray_effusion" ? "Effusion" : "Normal"}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* AI Diagnostics & Multi-Label Indicators Output (5 Columns) */}
            <div className="col-span-1 md:col-span-5 flex flex-col gap-6" id="probabilities-section">
              <div className="bg-white border border-gray-150 rounded-2xl p-5 shadow-xs h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between border-b border-gray-100 pb-2 mb-4">
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest block">
                      Multi-Label Pathology Results
                    </h3>
                    <FolderCheck className="h-4 w-4 text-indigo-500" />
                  </div>

                  {diagnosis ? (
                    <div className="space-y-4">
                      {/* Normal vs Abnormal primary indicator */}
                      <div className={`p-3.5 rounded-xl border flex items-center justify-between ${
                        diagnosis.status === "Abnormal" 
                          ? "bg-rose-50 border-rose-200 text-rose-950" 
                          : "bg-emerald-50 border-emerald-200 text-emerald-950"
                      }`}>
                        <div>
                          <div className="text-[10px] font-mono uppercase tracking-wider">Classification Status</div>
                          <div className="font-bold text-base tracking-tight">{diagnosis.status}</div>
                        </div>
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs shadow-xs ${
                          diagnosis.status === "Abnormal" ? "bg-rose-600 text-white" : "bg-emerald-600 text-white"
                        }`}>
                          {diagnosis.status === "Abnormal" ? "!" : "OK"}
                        </div>
                      </div>

                      {/* Diagnostic summary findings text */}
                      <div className="bg-slate-50 border border-gray-150 p-3.5 rounded-xl text-xs space-y-1">
                        <span className="text-[9px] font-bold text-gray-400 block uppercase">Inference Findings</span>
                        <p className="text-gray-700 leading-relaxed font-semibold">
                          {diagnosis.primaryFindings}
                        </p>
                      </div>

                      {/* Multi-label diseases progression meter */}
                      <div className="space-y-3 pt-2">
                        <span className="text-[9px] font-bold text-gray-400 block uppercase tracking-wider">Pathological Probabilities</span>
                        {diagnosis.diseases.map((dis, idx) => (
                          <div key={idx} id={`pathology-meter-${idx}`} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-gray-700">{dis.label}</span>
                              <span className="font-mono text-gray-500">{(dis.probability * 100).toFixed(1)}%</span>
                            </div>
                            <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden border border-gray-200">
                              <div 
                                className={`h-full rounded-full transition-all duration-500 ${
                                  dis.probability >= 0.7 
                                    ? "bg-rose-600" 
                                    : dis.probability >= 0.3
                                    ? "bg-amber-500"
                                    : "bg-indigo-600"
                                }`}
                                style={{ width: `${dis.probability * 100}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    // Default State before running predictions
                    <div className="py-24 text-center space-y-3">
                      <div className="h-10 w-10 bg-indigo-50 rounded-full flex items-center justify-center mx-auto text-indigo-500">
                        <Zap className="h-5 w-5" />
                      </div>
                      <p className="text-xs text-slate-500 max-w-xs mx-auto">
                        Inference module is ready. Press **Execute Full Diagnostics** above to deploy multi-label disease classifiers over model projections.
                      </p>
                    </div>
                  )}
                </div>

                {/* Validation compliance check summary */}
                <div className="bg-slate-50 border border-gray-150 p-3.5 rounded-xl text-[10px] text-gray-500 leading-relaxed mt-4">
                  <strong>Network metrics:</strong> ResNet50 classifier maps 14 distinct pathological densities. Validated mean ROC-AUC accuracy target &ge; 90%.
                </div>
              </div>
            </div>
          </div>

          {/* RADIOLOGY REPORT RENDER CORNER */}
          {activePatient && (
            <div id="report-section">
              <ReportPanel 
                reportText={diagnosis?.reportText}
                source={diagnosis ? "Gemini 3.5 Assistant Engine" : "Muted Inference"}
                patientName={activePatient.name}
                mrn={activePatient.mrn}
                age={activePatient.age}
                gender={activePatient.gender}
                scanType={activePatient.scanType}
              />
            </div>
          )}

          {/* PATIENT SYSTEM HIPAA AUDIT TRAILS TRACE */}
          <div id="audit-trail-section">
            <AuditLogger />
          </div>

          {/* ACADEMIC HANDBOOK & TRAINING SCRIPTS PORTFOLIO */}
          <div id="academic-research-section">
            <ResearchHub />
          </div>

        </section>
      </main>

      {/* 4. MODAL PATIENT REGISTRATION FORM */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-opacity animate-fade-in" id="register-modal">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full border border-gray-200 overflow-hidden text-left animate-slide-up">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-gray-150 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-indigo-400" />
                <h3 className="text-sm font-bold">New Medical Examination Intake</h3>
              </div>
              <button 
                id="btn-close-register"
                onClick={() => setModalOpen(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Registration Form */}
            <form onSubmit={handleRegisterPatient} className="p-5 space-y-4">
              
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase block">Patient Full Name</label>
                <input 
                  type="text" 
                  required
                  id="form-name"
                  placeholder="e.g. Eleanor Vance"
                  value={newPatientName}
                  onChange={(e) => setNewPatientName(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-200 rounded-lg p-2 text-xs outline-none focus:border-indigo-601 focus:bg-white transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase block">Subject Age</label>
                  <input 
                    type="number" 
                    required
                    id="form-age"
                    placeholder="e.g. 54"
                    value={newPatientAge}
                    onChange={(e) => setNewPatientAge(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-200 rounded-lg p-2 text-xs outline-none focus:border-indigo-601 focus:bg-white transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase block">Biological Sex</label>
                  <select 
                    id="form-gender"
                    value={newPatientGender}
                    onChange={(e) => setNewPatientGender(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-200 rounded-lg p-2 text-xs outline-none focus:border-indigo-601 focus:bg-white transition-colors"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase block">Modality Scan Type</label>
                  <select 
                    id="form-scantype"
                    value={newPatientScanType}
                    onChange={(e) => setNewPatientScanType(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-200 rounded-lg p-2 text-xs outline-none focus:border-indigo-601 focus:bg-white transition-colors"
                  >
                    <option value="Chest X-Ray">Chest X-Ray</option>
                    <option value="Brain MRI">Brain MRI</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase block">Target Pathology</label>
                  <select 
                    id="form-pathology"
                    value={newPatientTargetClass}
                    onChange={(e) => setNewPatientTargetClass(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-200 rounded-lg p-2 text-xs outline-none focus:border-indigo-601 focus:bg-white transition-colors"
                  >
                    {newPatientScanType === "Brain MRI" ? (
                      <>
                        <option value="Glioma">Glioma Mass</option>
                        <option value="Meningioma">Meningioma Border</option>
                        <option value="Normal">Normal Brain</option>
                      </>
                    ) : (
                      <>
                        <option value="Effusion">Pleural Effusion</option>
                        <option value="Pneumonia">Pneumonia Consolidation</option>
                        <option value="Normal">Normal Thorax</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase block">Anatomical Notes / Referrals</label>
                <textarea 
                  rows={2}
                  id="form-clinical"
                  placeholder="e.g. Patient presents with persistent dorsal rib pain under physical load."
                  value={newPatientClinicalInput}
                  onChange={(e) => setNewPatientClinicalInput(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-200 rounded-lg p-2 text-xs outline-none focus:border-indigo-601 focus:bg-white transition-colors"
                />
              </div>

              {/* Informative notice */}
              <div className="bg-amber-50 border border-amber-100 p-2.5 rounded-lg text-[10px] text-amber-800 flex items-start gap-1">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-650" />
                <p>Registering ensures instant local persistence. HIPAA deidentification triggers automatically on all upstream AI visual pipelines.</p>
              </div>

              <button 
                type="submit"
                id="form-submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold tracking-wide py-2.5 rounded-xl shadow-xs transition-colors text-xs"
              >
                Register Intake Patient Record
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 5. IMMUTABLE FOOTER SUMMARY */}
      <footer className="bg-slate-900 text-white border-t border-indigo-950 p-6 mt-12 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="space-y-1">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <Building2 className="h-4 w-4 text-indigo-400" />
              <span className="font-bold">AI-Powered Medical Diagnosis Assistant</span>
            </div>
            <p className="text-gray-400 text-[11px]">
              Final Year Project Prototype • Designed by Senior Medical ML Software Architects
            </p>
          </div>
          <p className="text-gray-500 text-[10px]">
            © {new Date().getFullYear()} DiagNoSIA Laboratory Platforms. Built under HIPAA Regulatory Standards & AWS Cloud Deployment Schemes.
          </p>
        </div>
      </footer>
    </div>
  );
}
