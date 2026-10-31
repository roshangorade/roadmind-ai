import React from 'react';
import { 
  Database, 
  Server, 
  Activity, 
  ShieldCheck, 
  CheckCircle2, 
  RefreshCw, 
  HardDrive
} from 'lucide-react';

interface AdminSystemHealthTabProps {
  isDarkMode: boolean;
  dbOverview: any;
  systemHealth: any;
  loading: boolean;
  onRefresh: () => void;
}

export const AdminSystemHealthTab: React.FC<AdminSystemHealthTabProps> = ({
  isDarkMode,
  dbOverview,
  systemHealth,
  loading,
  onRefresh
}) => {
  return (
    <div className="space-y-6" id="admin-system-health-view">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <Database className="w-5 h-5 text-indigo-500" />
            Cloud Database & Infrastructure Health
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            PostgreSQL relational persistence layer, table row counts & microservice status
          </p>
        </div>

        <button onClick={onRefresh} className="p-2 rounded-xl border text-xs flex items-center gap-2">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Ping Services</span>
        </button>
      </div>

      {/* Database Tables Overview */}
      <div className={`rounded-2xl border overflow-hidden ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
        <div className={`p-4 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800 bg-slate-850/50' : 'border-slate-200 bg-slate-50'}`}>
          <div className="flex items-center gap-2 font-bold text-sm">
            <HardDrive className="w-4 h-4 text-emerald-500" />
            <span>PostgreSQL Relational Tables (Google Cloud SQL)</span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
            Connected
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={`text-xs uppercase tracking-wider border-b ${
              isDarkMode ? 'bg-slate-850/30 text-slate-400 border-slate-800' : 'bg-slate-50/50 text-slate-500 border-slate-200'
            }`}>
              <tr>
                <th className="py-3 px-4 font-semibold">Table Name</th>
                <th className="py-3 px-4 font-semibold">Description</th>
                <th className="py-3 px-4 font-semibold text-right">Persisted Records</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
              {(!dbOverview?.tables || dbOverview.tables.length === 0) ? (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-slate-500">Querying database schema...</td>
                </tr>
              ) : (
                dbOverview.tables.map((tbl: any) => (
                  <tr key={tbl.name} className="hover:bg-slate-500/5 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {tbl.name}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      {tbl.description}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-slate-100">
                      {Number(tbl.rows).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
