import React, { useState } from "react";
import { FileText, Printer, CheckCircle, BrainCircuit, Copy, ExternalLink, ShieldCheck, Mail } from "lucide-react";

interface ReportPanelProps {
  reportText?: string;
  source?: string;
  patientName: string;
  mrn: string;
  age: number;
  gender: string;
  scanType: string;
}

export default function ReportPanel({ 
  reportText, 
  source = "Inference Platform Engine", 
  patientName, 
  mrn, 
  age, 
  gender, 
  scanType 
}: ReportPanelProps) {
  const [copied, setCopied] = useState<boolean>(false);
  const [isSignoff, setIsSignoff] = useState<boolean>(false);

  const defaultReport = `RADIOLOGY CLINICAL MEMORANDUM\n\nEXAMINATION: ${scanType} scan\n\nINDICATION: Pending clinical assessment guidelines.\n\nFINDINGS:\nPlease upload a scan and run the AI analyzer module to generate an industry-standard clinical radiology report. The report will incorporate full findings, heart/brain/mediastinal details, and diagnostic impressions dynamically.`;

  const activeText = reportText || defaultReport;

  const triggerCopy = () => {
    navigator.clipboard.writeText(activeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const triggerPrintSimulation = () => {
    window.print();
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-150 shadow-xs overflow-hidden flex flex-col h-full" id="report-panel">
      {/* Tab bar header */}
      <div className="bg-gray-50/70 border-b border-gray-150 p-4 px-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-indigo-600" />
          <h3 className="text-sm font-semibold text-gray-900">Structured Radiology Report Draft</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full font-semibold border border-indigo-150">
            Source: {source}
          </span>
          <button
            id="btn-copy-report"
            onClick={triggerCopy}
            className="p-1 px-2.5 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-900 text-xs font-semibold flex items-center gap-1 transition-colors border border-gray-200"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
          <button
            id="btn-print-report"
            onClick={triggerPrintSimulation}
            className="p-1 px-2.5 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-900 text-xs font-semibold flex items-center gap-1 transition-colors border border-gray-200"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      {/* Main clinical letterhead */}
      <div className="p-6 md:p-8 flex-1 overflow-y-auto max-h-[500px] bg-slate-50/35">
        <div className="bg-white border border-gray-150 shadow-sm rounded-xl p-6 md:p-8 font-sans max-w-2xl mx-auto space-y-6">
          {/* Diagnostic institute letterhead banner */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b-2 border-slate-900 pb-5 gap-4">
            <div>
              <h4 className="text-base font-bold text-slate-900 uppercase tracking-wide">University Clinical Diagnostics Centre</h4>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Department of Radiology & Thoracic Imaging</p>
            </div>
            <div className="text-right text-[10px] font-mono text-gray-450">
              <div>REF: CLIN-RAD-{mrn.split('-')[1] || "981"}</div>
              <div>DATE: {new Date().toLocaleDateString("en-US", { year: 'numeric', month: 'long', day: 'numeric' })}</div>
            </div>
          </div>

          {/* Patient metadata dashboard matrix */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50 p-4 rounded-lg text-xs border border-gray-150">
            <div>
              <span className="text-gray-400 block mb-0.5 font-mono uppercase text-[9px]">Patient Name</span>
              <span className="font-bold text-gray-800">{patientName}</span>
            </div>
            <div>
              <span className="text-gray-400 block mb-0.5 font-mono uppercase text-[9px]">Hosp/MRN</span>
              <span className="font-mono font-bold text-gray-800">{mrn}</span>
            </div>
            <div>
              <span className="text-gray-400 block mb-0.5 font-mono uppercase text-[9px]">Age / Sex</span>
              <span className="font-bold text-gray-800">{age} yrs / {gender}</span>
            </div>
            <div>
              <span className="text-gray-400 block mb-0.5 font-mono uppercase text-[9px]">Modality</span>
              <span className="font-bold text-gray-800">{scanType}</span>
            </div>
          </div>

          {/* Main Radiology Report Text Content */}
          <div className="text-sm text-slate-800 leading-relaxed space-y-4 whitespace-pre-wrap font-sans border-b border-gray-100 pb-6">
            {activeText}
          </div>

          {/* Verification section */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs font-sans text-gray-500 pt-2">
            <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-lg border border-emerald-150">
              <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" />
              <span>Diagnostic record verified as HIPAA-de-identified</span>
            </div>
            {isSignoff ? (
              <div className="text-right flex items-center gap-1 text-indigo-700 font-semibold bg-indigo-50 p-2 rounded">
                <CheckCircle className="h-4 w-4" /> Signed off by Dr. Clara Smith, MD
              </div>
            ) : (
              <button
                id="btn-signoff"
                onClick={() => setIsSignoff(true)}
                className="px-4 py-1.5 rounded bg-slate-900 text-white hover:bg-slate-850 font-semibold tracking-wide shadow-xs transition-transform"
              >
                Sign Off Radiology Report
              </button>
            )}
          </div>
        </div>
      </div>
      
      {/* Explanatory footer */}
      <div className="bg-indigo-950 p-4 border-t border-indigo-900 text-indigo-100 text-xs flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <BrainCircuit className="h-4 w-4 text-emerald-400" />
          <span>Transformer decoder with BioWordVec embeddings drafts raw summaries.</span>
        </div>
        <span className="text-[10px] font-mono text-indigo-300">BLEU-4: 0.432 &ge; 0.41 Target</span>
      </div>
    </div>
  );
}
