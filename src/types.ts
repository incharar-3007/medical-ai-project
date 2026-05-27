export interface PatientRecord {
  id: string;
  name: string;
  age: number;
  gender: string;
  mrn: string; // Medical Record Number
  admissionDate: string;
  scanType: 'Chest X-Ray' | 'Brain MRI';
  status: 'Pending' | 'Analyzed' | 'Under Review';
  clinicalNotes: string;
  placeholderImage: string; // pre-populated clinical examples for demo
}

export interface MultiLabelResult {
  label: string;
  probability: number;
}

export interface DiagnosisResult {
  patientId: string;
  scanType: 'Chest X-Ray' | 'Brain MRI';
  modelUsed: string;
  status: 'Normal' | 'Abnormal';
  primaryFindings: string;
  diseases: MultiLabelResult[];
  segmentationCoords?: Array<{ x: number; y: number; r: number; label: string }>;
  reportText?: string;
  gradCamOverlay?: string; // image overlay source or canvas settings
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userRole: string;
  action: string;
  patientId?: string;
  timestamp: string;
  details: string;
  ipAddress: string;
}

export interface PyTorchCodeBlock {
  title: string;
  filename: string;
  description: string;
  code: string;
}
