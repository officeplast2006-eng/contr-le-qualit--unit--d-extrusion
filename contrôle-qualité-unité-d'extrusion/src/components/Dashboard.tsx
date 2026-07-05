import React, { useState, useMemo } from "react";
import { 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Cpu, 
  Sliders, 
  Clock, 
  RefreshCw, 
  Database,
  BarChart2,
  PieChart as PieIcon,
  Activity,
  Calendar,
  AlertCircle,
  Maximize2
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Cell,
  Pie,
  ReferenceLine
} from "recharts";
import { ControlRecord, ProductType } from "../types";

interface DashboardProps {
  records: ControlRecord[];
  products: ProductType[];
  onViewRecord: (record: ControlRecord) => void;
  isLive: boolean;
}

export default function Dashboard({ records, products, onViewRecord, isLive }: DashboardProps) {
  // Filter States
  const [timeFilter, setTimeFilter] = useState<"all" | "7d" | "30d">("all");
  const [selectedMachineFilter, setSelectedMachineFilter] = useState<string>("all");
  const [selectedProductFilter, setSelectedProductFilter] = useState<string>("all");

  // Get distinct values for dropdown filters
  const distinctMachines = useMemo(() => {
    const list = new Set<string>();
    records.forEach((r) => {
      if (r.machine) list.add(r.machine);
    });
    return Array.from(list);
  }, [records]);

  const distinctProducts = useMemo(() => {
    const map = new Map<string, string>(); // code -> name
    records.forEach((r) => {
      if (r.productCode) map.set(r.productCode, r.productName || r.productCode);
    });
    return Array.from(map.entries()).map(([code, name]) => ({ code, name }));
  }, [records]);

  // Filter records based on selected dropdown values
  const filteredRecords = useMemo(() => {
    const now = new Date();
    return records.filter((rec) => {
      // Time Period Filter
      if (rec.date) {
        const recDate = new Date(rec.date);
        const diffTime = Math.abs(now.getTime() - recDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (timeFilter === "7d" && diffDays > 7) return false;
        if (timeFilter === "30d" && diffDays > 30) return false;
      }

      // Machine Filter
      if (selectedMachineFilter !== "all" && rec.machine !== selectedMachineFilter) return false;

      // Product Filter
      if (selectedProductFilter !== "all" && rec.productCode !== selectedProductFilter) return false;

      return true;
    });
  }, [records, timeFilter, selectedMachineFilter, selectedProductFilter]);

  // Global KPIs calculation
  const stats = useMemo(() => {
    const total = filteredRecords.length;
    const anomalies = filteredRecords.filter((r) => r.hasDeviations).length;
    const compliant = total - anomalies;
    const rate = total > 0 ? Math.round((compliant / total) * 100) : 100;
    
    // Total distinct products checked
    const prodSet = new Set(filteredRecords.map((r) => r.productCode));
    
    // Average thickness deviation (percentage from target)
    let totalThickDevPct = 0;
    let thickCount = 0;
    filteredRecords.forEach((r) => {
      const prod = products.find((p) => p.id === r.productId || p.code === r.productCode);
      if (prod && r.thickness) {
        const dev = Math.abs(r.thickness - prod.targetThickness) / prod.targetThickness;
        totalThickDevPct += dev;
        thickCount++;
      }
    });
    const avgThickDev = thickCount > 0 ? (totalThickDevPct / thickCount * 100).toFixed(1) : "0.0";

    return {
      total,
      anomalies,
      compliant,
      rate,
      uniqueProducts: prodSet.size,
      avgThickDev
    };
  }, [filteredRecords, products]);

  // Transform Data: Results by Machine
  const machineStats = useMemo(() => {
    const map: Record<string, { name: string; Conforme: number; Anomalie: number; total: number }> = {};
    
    filteredRecords.forEach((r) => {
      const m = r.machine || "Non spécifiée";
      if (!map[m]) {
        map[m] = { name: m, Conforme: 0, Anomalie: 0, total: 0 };
      }
      map[m].total += 1;
      if (r.hasDeviations) {
        map[m].Anomalie += 1;
      } else {
        map[m].Conforme += 1;
      }
    });

    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [filteredRecords]);

  // Transform Data: Results by Product
  const productStats = useMemo(() => {
    const map: Record<string, { code: string; name: string; Conforme: number; Anomalie: number; total: number }> = {};
    
    filteredRecords.forEach((r) => {
      const code = r.productCode || "Inconnu";
      const name = r.productName ? (r.productName.length > 25 ? r.productName.substring(0, 25) + "..." : r.productName) : code;
      if (!map[code]) {
        map[code] = { code, name, Conforme: 0, Anomalie: 0, total: 0 };
      }
      map[code].total += 1;
      if (r.hasDeviations) {
        map[code].Anomalie += 1;
      } else {
        map[code].Conforme += 1;
      }
    });

    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [filteredRecords]);

  // Transform Data: Evolution over time
  const timelineStats = useMemo(() => {
    const map: Record<string, { dateLabel: string; rawDate: string; Conforme: number; Anomalie: number; total: number; rate: number }> = {};
    
    filteredRecords.forEach((r) => {
      if (!r.date) return;
      const dObj = new Date(r.date);
      const dateLabel = dObj.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" });
      const rawDate = r.date.substring(0, 10);
      
      if (!map[rawDate]) {
        map[rawDate] = { dateLabel, rawDate, Conforme: 0, Anomalie: 0, total: 0, rate: 0 };
      }
      map[rawDate].total += 1;
      if (r.hasDeviations) {
        map[rawDate].Anomalie += 1;
      } else {
        map[rawDate].Conforme += 1;
      }
    });

    const list = Object.values(map).sort((a, b) => a.rawDate.localeCompare(b.rawDate));
    list.forEach((item) => {
      item.rate = item.total > 0 ? Math.round((item.Conforme / item.total) * 100) : 100;
    });

    return list;
  }, [filteredRecords]);

  // Pie Chart Data for general compliance distribution
  const pieData = useMemo(() => {
    return [
      { name: "Conforme", value: stats.compliant, color: "#10B981" },
      { name: "Non-Conforme", value: stats.anomalies, color: "#EF4444" }
    ].filter(d => d.value > 0);
  }, [stats]);

  // Transform Data: Dimension evolution over lots
  const dimensionEvolutionData = useMemo(() => {
    const sorted = [...filteredRecords]
      .filter(r => r.dimension !== undefined && r.dimension > 0)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return sorted.map((r) => {
      const dObj = new Date(r.date);
      const dateLabel = dObj.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" });
      const prod = products.find((p) => p.id === r.productId || p.code === r.productCode);
      
      return {
        id: r.id,
        lotNumber: r.lotNumber,
        dateLabel,
        "Mesuré (mm)": r.dimension,
        "Cible (mm)": prod?.targetDimension || 0,
        "Min (mm)": prod?.dimensionMin || 0,
        "Max (mm)": prod?.dimensionMax || 0,
        productName: r.productName,
        productCode: r.productCode,
      };
    });
  }, [filteredRecords, products]);

  // List of latest 5 anomalies to quick audit
  const recentAnomaliesList = useMemo(() => {
    return records.filter((r) => r.hasDeviations).slice(0, 5);
  }, [records]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto" id="dashboard-view-container">
      
      {/* Filters Toolbar & Live indicator */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-3xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-blue-50 p-2.5 rounded-xl text-blue-600">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 font-display">Tableau de Bord Performance</h2>
            <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
              <span>Analyse et statistiques en temps réel</span>
              {isLive ? (
                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded-md text-[10px] font-bold border border-emerald-200 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  EN DIRECT (SYNC)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 bg-slate-50 text-slate-500 px-1.5 py-0.5 rounded-md text-[10px] font-bold border border-slate-200">
                  <Database className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                  HORS LIGNE
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Filters Selectors */}
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
          {/* Machine Filter */}
          <div className="flex flex-col">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Machine</label>
            <select
              value={selectedMachineFilter}
              onChange={(e) => setSelectedMachineFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="all">Toutes les machines</option>
              {distinctMachines.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          {/* Product Filter */}
          <div className="flex flex-col">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Produit</label>
            <select
              value={selectedProductFilter}
              onChange={(e) => setSelectedProductFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 max-w-[150px] truncate"
            >
              <option value="all">Tous les produits</option>
              {distinctProducts.map((p) => (
                <option key={p.code} value={p.code}>{p.name}</option>
              ))}
            </select>
          </div>

          {/* Time Filter */}
          <div className="flex flex-col col-span-2 sm:col-span-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Période</label>
            <div className="flex border border-slate-200 rounded-lg bg-slate-50 p-0.5">
              <button
                onClick={() => setTimeFilter("all")}
                className={`px-2 py-1 rounded text-[10px] font-bold transition-all ${
                  timeFilter === "all" ? "bg-white text-blue-600 shadow-3xs" : "text-slate-500"
                }`}
              >
                Tout
              </button>
              <button
                onClick={() => setTimeFilter("7d")}
                className={`px-2 py-1 rounded text-[10px] font-bold transition-all ${
                  timeFilter === "7d" ? "bg-white text-blue-600 shadow-3xs" : "text-slate-500"
                }`}
              >
                7 Jours
              </button>
              <button
                onClick={() => setTimeFilter("30d")}
                className={`px-2 py-1 rounded text-[10px] font-bold transition-all ${
                  timeFilter === "30d" ? "bg-white text-blue-600 shadow-3xs" : "text-slate-500"
                }`}
              >
                30 Jours
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* KPI: Total Checks */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-3xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Contrôles Établis</span>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 font-display">{stats.total}</div>
            <p className="text-[10px] text-slate-500">Formulaires validés</p>
          </div>
          <div className="bg-blue-50 p-3 rounded-2xl text-blue-600 self-start">
            <Cpu className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
        </div>

        {/* KPI: Compliance Rate */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-3xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Taux de Conformité</span>
            <div className="text-2xl sm:text-3xl font-black text-emerald-600 font-display">{stats.rate}%</div>
            <div className="w-full bg-slate-100 rounded-full h-1 mt-1 overflow-hidden">
              <div 
                className="bg-emerald-500 h-1 rounded-full transition-all duration-500" 
                style={{ width: `${stats.rate}%` }}
              ></div>
            </div>
          </div>
          <div className="bg-emerald-50 p-3 rounded-2xl text-emerald-600 self-start">
            <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
        </div>

        {/* KPI: Total Alarms */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-3xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Anomalies Détectées</span>
            <div className="text-2xl sm:text-3xl font-black text-red-500 font-display">{stats.anomalies}</div>
            <p className="text-[10px] text-slate-500">Lots nécessitant correction</p>
          </div>
          <div className={`p-3 rounded-2xl self-start ${stats.anomalies > 0 ? "bg-red-50 text-red-600 animate-pulse" : "bg-slate-50 text-slate-400"}`}>
            <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
        </div>

        {/* KPI: Distinct checked items */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-3xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Écart Épaisseur</span>
            <div className="text-2xl sm:text-3xl font-black text-slate-800 font-display">{stats.avgThickDev}%</div>
            <p className="text-[10px] text-slate-500">Moyenne d'écart vs Cible</p>
          </div>
          <div className="bg-purple-50 p-3 rounded-2xl text-purple-600 self-start">
            <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
        </div>
      </div>

      {/* Charts Grid Row 1: Machine vs Product */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* CHART: Results by Machine */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-3xs">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <BarChart2 className="w-4 h-4 text-blue-600" /> Qualité par Machine d'Extrusion
            </h3>
            <span className="text-[10px] text-slate-400 font-bold uppercase">Nombre de contrôles</span>
          </div>
          <div className="h-72 w-full">
            {machineStats.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={machineStats} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} allowDecimals={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#1E293B", color: "#FFF", borderRadius: 12, border: "none", fontSize: 12 }}
                    itemStyle={{ color: "#FFF" }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="Conforme" name="Lots Conformes" fill="#10B981" radius={[4, 4, 0, 0]} barSize={24} />
                  <Bar dataKey="Anomalie" name="Lots Hors-Norme" fill="#EF4444" radius={[4, 4, 0, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 italic">Aucune donnée disponible</div>
            )}
          </div>
        </div>

        {/* CHART: Results by Product Code */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-3xs">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-blue-600" /> Qualité par Produit (Référence)
            </h3>
            <span className="text-[10px] text-slate-400 font-bold uppercase">Volume & Ratio</span>
          </div>
          <div className="h-72 w-full">
            {productStats.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={productStats} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="code" stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} allowDecimals={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#1E293B", color: "#FFF", borderRadius: 12, border: "none", fontSize: 12 }}
                    itemStyle={{ color: "#FFF" }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="Conforme" name="Conforme" fill="#059669" radius={[4, 4, 0, 0]} barSize={20} />
                  <Bar dataKey="Anomalie" name="Hors-Norme" fill="#DC2626" radius={[4, 4, 0, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 italic">Aucune donnée disponible</div>
            )}
          </div>
        </div>

      </div>

      {/* Charts Grid Row 2: Compliance Timeline & Donut distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Timeline LineChart (2/3 col on desktop) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-3xs">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-blue-600" /> Historique & Évolution du Taux de Conformité
            </h3>
            <span className="text-[10px] text-slate-400 font-bold uppercase">Évolution journalière (%)</span>
          </div>
          <div className="h-64 w-full">
            {timelineStats.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timelineStats} margin={{ top: 15, right: 15, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="dateLabel" stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={10} domain={[0, 100]} tickFormatter={(val) => `${val}%`} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#1E293B", color: "#FFF", borderRadius: 12, border: "none", fontSize: 12 }}
                    formatter={(value) => [`${value}%`, "Taux de conformité"]}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="rate" 
                    stroke="#2563EB" 
                    strokeWidth={3} 
                    dot={{ r: 4, strokeWidth: 1 }} 
                    activeDot={{ r: 6 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 italic">Aucune donnée temporelle</div>
            )}
          </div>
        </div>

        {/* Global Distribution Donut (1/3 col on desktop) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-3xs flex flex-col justify-between">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <PieIcon className="w-4 h-4 text-blue-600" /> Distribution Globale Qualité
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Ratio conforme vs non-conforme</p>
          </div>

          <div className="h-44 w-full relative flex items-center justify-center">
            {pieData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                
                {/* Embedded centered percentage */}
                <div className="absolute text-center">
                  <div className="text-xl font-extrabold text-slate-900 font-display">{stats.rate}%</div>
                  <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Conforme</div>
                </div>
              </>
            ) : (
              <div className="text-xs text-slate-400 italic">Aucune donnée</div>
            )}
          </div>

          {/* Custom Labels list */}
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between p-1.5 rounded-lg bg-emerald-50 text-emerald-800 font-semibold">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 block"></span>
                Lots conformes
              </span>
              <span>{stats.compliant} lots ({stats.rate}%)</span>
            </div>
            <div className="flex items-center justify-between p-1.5 rounded-lg bg-red-50 text-red-800 font-semibold">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 block"></span>
                Déviations / Échecs
              </span>
              <span>{stats.anomalies} lots ({100 - stats.rate}%)</span>
            </div>
          </div>
        </div>

      </div>

      {/* Row 3: Dimensions Evolution Curves */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-3xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 border-b border-slate-100 pb-3 gap-2">
          <div>
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <Maximize2 className="w-4 h-4 text-blue-600" /> Évolution Temporelle des Dimensions par Lot
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Courbe de suivi des dimensions moyennes mesurées comparées aux valeurs cibles contractuelles.
            </p>
          </div>
          {selectedProductFilter === "all" ? (
            <span className="text-[9px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-md self-start sm:self-auto uppercase tracking-wide">
              Mode Multi-produit : Mesuré vs Cible
            </span>
          ) : (
            <span className="text-[9px] bg-blue-50 text-blue-700 border border-blue-100 font-bold px-2 py-0.5 rounded-md self-start sm:self-auto uppercase tracking-wide">
              Produit unique : {selectedProductFilter}
            </span>
          )}
        </div>

        <div className="h-72 w-full text-[10px]">
          {dimensionEvolutionData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dimensionEvolutionData} margin={{ top: 15, right: 15, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="dateLabel" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} domain={['auto', 'auto']} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1E293B", color: "#FFF", borderRadius: 12, border: "none", fontSize: 11 }}
                  labelFormatter={(label, payload) => {
                    if (payload && payload[0]) {
                      const data = payload[0].payload;
                      return `Lot: ${data.lotNumber} (${data.productName})`;
                    }
                    return label;
                  }}
                />
                
                {selectedProductFilter === "all" ? (
                  <>
                    <Line 
                      type="monotone" 
                      dataKey="Cible (mm)" 
                      stroke="#3b82f6" 
                      strokeWidth={1.5} 
                      strokeDasharray="4 4" 
                      dot={false}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="Mesuré (mm)" 
                      stroke="#10b981" 
                      strokeWidth={3} 
                      dot={{ r: 4, strokeWidth: 1 }} 
                      activeDot={{ r: 6 }} 
                    />
                  </>
                ) : (
                  <>
                    {dimensionEvolutionData[0] && (
                      <>
                        <ReferenceLine y={dimensionEvolutionData[0]["Cible (mm)"]} stroke="#3b82f6" strokeDasharray="4 4" label={{ value: 'Cible', position: 'insideRight', fill: '#3b82f6', fontSize: 8 }} />
                        <ReferenceLine y={dimensionEvolutionData[0]["Min (mm)"]} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Min', position: 'insideLeft', fill: '#ef4444', fontSize: 8 }} />
                        <ReferenceLine y={dimensionEvolutionData[0]["Max (mm)"]} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Max', position: 'insideLeft', fill: '#ef4444', fontSize: 8 }} />
                      </>
                    )}
                    <Line 
                      type="monotone" 
                      dataKey="Mesuré (mm)" 
                      stroke="#10b981" 
                      strokeWidth={3} 
                      dot={{ r: 4, strokeWidth: 1 }} 
                      activeDot={{ r: 6 }} 
                    />
                  </>
                )}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-slate-400 italic">
              Aucune donnée dimensionnelle disponible
            </div>
          )}
        </div>
      </div>

      {/* Recent anomalies / alerts (Continuous monitoring of quality) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-3xs">
        <div className="flex items-center justify-between mb-3.5 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-500" /> Journal de Surveillance des Anomalies Actives
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Les 5 dernières fiches avec déviations pour analyse immédiate.
            </p>
          </div>
          <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded-lg">
            Alerte Qualité
          </span>
        </div>

        {recentAnomaliesList.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase text-[9px] tracking-wider">
                  <th className="py-2.5 px-2">Date / Heure</th>
                  <th className="py-2.5 px-2">Lot & Machine</th>
                  <th className="py-2.5 px-2">Produit</th>
                  <th className="py-2.5 px-2">Détails des Écarts Détectés</th>
                  <th className="py-2.5 px-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {recentAnomaliesList.map((rec) => {
                  const rDate = rec.date ? new Date(rec.date) : new Date();
                  const dateStr = rDate.toLocaleDateString("fr-FR") + " " + rDate.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
                  
                  return (
                    <tr key={rec.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                      <td className="py-2.5 px-2 text-slate-500 font-mono font-medium">{dateStr}</td>
                      <td className="py-2.5 px-2 font-semibold">
                        <span className="text-slate-800 block">{rec.lotNumber}</span>
                        <span className="text-[10px] text-slate-400">{rec.machine}</span>
                      </td>
                      <td className="py-2.5 px-2 text-slate-600">
                        <span className="font-semibold text-slate-700 block">{rec.productCode}</span>
                        <span className="text-[10px] block truncate max-w-[150px]">{rec.productName}</span>
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="flex flex-col gap-1 max-w-sm md:max-w-md lg:max-w-xl">
                          {rec.deviationsList && rec.deviationsList.length > 0 ? (
                            rec.deviationsList.map((dev, idx) => (
                              <span key={idx} className="inline-flex items-center gap-1 text-[11px] text-red-600 font-semibold bg-red-50/50 px-2 py-0.5 rounded border border-red-100/50">
                                <span className="w-1 h-1 rounded-full bg-red-500"></span>
                                {dev}
                              </span>
                            ))
                          ) : (
                            <span className="text-[11px] text-red-500 bg-red-50 px-2 py-0.5 rounded">Déviation d'aspect visuel / de formule</span>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-right">
                        <button
                          onClick={() => onViewRecord(rec)}
                          className="bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-600 font-bold px-2.5 py-1 rounded-lg text-[11px] transition-all"
                        >
                          Consulter
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-slate-400 italic text-xs flex flex-col items-center justify-center gap-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-500" />
            <span>Aucune anomalie enregistrée. Toutes les lignes d'extrusion sont stables !</span>
          </div>
        )}
      </div>

    </div>
  );
}
