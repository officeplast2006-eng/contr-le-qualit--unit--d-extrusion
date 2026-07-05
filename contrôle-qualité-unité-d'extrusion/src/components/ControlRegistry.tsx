import React, { useState } from "react";
import { ControlRecord } from "../types";
import { 
  Search, 
  Trash2, 
  Edit2, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  Calendar, 
  Cpu, 
  FileDown, 
  DatabaseBackup,
  RefreshCw,
  PlusCircle
} from "lucide-react";

interface ControlRegistryProps {
  records: ControlRecord[];
  onDeleteRecord: (id: string) => void;
  onEditRecord: (record: ControlRecord) => void;
  onViewReport: (record: ControlRecord) => void;
  onAddNewRecord: () => void;
}

export default function ControlRegistry({
  records,
  onDeleteRecord,
  onEditRecord,
  onViewReport,
  onAddNewRecord,
}: ControlRegistryProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"all" | "conforme" | "deviation">("all");

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return isoString;
    }
  };

  // Filter and search logic
  const filteredRecords = records.filter((rec) => {
    const text = `${rec.productName} ${rec.productCode} ${rec.inspector} ${rec.lotNumber} ${rec.machine}`.toLowerCase();
    const matchesSearch = text.includes(searchTerm.toLowerCase());
    
    if (filterType === "conforme") {
      return matchesSearch && !rec.hasDeviations;
    }
    if (filterType === "deviation") {
      return matchesSearch && rec.hasDeviations;
    }
    return matchesSearch;
  });

  return (
    <div className="space-y-5" id="control-registry-page">
      {/* Header section with summary card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-gray-900">Registre de Contrôle Qualité</h2>
          <p className="text-sm text-gray-500">
            Historique complet des fiches de contrôle validées sur les lignes de production.
          </p>
        </div>
        <button
          onClick={onAddNewRecord}
          className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-xl shadow-md shadow-blue-500/10 text-xs sm:text-sm w-full sm:w-auto transition-all"
        >
          <PlusCircle className="w-4.5 h-4.5" /> Nouveau Contrôle
        </button>
      </div>

      {/* Filter Stats Bar */}
      <div className="grid grid-cols-3 gap-3">
        <div 
          onClick={() => setFilterType("all")}
          className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
            filterType === "all" 
              ? "bg-slate-50 border-slate-400 text-slate-950 ring-2 ring-slate-100" 
              : "bg-white border-gray-150 text-gray-500 hover:bg-gray-50"
          }`}
        >
          <span className="block text-lg font-bold text-slate-900 font-display">{records.length}</span>
          <span className="text-[10px] sm:text-xs font-semibold">Tous les rapports</span>
        </div>
        <div 
          onClick={() => setFilterType("conforme")}
          className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
            filterType === "conforme" 
              ? "bg-emerald-50 border-emerald-400 text-emerald-950 ring-2 ring-emerald-50" 
              : "bg-white border-gray-150 text-gray-500 hover:bg-gray-50"
          }`}
        >
          <span className="block text-lg font-bold text-emerald-700 font-display">
            {records.filter(r => !r.hasDeviations).length}
          </span>
          <span className="text-[10px] sm:text-xs font-semibold text-emerald-800">100% Conformes</span>
        </div>
        <div 
          onClick={() => setFilterType("deviation")}
          className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
            filterType === "deviation" 
              ? "bg-red-50/70 border-red-300 text-red-950 ring-2 ring-red-50/50" 
              : "bg-white border-gray-150 text-gray-500 hover:bg-gray-50"
          }`}
        >
          <span className="block text-lg font-bold text-red-700 font-display">
            {records.filter(r => r.hasDeviations).length}
          </span>
          <span className="text-[10px] sm:text-xs font-semibold text-red-800">Avec Déviations</span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl border border-gray-200/80 p-3 sm:p-4 shadow-3xs space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher par produit, contrôleur, machine, lot..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
          />
        </div>
      </div>

      {/* Records list (Mobile optimized list of cards) */}
      <div className="space-y-3">
        {filteredRecords.length === 0 ? (
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 text-center text-gray-500 text-sm">
            Aucun enregistrement de contrôle trouvé correspondant aux critères.
          </div>
        ) : (
          filteredRecords.map((rec) => (
            <div
              key={rec.id}
              className={`bg-white rounded-xl border transition-all p-4 flex flex-col justify-between gap-3 shadow-3xs hover:shadow-xs ${
                rec.hasDeviations ? "border-l-4 border-l-red-500 border-gray-200" : "border-l-4 border-l-emerald-500 border-gray-200"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="bg-gray-100 text-gray-700 font-mono text-[9px] font-bold px-2 py-0.5 rounded-full">
                      LOT: {rec.lotNumber}
                    </span>
                    {rec.productColor && (
                      <span className="bg-amber-50 text-amber-800 border border-amber-100 text-[9px] font-bold px-2 py-0.5 rounded-full">
                        Couleur: {rec.productColor}
                      </span>
                    )}
                    <span className="text-gray-400 text-xs font-semibold">•</span>
                    <span className="text-gray-600 text-xs font-semibold flex items-center gap-1">
                      <Cpu className="w-3 h-3" /> {rec.machine}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 text-sm sm:text-base leading-tight">
                    {rec.productName}
                  </h3>
                  <p className="text-[11px] text-gray-500 flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> {formatDate(rec.date)} par <span className="font-semibold text-gray-700">{rec.inspector}</span>
                  </p>
                </div>

                {/* Status Badges */}
                <div>
                  {rec.hasDeviations ? (
                    <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 border border-red-150 text-[10px] font-bold px-2 py-1 rounded-lg">
                      <AlertTriangle className="w-3.5 h-3.5" /> Déviation
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-150 text-[10px] font-bold px-2 py-1 rounded-lg">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Conforme
                    </span>
                  )}
                </div>
              </div>

              {/* Summary of deviations if any */}
              {rec.hasDeviations && rec.deviationsList.length > 0 && (
                <div className="bg-red-50/50 border border-red-100/60 rounded-lg p-2 text-[11px] text-red-900">
                  <span className="font-bold block mb-0.5">Défauts / Écarts détectés :</span>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {rec.deviationsList.slice(0, 2).map((dev, idx) => (
                      <li key={idx} className="truncate">{dev}</li>
                    ))}
                    {rec.deviationsList.length > 2 && (
                      <li className="font-semibold text-red-700">+{rec.deviationsList.length - 2} autre(s) déviation(s)...</li>
                    )}
                  </ul>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between border-t border-gray-100 pt-3 mt-1">
                <span className="text-[11px] text-gray-400 font-medium">
                  {rec.thickness} {rec.productCode.includes("PE") ? "µm" : "mm"} | {rec.dimension} mm
                </span>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onViewReport(rec)}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 rounded-lg text-xs font-bold transition-all"
                    title="Visualiser Rapport / Fiche PDF"
                  >
                    <FileText className="w-3.5 h-3.5" /> Fiche PDF
                  </button>
                  <button
                    onClick={() => onEditRecord(rec)}
                    className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Modifier le rapport"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Voulez-vous supprimer définitivement ce rapport de contrôle pour le lot ${rec.lotNumber} ?`)) {
                        onDeleteRecord(rec.id);
                      }
                    }}
                    className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Supprimer le rapport"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Backup and restore local database */}
      <div className="bg-slate-50 rounded-xl border border-slate-200/60 p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-700">
        <div className="flex items-center gap-2">
          <DatabaseBackup className="w-5 h-5 text-slate-500" />
          <div>
            <p className="font-bold">Base de données locale de production</p>
            <p className="text-[11px] text-slate-500">Sauvegardez vos données d'extrusion ou restaurez les paramètres par défaut.</p>
          </div>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => {
              const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(records, null, 2));
              const downloadAnchor = document.createElement('a');
              downloadAnchor.setAttribute("href", dataStr);
              downloadAnchor.setAttribute("download", `registre_extrusion_${new Date().toISOString().slice(0,10)}.json`);
              document.body.appendChild(downloadAnchor);
              downloadAnchor.click();
              downloadAnchor.remove();
            }}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1 px-3 py-1.5 border border-slate-300 bg-white hover:bg-slate-100 rounded-lg text-slate-700 font-bold"
          >
            <FileDown className="w-3.5 h-3.5" /> Exporter JSON
          </button>
          <button
            onClick={() => {
              if (confirm("Voulez-vous réinitialiser le registre aux données de démonstration d'extrusion ?")) {
                localStorage.removeItem("extrusion_records");
                window.location.reload();
              }
            }}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1 px-3 py-1.5 border border-red-200 bg-white hover:bg-red-50 text-red-700 font-bold"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Réinitialiser
          </button>
        </div>
      </div>
    </div>
  );
}
