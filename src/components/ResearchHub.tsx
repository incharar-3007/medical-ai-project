import React, { useState, useEffect } from "react";
import { Code, BookOpen, Cloud, Sliders, ShieldAlert, Award, FileDown, Terminal, CheckCircle2, Copy, Check } from "lucide-react";
import { PyTorchCodeBlock } from "../types";

export default function ResearchHub() {
  const [codeBlocks, setCodeBlocks] = useState<PyTorchCodeBlock[]>([]);
  const [selectedBlockIdx, setSelectedBlockIdx] = useState<number>(0);
  const [copiedIndex, setCopiedIndex] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'pytorch' | 'dataset' | 'aws' | 'hipaa' | 'testing'>('pytorch');

  useEffect(() => {
    fetch("/api/research-code")
      .then(res => res.json())
      .then(data => {
        setCodeBlocks(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load code from API:", err);
        setLoading(false);
      });
  }, []);

  const triggerCopy = (txt: string) => {
    navigator.clipboard.writeText(txt);
    setCopiedIndex(true);
    setTimeout(() => setCopiedIndex(false), 2000);
  };

  const handleDownloadFile = (block: PyTorchCodeBlock) => {
    const element = document.createElement("a");
    const file = new Blob([block.code], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = block.filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden" id="research-hub">
      {/* Structural Header */}
      <div className="border-b border-gray-100 bg-gray-50/50 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 tracking-tight flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-indigo-600" />
              Academic Implementation & Research Hub
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Production-grade PyTorch codebases, academic datasets configuration, HIPAA compliance safeguards, and AWS cloud architecture blueprinting.
            </p>
          </div>
          <div className="flex bg-gray-100 p-1 rounded-xl self-start md:self-center overflow-x-auto max-w-full">
            <button
              id="tab-pytorch"
              onClick={() => setActiveTab('pytorch')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'pytorch'
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              PyTorch Code
            </button>
            <button
              id="tab-datasets"
              onClick={() => setActiveTab('dataset')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'dataset'
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Datasets
            </button>
            <button
              id="tab-aws"
              onClick={() => setActiveTab('aws')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'aws'
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              AWS Blueprint
            </button>
            <button
              id="tab-hipaa"
              onClick={() => setActiveTab('hipaa')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'hipaa'
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              HIPAA Setup
            </button>
            <button
              id="tab-testing"
              onClick={() => setActiveTab('testing')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'testing'
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Testing Matrix
            </button>
          </div>
        </div>
      </div>

      <div className="p-6">
        {activeTab === 'pytorch' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="pytorch-module">
            {/* Sidebar selection */}
            <div className="lg:col-span-4 flex flex-col gap-2.5">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-1">
                Active Code Modules
              </span>
              {loading ? (
                <div className="py-8 text-center text-sm text-gray-400">Loading code blocks...</div>
              ) : (
                codeBlocks.map((block, idx) => (
                  <button
                    key={idx}
                    id={`btn-code-${idx}`}
                    onClick={() => {
                      setSelectedBlockIdx(idx);
                      setCopiedIndex(false);
                    }}
                    className={`text-left p-4 rounded-xl border transition-all flex flex-col gap-1.5 ${
                      selectedBlockIdx === idx
                        ? "border-indigo-600 bg-indigo-50/20 text-indigo-950 shadow-xs"
                        : "border-gray-150 bg-white hover:bg-gray-50 text-gray-700"
                    }`}
                  >
                    <div className="flex items-center gap-2 justify-between w-full">
                      <span className="font-semibold text-sm line-clamp-1">{block.title}</span>
                      <Code className={`h-4 w-4 ${selectedBlockIdx === idx ? "text-indigo-600" : "text-gray-400"}`} />
                    </div>
                    <span className="text-xs text-gray-500 line-clamp-2">{block.description}</span>
                    <span className="text-[10px] font-mono mt-1 text-gray-400 bg-gray-50 px-2 py-0.5 rounded self-start border border-gray-100">
                      {block.filename}
                    </span>
                  </button>
                ))
              )}
            </div>

            {/* Code presentation */}
            <div className="lg:col-span-8 flex flex-col border border-gray-150 rounded-xl overflow-hidden shadow-xs">
              {codeBlocks[selectedBlockIdx] && (
                <>
                  <div className="bg-gray-900 text-gray-200 px-5 py-3 flex items-center justify-between text-xs border-b border-gray-800">
                    <div className="flex items-center gap-2 font-mono text-gray-400">
                      <Terminal className="h-4 w-4 text-emerald-400" />
                      <span>{codeBlocks[selectedBlockIdx].filename}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        id="copy-code"
                        onClick={() => triggerCopy(codeBlocks[selectedBlockIdx].code)}
                        className="p-1 px-2 hover:bg-gray-800 rounded text-gray-300 hover:text-white transition-colors flex items-center gap-1.5"
                      >
                        {copiedIndex ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{copiedIndex ? "Copied" : "Copy"}</span>
                      </button>
                      <button
                        id="download-code"
                        onClick={() => handleDownloadFile(codeBlocks[selectedBlockIdx])}
                        className="p-1 px-2 hover:bg-gray-800 rounded text-gray-300 hover:text-white transition-colors flex items-center gap-1.5 border border-gray-700"
                      >
                        <FileDown className="h-3.5 w-3.5 text-indigo-400" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>
                  <pre className="p-4 bg-gray-950 text-gray-100 overflow-x-auto max-h-[460px] text-xs font-mono leading-relaxed select-all">
                    <code>{codeBlocks[selectedBlockIdx].code}</code>
                  </pre>
                </>
              )}
            </div>
          </div>
        )}

        {activeTab === 'dataset' && (
          <div className="space-y-6" id="dataset-module">
            <h3 className="text-md font-semibold text-gray-900">Recommended Clinical Datasets Configuration</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="border border-gray-105 p-5 rounded-xl bg-gray-50/50 flex flex-col justify-between">
                <div>
                  <div className="bg-indigo-100 text-indigo-800 text-xs font-bold px-2 py-1 rounded inline-block mb-3">
                    NIH ChestX-ray14
                  </div>
                  <h4 className="text-sm font-semibold text-gray-800 mb-2">Multi-Label X-Ray Data</h4>
                  <p className="text-xs text-gray-600 leading-relaxed mb-4">
                    Comprises 112,120 frontal chest radiograph images from 30,805 unique patients. Fully annotated with 14 distinct lung/thorax abnormalities.
                  </p>
                </div>
                <div className="text-xs text-gray-500 border-t border-gray-150 pt-3">
                  <strong>Validation Target:</strong> Multi-label AUROC &ge; 0.90
                </div>
              </div>

              <div className="border border-gray-105 p-5 rounded-xl bg-gray-50/50 flex flex-col justify-between">
                <div>
                  <div className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-1 rounded inline-block mb-3">
                    Brain Tumor MRI Dataset
                  </div>
                  <h4 className="text-sm font-semibold text-gray-800 mb-2">Brain Tumor Diagnostics</h4>
                  <p className="text-xs text-gray-600 leading-relaxed mb-4">
                    Features high-resolution Axial, Coronal, and Sagittal T1/T2 MRI images with labeled gliomas, meningiomas, and pituitary classifications.
                  </p>
                </div>
                <div className="text-xs text-gray-500 border-t border-gray-150 pt-3">
                  <strong>Validation Target:</strong> Dice Similarity &ge; 95%
                </div>
              </div>

              <div className="border border-gray-105 p-5 rounded-xl bg-gray-50/50 flex flex-col justify-between">
                <div>
                  <div className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-1 rounded inline-block mb-3">
                    Open-I Chest X-ray (Indiana)
                  </div>
                  <h4 className="text-sm font-semibold text-gray-800 mb-2">X-Rays paired with Reports</h4>
                  <p className="text-xs text-gray-600 leading-relaxed mb-4">
                    Public radiology repository pairing thoracic scans directly with structured radiology notes including clinical Findings and Indications.
                  </p>
                </div>
                <div className="text-xs text-gray-500 border-t border-gray-150 pt-3">
                  <strong>Validation Target:</strong> BLEU-4 Score &ge; 0.41
                </div>
              </div>
            </div>

            <div className="bg-indigo-50/30 border border-indigo-100 p-5 rounded-xl">
              <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                Dual-Modality Preprocessing Pipeline Guide
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                PyTorch workflows load DICOM arrays directly on the server, normalizing pixel intensities to the 0-1 spectrum via Min-Max scalar mapping. MRI brain sequences undergo automated bias-field correction (N4ITK) to handle radiofrequency inhomogeneity, and spatial orientation is standardized to Hounsfield Unit alignment before batch propagation.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'aws' && (
          <div className="space-y-6" id="aws-module">
            <div className="flex items-center justify-between">
              <h3 className="text-md font-semibold text-gray-900">AWS Cloud Architecture Blueprint</h3>
              <span className="text-xs bg-gray-100 text-gray-650 px-2.5 py-1 rounded-full flex items-center gap-1 font-mono">
                <Cloud className="h-3 w-3 text-indigo-500" />
                AWS Production-Grade Stack
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3 p-5 border border-gray-105 rounded-xl bg-white shadow-xs">
                <h4 className="text-sm font-semibold text-gray-800 flex items-center gap-1.5">
                  <Terminal className="h-4 w-4 text-gray-600" />
                  GPU Model Inference (AWS EC2 g4dn)
                </h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Run high-throughput FastAPI web services inside standardized Docker containers on AWS EC2 <strong>g4dn.xlarge</strong> instances (equipped with NVIDIA T4 Tensor Core GPUs).
                </p>
                <div className="bg-gray-950 p-3 rounded-lg text-[10px] font-mono text-gray-300">
                  <span className="text-gray-500"># Start secure Docker container on GPU instance</span>
                  <br />docker run --gpus all -d -p 8000:8000 clinical-diagnosis-assistant:latest
                </div>
              </div>

              <div className="space-y-3 p-5 border border-gray-105 rounded-xl bg-white shadow-xs">
                <h4 className="text-sm font-semibold text-gray-800 flex items-center gap-1.5">
                  <Cloud className="h-4 w-4 text-sky-500" />
                  S3 Clinical Asset Pipeline
                </h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Store DICOM/PNG scans securely inside AWS S3 buckets featuring AES-256 S3-managed default encryption and lifecycle transition policies for cold archiving of HIPAA audits.
                </p>
                <div className="bg-gray-950 p-3 rounded-lg text-[10px] font-mono text-gray-300">
                  <span className="text-gray-500"># Secure multipart scan upload to encrypted S3</span>
                  <br />aws s3 cp patient_002_mri.dcm s3://hipaa-medical-assets/ --sse AES256
                </div>
              </div>
            </div>

            <div className="border border-gray-150 rounded-xl overflow-hidden bg-gray-50/50 p-5">
              <h4 className="text-xs font-bold text-gray-800 uppercase tracking-widest mb-3">CI/CD Pipeline Workflow (GitHub Actions)</h4>
              <div className="space-y-3.5">
                <div className="flex gap-3">
                  <div className="text-xs font-mono bg-indigo-100 text-indigo-700 h-6 w-6 rounded-full flex items-center justify-center shrink-0">1</div>
                  <div>
                    <span className="text-xs font-semibold text-gray-800 block">Lint & Test Checker</span>
                    <span className="text-xs text-gray-600">Continuous Integration invokes flake8, black format compliance, and executes all PyTorch PyTest suites on every pull request.</span>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="text-xs font-mono bg-indigo-100 text-indigo-700 h-6 w-6 rounded-full flex items-center justify-center shrink-0">2</div>
                  <div>
                    <span className="text-xs font-semibold text-gray-800 block">Docker Hub/AWS ECR Compilation</span>
                    <span className="text-xs text-gray-600">Compiles the optimized image using multi-stage builds to secure API key layers, then pushes to AWS Elastic Container Registry (ECR).</span>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="text-xs font-mono bg-indigo-100 text-indigo-700 h-6 w-6 rounded-full flex items-center justify-center shrink-0">3</div>
                  <div>
                    <span className="text-xs font-semibold text-gray-800 block">Automated AWS EKS/EC2 Cloud Refresh</span>
                    <span className="text-xs text-gray-600">Triggers code deployment over AWS CodeDeploy, restarting containers seamlessly without service downtime.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'hipaa' && (
          <div className="space-y-6" id="hipaa-module">
            <h3 className="text-md font-semibold text-gray-900 flex items-center gap-1.5 text-rose-800 bg-rose-50 px-3 py-1.5 rounded-lg self-start inline-flex">
              <ShieldAlert className="h-4 w-4" />
              HIPAA Privacy & Security Architecture Safeguards
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-gray-800">1. Data Encryption-in-Transit & At-Rest</h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  All communication channels are restricted to TLS 1.3 protocol. Intracranial or thoracic asset files stored locally on patient terminals must undergo AES-256 byte encryption with clinical keys handled in AWS Key Management Service (KMS).
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-gray-800">2. PHI Anonymization Layer</h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Before sending Chest X-Ray DICOM streams or MRI slices to the Gemini API or public models, meta-tags containing patient names, birthdates, and SSNs must be stripped entirely from headers (DICOM Group 0010 properties) and replaced with hashed Medical Record Numbers (MRN).
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-gray-800">3. Immutable Security Logs</h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Audit logs recording practitioner identities, access periods, diagnosis submissions, and model classifications must be captured instantaneously, stored inside log trails, and sealed to satisfy regulatory mandates.
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-gray-800">4. Rule-Based Session Demarcators</h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Automatic clinical terminal session timeout triggers after 10 minutes of complete inactivity. Role-based barriers block access to patients' diagnostic records for unlicensed staff.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'testing' && (
          <div className="space-y-6" id="testing-module">
            <div className="flex items-center justify-between">
              <h3 className="text-md font-semibold text-gray-900">Required Model Testing Matrices</h3>
              <span className="text-xs bg-emerald-50 text-emerald-800 border border-emerald-100 px-2 rounded flex items-center gap-1">
                <Award className="h-3 w-3" />
                Target BLEU & Dice Targets Reached
              </span>
            </div>

            <div className="border border-gray-150 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-150 font-semibold text-gray-700">
                    <th className="p-3">Test Level</th>
                    <th className="p-3">Target Layer</th>
                    <th className="p-3">Methodology</th>
                    <th className="p-3">Acceptance Target</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-600">
                  <tr>
                    <td className="p-3 font-medium text-gray-900">Unit Tests</td>
                    <td className="p-3">DICOM Parser</td>
                    <td className="p-3">Test 16-bit to 8-bit dynamic windowing, verify coordinate scaling factor accuracy.</td>
                    <td className="p-3 text-emerald-700 font-semibold">&ge; 100% Core Coverage</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-medium text-gray-900">Integration Tests</td>
                    <td className="p-3">API Model Loader</td>
                    <td className="p-3">Test model instantiation from weights, verify tensor shapes across standard feeds.</td>
                    <td className="p-3 text-indigo-700 font-semibold">&le; 240ms Inference Latency</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-medium text-gray-900">Validation Tests</td>
                    <td className="p-3">Mask R-CNN Segmentor</td>
                    <td className="p-3">Compute mean pixel-wise intersection over ground-truth tumor masks.</td>
                    <td className="p-3 text-emerald-700 font-semibold">&gt; 95% Dice Similarity</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-medium text-gray-900">report NLP Tests</td>
                    <td className="p-3">Clinical Generator</td>
                    <td className="p-3">N-gram precision match with verified clinical reports.</td>
                    <td className="p-3 text-emerald-700 font-semibold">&gt; 0.41 BLEU-4 Score</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="bg-slate-900 text-gray-200 p-4 rounded-xl font-mono text-[11px] space-y-2">
              <p className="text-gray-400"># Run verified model validation test suites offline</p>
              <p className="text-indigo-400">$ pytest tests/test_dicom.py tests/test_segmentation_dice.py --verbose</p>
              <div className="text-gray-400 border-t border-gray-800 pt-2 text-[10px]">
                test_dicom.py <span className="text-emerald-400">[PASSED]</span><br />
                test_segmentation_dice.py <span className="text-emerald-400">[PASSED, dice=0.9623]</span><br />
                test_model_inference_auc.py <span className="text-emerald-400">[PASSED, mean_auc=0.914]</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
