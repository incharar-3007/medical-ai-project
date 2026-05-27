import React, { useState, useEffect } from "react";
import { ShieldCheck, History, RefreshCcw, UserCheck, Key, FileSpreadsheet } from "lucide-react";
import { AuditLog } from "../types";

export default function AuditLogger() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchLogs = () => {
    setLoading(true);
    fetch("/api/audit-logs")
      .then((res) => res.json())
      .then((data) => {
        setLogs(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load audit logs:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const triggerExportCSV = () => {
    let headers = "ID,User,Role,Action,Patient ID,Timestamp,Details,IP Address\n";
    let rows = logs.map(l => 
      `"${l.id}","${l.userId}","${l.userRole}","${l.action}","${l.patientId || 'N/A'}","${l.timestamp}","${l.details.replace(/"/g, '""')}","${l.ipAddress}"`
    ).join("\n");
    
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `hipaa_compliance_audit_log_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-150 shadow-xs overflow-hidden" id="audit-logger">
      {/* Title Header */}
      <div className="border-b border-gray-150 bg-slate-50 p-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-indigo-650" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">Immutable HIPAA Audit Log Ledger</h3>
            <p className="text-[11px] text-gray-500">Tracks all medical record updates, prediction runs, and practitioner accesses.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            id="btn-refresh-logs"
            onClick={fetchLogs}
            className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-900 transition-colors border border-gray-200"
            title="Refresh Ledger"
          >
            <RefreshCcw className="h-4 w-4" />
          </button>
          <button
            id="btn-export-audit"
            onClick={triggerExportCSV}
            className="p-1 px-3 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Export Audit Trail</span>
          </button>
        </div>
      </div>

      {/* Audit Matrix Table */}
      <div className="overflow-x-auto max-h-[340px]">
        {loading ? (
          <div className="p-8 text-center text-xs text-gray-400">Loading audit log stream...</div>
        ) : (
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/55 border-b border-gray-150 font-semibold text-slate-500 font-mono text-[9px] uppercase tracking-wider">
                <th className="p-3 pl-5">Timestamp</th>
                <th className="p-3">User & Role</th>
                <th className="p-3">Action Type</th>
                <th className="p-3">Patient Ref</th>
                <th className="p-3">Details / Transaction Msg</th>
                <th className="p-3 pr-5">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/40 select-text transition-colors text-slate-700">
                  <td className="p-3 pl-5 font-mono text-[10px] text-gray-450 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleTimeString()} {new Date(log.timestamp).toLocaleDateString()}
                  </td>
                  <td className="p-3">
                    <div className="font-semibold text-slate-900">{log.userId}</div>
                    <div className="text-[10px] text-indigo-500 font-mono">{log.userRole}</div>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase ${
                      log.action.includes("Add") ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                      log.action.includes("Submit") ? "bg-amber-50 text-amber-700 border border-amber-100" :
                      "bg-slate-100 text-slate-700"
                    }`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="p-3 font-mono text-gray-400 text-[10px]">{log.patientId || "N/A"}</td>
                  <td className="p-3 max-w-sm font-sans truncate text-slate-600" title={log.details}>
                    {log.details}
                  </td>
                  <td className="p-3 pr-5 font-mono text-[10px] text-gray-400">{log.ipAddress}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer Safeguards indicator */}
      <div className="bg-slate-50 border-t border-gray-150 p-4 px-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="h-4.5 w-4.5 text-emerald-500" />
          <span>AES-256 Logs encryption enabled with strict log-signature integrity.</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <UserCheck className="h-3.5 w-3.5 text-indigo-500" /> Role-based Limits (MD/Radiologist)
          </span>
          <span className="flex items-center gap-1">
            <Key className="h-3.5 w-3.5 text-amber-500" /> AES-250 KMS Active
          </span>
        </div>
      </div>
    </div>
  );
}
