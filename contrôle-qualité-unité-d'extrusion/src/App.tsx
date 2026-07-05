import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ClipboardList, 
  History, 
  Sliders, 
  FileText, 
  Cpu, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2,
  Settings,
  Bell,
  LayoutDashboard
} from "lucide-react";
import { ProductType, ControlRecord } from "./types";
import ProductSettings from "./components/ProductSettings";
import ControlForm from "./components/ControlForm";
import ControlRegistry from "./components/ControlRegistry";
import ReportPDF from "./components/ReportPDF";
import Dashboard from "./components/Dashboard";
import {
  useFirestoreSync,
  saveProductToFirebase,
  deleteProductFromFirebase,
  saveRecordToFirebase,
  deleteRecordFromFirebase
} from "./firebase";

export default function App() {
  // Sync state from Firebase in real-time
  const { products, records, loading } = useFirestoreSync();
  
  // Navigation tabs: 'dashboard' | 'form' | 'registry' | 'products' | 'report'
  const [activeTab, setActiveTab] = useState<"dashboard" | "form" | "registry" | "products" | "report">("dashboard");
  
  // State for active control session or editing record
  const [editingRecord, setEditingRecord] = useState<ControlRecord | null>(null);
  
  // State for actively viewed report in 'report' page
  const [selectedReport, setSelectedReport] = useState<ControlRecord | null>(null);

  // Sync state helpers
  const handleAddProduct = (newProduct: ProductType) => {
    saveProductToFirebase(newProduct);
  };

  const handleUpdateProduct = (updatedProduct: ProductType) => {
    saveProductToFirebase(updatedProduct);
  };

  const handleDeleteProduct = (id: string) => {
    deleteProductFromFirebase(id);
  };

  const handleSaveRecord = (record: ControlRecord) => {
    saveRecordToFirebase(record);
    
    // Automatically view the generated PDF of the newly saved record
    setSelectedReport(record);
    setEditingRecord(null);
    setActiveTab("report");
  };

  const handleDeleteRecord = (id: string) => {
    deleteRecordFromFirebase(id);
    
    // If the deleted record was being viewed, clear it
    if (selectedReport && selectedReport.id === id) {
      setSelectedReport(null);
    }
  };

  const handleEditRecord = (record: ControlRecord) => {
    setEditingRecord(record);
    setActiveTab("form");
  };

  const handleViewReport = (record: ControlRecord) => {
    setSelectedReport(record);
    setActiveTab("report");
  };

  const handleAddNewRecord = () => {
    setEditingRecord(null);
    setActiveTab("form");
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-[#F1F5F9] flex flex-col items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-lg text-center space-y-4 max-w-xs w-full">
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-blue-100"></div>
            <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin"></div>
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm tracking-tight font-display">Synchronisation Cloud...</h3>
            <p className="text-xs text-slate-500 mt-1">Connexion à la base de données OfficePlast</p>
          </div>
          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full text-[9px] font-extrabold border border-emerald-100">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            BASE SÉCURISÉE
          </span>
        </div>
      </div>
    );
  }

  // Get total current live alarms on the production line
  const recentDeviations = records.slice(0, 5).filter(r => r.hasDeviations);

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-800 flex flex-col font-sans select-none pb-24 md:pb-6">
      
      {/* Dynamic Industrial Top Header */}
      <header className="bg-[#1E293B] text-white shadow-md sticky top-0 z-50 border-b border-slate-700/50">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-blue-600 p-2 rounded-xl text-white shadow-xs shadow-blue-500/20">
              <Cpu className="w-5 h-5 sm:w-6 sm:h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] sm:text-xs font-bold uppercase text-blue-400 tracking-wider font-display block">
                Atelier Extrusion Plastique
              </span>
              <h1 className="text-sm sm:text-lg font-black tracking-tight font-display text-white">
                CONTRÔLE QUALITÉ UNITÉ D'EXTRUSION
              </h1>
            </div>
          </div>

          {/* Quick Alert Counter status */}
          <div className="flex items-center gap-2">
            {recentDeviations.length > 0 ? (
              <div className="bg-amber-500/10 border border-amber-500/30 text-amber-300 px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 animate-pulse">
                <Bell className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Alertes actives :</span>
                <strong>{recentDeviations.length}</strong>
              </div>
            ) : (
              <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Lignes stables</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* Desktop Top Tab Navigation */}
        <div className="hidden md:flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-3xs max-w-4xl mx-auto mb-8">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-bold tracking-wide transition-all ${
              activeTab === "dashboard"
                ? "bg-blue-600 text-white shadow-xs shadow-blue-500/10"
                : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" /> Tableau de Bord
          </button>

          <button
            onClick={() => { setActiveTab("form"); setEditingRecord(null); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-bold tracking-wide transition-all ${
              activeTab === "form"
                ? "bg-blue-600 text-white shadow-xs shadow-blue-500/10"
                : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <ClipboardList className="w-4 h-4" /> Saisie Fiche
          </button>
          
          <button
            onClick={() => setActiveTab("registry")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-bold tracking-wide transition-all ${
              activeTab === "registry"
                ? "bg-blue-600 text-white shadow-xs shadow-blue-500/10"
                : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <History className="w-4 h-4" /> Registre de contrôle
          </button>

          <button
            onClick={() => setActiveTab("products")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-bold tracking-wide transition-all ${
              activeTab === "products"
                ? "bg-blue-600 text-white shadow-xs shadow-blue-500/10"
                : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <Sliders className="w-4 h-4" /> Fiches Techniques
          </button>

          <button
            onClick={() => {
              // If no specific report is selected, auto-select the latest one
              if (!selectedReport && records.length > 0) {
                setSelectedReport(records[0]);
              }
              setActiveTab("report");
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-bold tracking-wide transition-all ${
              activeTab === "report"
                ? "bg-blue-600 text-white shadow-xs shadow-blue-500/10"
                : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <FileText className="w-4 h-4" /> Rapport PDF
          </button>
        </div>

        {/* Tab view contents with motion fade-in */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            
            {/* TAB: Tableau de Bord */}
            {activeTab === "dashboard" && (
              <Dashboard
                records={records}
                products={products}
                onViewRecord={handleViewReport}
                isLive={!loading}
              />
            )}

            {/* TAB: Saisie de Contrôle */}
            {activeTab === "form" && (
              <ControlForm
                products={products}
                onSaveRecord={handleSaveRecord}
                initialRecord={editingRecord}
                onCancel={() => {
                  setEditingRecord(null);
                  setActiveTab("registry");
                }}
              />
            )}

            {/* TAB: Registre de Contrôle */}
            {activeTab === "registry" && (
              <ControlRegistry
                records={records}
                onDeleteRecord={handleDeleteRecord}
                onEditRecord={handleEditRecord}
                onViewReport={handleViewReport}
                onAddNewRecord={handleAddNewRecord}
              />
            )}

            {/* TAB: Fiches Techniques */}
            {activeTab === "products" && (
              <ProductSettings
                products={products}
                onAddProduct={handleAddProduct}
                onUpdateProduct={handleUpdateProduct}
                onDeleteProduct={handleDeleteProduct}
              />
            )}

            {/* TAB: Rapport PDF */}
            {activeTab === "report" && (
              selectedReport ? (
                <ReportPDF
                  record={selectedReport}
                  products={products}
                  onBack={() => setActiveTab("registry")}
                />
              ) : (
                <div className="max-w-xl mx-auto bg-white rounded-2xl border border-gray-150 p-8 text-center space-y-4 shadow-sm">
                  <div className="mx-auto w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center">
                    <FileText className="w-6 h-6 text-gray-400" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-900 font-display">Aucun rapport sélectionné</h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Sélectionnez une fiche de contrôle dans le <strong>Registre</strong> ou soumettez un nouveau contrôle qualité pour visualiser et télécharger sa fiche PDF.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("registry")}
                    className="inline-block bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs py-2 px-4 rounded-xl transition-all"
                  >
                    Aller au Registre
                  </button>
                </div>
              )
            )}

          </motion.div>
        </AnimatePresence>
      </main>

      {/* Pinned Bottom Navigation Bar for Mobile Phones (Thumb-friendly) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#1E293B] border-t border-slate-700/50 text-white z-50 flex justify-around p-2.5 pb-5 px-4 shadow-xl">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`flex flex-col items-center gap-1 focus:outline-none transition-all ${
            activeTab === "dashboard" ? "text-blue-400 font-bold scale-105" : "text-slate-400 hover:text-white"
          }`}
          id="mobile-nav-dashboard"
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[9px]">T. de Bord</span>
        </button>

        <button
          onClick={() => { setActiveTab("form"); setEditingRecord(null); }}
          className={`flex flex-col items-center gap-1 focus:outline-none transition-all ${
            activeTab === "form" ? "text-blue-400 font-bold scale-105" : "text-slate-400 hover:text-white"
          }`}
          id="mobile-nav-form"
        >
          <ClipboardList className="w-5 h-5" />
          <span className="text-[9px]">Saisie</span>
        </button>

        <button
          onClick={() => setActiveTab("registry")}
          className={`flex flex-col items-center gap-1 focus:outline-none transition-all ${
            activeTab === "registry" ? "text-blue-400 font-bold scale-105" : "text-slate-400 hover:text-white"
          }`}
          id="mobile-nav-registry"
        >
          <History className="w-5 h-5" />
          <span className="text-[9px]">Registre</span>
        </button>

        <button
          onClick={() => setActiveTab("products")}
          className={`flex flex-col items-center gap-1 focus:outline-none transition-all ${
            activeTab === "products" ? "text-blue-400 font-bold scale-105" : "text-slate-400 hover:text-white"
          }`}
          id="mobile-nav-products"
        >
          <Sliders className="w-5 h-5" />
          <span className="text-[9px]">Fiches</span>
        </button>

        <button
          onClick={() => {
            if (!selectedReport && records.length > 0) {
              setSelectedReport(records[0]);
            }
            setActiveTab("report");
          }}
          className={`flex flex-col items-center gap-1 focus:outline-none transition-all ${
            activeTab === "report" ? "text-blue-400 font-bold scale-105" : "text-slate-400 hover:text-white"
          }`}
          id="mobile-nav-report"
        >
          <FileText className="w-5 h-5" />
          <span className="text-[9px]">PDF</span>
        </button>
      </nav>
    </div>
  );
}
