import React from "react";
import { ControlRecord, ProductType } from "../types";
import { jsPDF } from "jspdf";
import { 
  FileDown, 
  Printer, 
  ArrowLeft, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  ClipboardCheck,
  Thermometer,
  Zap,
  Layers,
  Maximize2,
  Signature
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  Line
} from "recharts";

interface ReportPDFProps {
  record: ControlRecord;
  products: ProductType[];
  onBack: () => void;
}

export default function ReportPDF({ record, products, onBack }: ReportPDFProps) {
  const product = products.find((p) => p.id === record.productId);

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

  // Helper to determine single parameter conformance
  const isTempConforme = (val: number, target: number, tol: number) => {
    return val >= target - tol && val <= target + tol;
  };

  const isThicknessConforme = (val: number, prod: ProductType) => {
    return val >= prod.thicknessMin && val <= prod.thicknessMax;
  };

  const isDimensionConforme = (val: number, prod: ProductType) => {
    return val >= prod.dimensionMin && val <= prod.dimensionMax;
  };

  const isCoronaConforme = (val: number | undefined, prod: ProductType) => {
    if (!prod.hasCorona) return true;
    if (val === undefined) return false;
    return val >= prod.coronaMin && val <= prod.coronaMax;
  };

  const triggerPrint = () => {
    window.print();
  };

  // NATIVE VECTOR GRAPH DRAWING IN jsPDF
  const drawThicknessCurveInPDF = (doc: jsPDF, x: number, y: number, width: number, height: number) => {
    // Draw container card
    doc.setDrawColor(218, 224, 233);
    doc.setFillColor(250, 251, 253);
    doc.rect(x, y, width, height, "FD");

    // Title label
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(30, 41, 59);
    doc.text("Graphique d'évolution de l'épaisseur (Moyenne par plaque en µm)", x + 4, y + 4.5);

    if (!record.thicknessMatrix || record.thicknessMatrix.length === 0) {
      doc.setFont("Helvetica", "italic");
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.text("Données de la matrice d'épaisseur non renseignées.", x + (width / 2) - 28, y + (height / 2) + 1);
      return;
    }

    const minVal = product ? product.thicknessMin : 40;
    const maxVal = product ? product.thicknessMax : 60;
    const targetVal = product ? product.targetThickness : 50;

    // Scale calculations
    const yMinLimit = Math.max(0, minVal - 6);
    const yMaxLimit = maxVal + 6;
    const yRange = yMaxLimit - yMinLimit || 1;

    const getChartY = (val: number) => {
      const ratio = (val - yMinLimit) / yRange;
      const clampedRatio = Math.max(0, Math.min(1, ratio));
      return y + height - 7 - (clampedRatio * (height - 14));
    };

    // Draw reference limits
    doc.setLineWidth(0.15);

    // Target Line (Blue)
    doc.setDrawColor(59, 130, 246);
    const targetY = getChartY(targetVal);
    doc.line(x + 12, targetY, x + width - 12, targetY);
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(6);
    doc.setTextColor(59, 130, 246);
    doc.text(`Cible (${targetVal})`, x + width - 24, targetY - 0.8);

    // Min Limit (Red)
    doc.setDrawColor(239, 68, 68);
    const minY = getChartY(minVal);
    doc.line(x + 12, minY, x + width - 12, minY);
    doc.setTextColor(239, 68, 68);
    doc.text(`Min (${minVal})`, x + 13, minY + 2);

    // Max Limit (Red)
    const maxY = getChartY(maxVal);
    doc.line(x + 12, maxY, x + width - 12, maxY);
    doc.text(`Max (${maxVal})`, x + 13, maxY - 0.8);

    // Prepare plate points
    const points = record.thicknessMatrix.map((row, idx) => {
      const sum = row.reduce((a, b) => a + b, 0);
      const avg = Number((sum / row.length).toFixed(1));
      return {
        px: x + 15 + (idx * (width - 30) / 9),
        py: getChartY(avg),
        val: avg
      };
    });

    // Draw lines connecting points
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.35);
    for (let i = 0; i < points.length - 1; i++) {
      doc.line(points[i].px, points[i].py, points[i + 1].px, points[i + 1].py);
    }

    // Draw dots and text labels
    points.forEach((p, idx) => {
      doc.setFillColor(15, 23, 42);
      doc.circle(p.px, p.py, 0.7, "F");

      // X Axis Label
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(5.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`Pl${idx + 1}`, p.px - 1.8, y + height - 2.2);

      // Value label
      doc.setFontSize(5);
      doc.setTextColor(30, 41, 59);
      doc.text(`${p.val}`, p.px - 2, p.py - 1.5);
    });

    doc.setLineWidth(0.2); // Restore default line width
  };

  // PROGRAMMATIC PDF GENERATION VIA jsPDF
  const generatePDF = () => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    // Color definitions
    const primaryColor = [30, 41, 59]; // Deep Slate for Professional Polish
    const darkTextColor = [17, 24, 39]; // Charcoal
    const lightBgColor = [249, 250, 251]; // Off-white
    const alertRed = [239, 68, 68];
    const borderGray = [229, 231, 235];

    // Page layout settings
    let y = 15;
    const margin = 15;
    const pageWidth = doc.internal.pageSize.getWidth();
    const contentWidth = pageWidth - (margin * 2);

    // Document Title Header Box
    doc.setFillColor(30, 41, 59); // deep slate
    doc.rect(margin, y, contentWidth, 22, "F");
    
    doc.setTextColor(255, 255, 255);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(14);
    doc.text("FICHE DE CONTRÔLE QUALITÉ EXTRUSION", margin + 6, y + 9);
    
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);
    doc.text("Conformité Procédé & Produit - ISO 9001", margin + 6, y + 15);
    doc.text(`Rapport N° : EXT-${record.id.slice(-6).toUpperCase()}`, margin + contentWidth - 55, y + 10);
    doc.text(`Émis le : ${formatDate(record.date).split(" ")[0]}`, margin + contentWidth - 55, y + 15);
    
    y += 28;

    // SECTION 1 : METADATA (Informations de Production)
    doc.setFillColor(243, 244, 246); // gray-100
    doc.rect(margin, y, contentWidth, 6, "F");
    doc.setTextColor(55, 65, 81);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(9);
    doc.text("1. INFORMATIONS GÉNÉRALES DE PRODUCTION", margin + 3, y + 4.5);
    
    y += 9;

    // Meta details layout
    doc.setFontSize(8.5);
    doc.setTextColor(17, 24, 39);
    doc.setFont("Helvetica", "bold");
    doc.text("Contrôleur Qualité :", margin, y);
    doc.setFont("Helvetica", "normal");
    doc.text(record.inspector, margin + 35, y);

    doc.setFont("Helvetica", "bold");
    doc.text("Numéro de Lot :", margin + 90, y);
    doc.setFont("Helvetica", "normal");
    doc.text(record.lotNumber, margin + 115, y);

    y += 6;
    doc.setFont("Helvetica", "bold");
    doc.text("Machine / Ligne :", margin, y);
    doc.setFont("Helvetica", "normal");
    doc.text(record.machine, margin + 35, y);

    doc.setFont("Helvetica", "bold");
    doc.text("Date & Heure :", margin + 90, y);
    doc.setFont("Helvetica", "normal");
    doc.text(formatDate(record.date), margin + 115, y);

    y += 6;
    doc.setFont("Helvetica", "bold");
    doc.text("Produit fabriqué :", margin, y);
    doc.setFont("Helvetica", "normal");
    doc.text(`${record.productName} (${record.productCode})`, margin + 35, y);

    y += 10;

    // SECTION 2 : TECHNICAL SPECIFICATION (Fiche Technique de Référence)
    doc.setFillColor(243, 244, 246);
    doc.rect(margin, y, contentWidth, 6, "F");
    doc.setTextColor(55, 65, 81);
    doc.setFont("Helvetica", "bold");
    doc.text("2. SPÉCIFICATIONS TECHNIQUES & FORMULATION", margin + 3, y + 4.5);
    
    y += 9;
    doc.setFontSize(8.5);
    doc.setTextColor(17, 24, 39);
    doc.setFont("Helvetica", "bold");
    doc.text("Note de Mélange / Dosage :", margin, y);
    doc.setFont("Helvetica", "normal");
    
    const splitBlend = doc.splitTextToSize(product?.blendNote || record.blendNotes || "Formulation standard non spécifiée.", contentWidth - 45);
    doc.text(splitBlend, margin + 42, y);
    
    y += (splitBlend.length * 4.5) + 3;

    // SECTION 3 : TEMPERATURES PROFILE TABLE
    doc.setFillColor(243, 244, 246);
    doc.rect(margin, y, contentWidth, 6, "F");
    doc.setTextColor(55, 65, 81);
    doc.setFont("Helvetica", "bold");
    doc.text("3. PROFIL DES TEMPÉRATURES DE PROCESSUS", margin + 3, y + 4.5);

    y += 9;

    // Table Headers
    doc.setFillColor(249, 250, 251);
    doc.rect(margin, y, contentWidth, 7, "F");
    doc.setDrawColor(229, 231, 235);
    doc.line(margin, y, margin + contentWidth, y);
    doc.line(margin, y + 7, margin + contentWidth, y + 7);

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(75, 85, 99);
    doc.text("Zone de l'extrudeuse", margin + 4, y + 4.5);
    doc.text("Cible standard (°C)", margin + 50, y + 4.5);
    doc.text("Tolérance", margin + 90, y + 4.5);
    doc.text("Valeur Mesurée (°C)", margin + 120, y + 4.5);
    doc.text("Statut", margin + 155, y + 4.5);

    y += 7;

    const renderTableRow = (label: string, targetVal: number, measuredVal: number, tol: number) => {
      const isOk = isTempConforme(measuredVal, targetVal, tol);
      
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(17, 24, 39);
      doc.text(label, margin + 4, y + 4.5);
      doc.text(`${targetVal}°C`, margin + 50, y + 4.5);
      doc.text(`±${tol}°C`, margin + 90, y + 4.5);
      
      if (!isOk) {
        doc.setTextColor(239, 68, 68); // Red
        doc.setFont("Helvetica", "bold");
      }
      doc.text(`${measuredVal}°C`, margin + 120, y + 4.5);
      
      if (isOk) {
        doc.setTextColor(16, 185, 129); // Green
        doc.setFont("Helvetica", "bold");
        doc.text("CONFORME", margin + 155, y + 4.5);
      } else {
        doc.setTextColor(239, 68, 68); // Red
        doc.setFont("Helvetica", "bold");
        doc.text("DÉVIATION", margin + 155, y + 4.5);
      }
      doc.setFont("Helvetica", "normal");
      doc.setTextColor(17, 24, 39);

      doc.line(margin, y + 6.5, margin + contentWidth, y + 6.5);
      y += 6.5;
    };

    if (product) {
      renderTableRow("Zone de Chauffe 1", product.targetTemp1, record.temp1, product.tempTolerance);
      renderTableRow("Zone de Chauffe 2", product.targetTemp2, record.temp2, product.tempTolerance);
      renderTableRow("Zone de Chauffe 3", product.targetTemp3, record.temp3, product.tempTolerance);
      renderTableRow("Zone de Chauffe 4", product.targetTemp4, record.temp4, product.tempTolerance);
      renderTableRow("Filière / Tête d'extrusion", product.targetTempFiliere, record.tempFiliere, product.tempTolerance);
    }

    y += 6;

    // SECTION 4 : PHYSICAL CRITERIA AND CORONA
    doc.setFillColor(243, 244, 246);
    doc.rect(margin, y, contentWidth, 6, "F");
    doc.setTextColor(55, 65, 81);
    doc.setFont("Helvetica", "bold");
    doc.text("4. CRITÈRES GÉOMÉTRIQUES, CHIMIQUES & ASPECT VISUEL", margin + 3, y + 4.5);

    y += 9;

    // Table Headers
    doc.setFillColor(249, 250, 251);
    doc.rect(margin, y, contentWidth, 7, "F");
    doc.line(margin, y, margin + contentWidth, y);
    doc.line(margin, y + 7, margin + contentWidth, y + 7);

    doc.setFont("Helvetica", "bold");
    doc.text("Paramètre Contrôlé", margin + 4, y + 4.5);
    doc.text("Spécifications / Plage", margin + 50, y + 4.5);
    doc.text("Valeur Mesurée", margin + 120, y + 4.5);
    doc.text("Statut", margin + 155, y + 4.5);

    y += 7;

    // Blend Dosage
    doc.setFont("Helvetica", "normal");
    doc.text("Dosage de formulation", margin + 4, y + 4.5);
    doc.text("Matières & Additifs conformes", margin + 50, y + 4.5);
    doc.setFont("Helvetica", record.blendOk ? "normal" : "bold");
    if (!record.blendOk) doc.setTextColor(239, 68, 68);
    doc.text(record.blendOk ? "Conforme" : "Anomalie", margin + 120, y + 4.5);
    doc.setFont("Helvetica", "bold");
    if (record.blendOk) {
      doc.setTextColor(16, 185, 129);
      doc.text("CONFORME", margin + 155, y + 4.5);
    } else {
      doc.setTextColor(239, 68, 68);
      doc.text("ANOMALIE", margin + 155, y + 4.5);
    }
    doc.line(margin, y + 6.5, margin + contentWidth, y + 6.5);
    y += 6.5;

    // Corona Treatment if applicable
    if (product?.hasCorona) {
      const isC = isCoronaConforme(record.coronaValue, product);
      doc.setFont("Helvetica", "normal");
      doc.setTextColor(17, 24, 39);
      doc.text("Traitement Corona", margin + 4, y + 4.5);
      
      const face1Text = record.coronaFace1 !== undefined ? `Face 1: ${record.coronaFace1}` : "";
      const face2Text = record.coronaFace2 ? `Face 2: ${record.coronaFace2}` : "";
      const details = [face1Text, face2Text].filter(Boolean).join(" | ");

      doc.text(`${product.targetCorona} Dyne (${product.coronaMin} - ${product.coronaMax})`, margin + 50, y + 4.5);
      
      doc.setFont("Helvetica", isC ? "normal" : "bold");
      if (!isC) doc.setTextColor(239, 68, 68);
      doc.text(`${record.coronaValue} Dyne (${details})`, margin + 115, y + 4.5);
      
      doc.setFont("Helvetica", "bold");
      if (isC) {
        doc.setTextColor(16, 185, 129);
        doc.text("CONFORME", margin + 155, y + 4.5);
      } else {
        doc.setTextColor(239, 68, 68);
        doc.text("DÉVIATION", margin + 155, y + 4.5);
      }
      doc.line(margin, y + 6.5, margin + contentWidth, y + 6.5);
      y += 6.5;
    }

    // Thickness
    if (product) {
      const isTh = isThicknessConforme(record.thickness, product);
      doc.setFont("Helvetica", "normal");
      doc.setTextColor(17, 24, 39);
      doc.text(`Épaisseur (${product.thicknessUnit})`, margin + 4, y + 4.5);
      doc.text(`${product.targetThickness} ${product.thicknessUnit} (${product.thicknessMin} - ${product.thicknessMax})`, margin + 50, y + 4.5);
      
      doc.setFont("Helvetica", isTh ? "normal" : "bold");
      if (!isTh) doc.setTextColor(239, 68, 68);
      doc.text(`${record.thickness} ${product.thicknessUnit}`, margin + 120, y + 4.5);
      
      doc.setFont("Helvetica", "bold");
      if (isTh) {
        doc.setTextColor(16, 185, 129);
        doc.text("CONFORME", margin + 155, y + 4.5);
      } else {
        doc.setTextColor(239, 68, 68);
        doc.text("DÉVIATION", margin + 155, y + 4.5);
      }
      doc.line(margin, y + 6.5, margin + contentWidth, y + 6.5);
      y += 6.5;
    }

    // Dimensions
    if (product) {
      const isDim = isDimensionConforme(record.dimension, product);
      doc.setFont("Helvetica", "normal");
      doc.setTextColor(17, 24, 39);
      doc.text("Largeur / Diamètre", margin + 4, y + 4.5);
      doc.text(`${product.targetDimension} mm (${product.dimensionMin} - ${product.dimensionMax})`, margin + 50, y + 4.5);
      
      doc.setFont("Helvetica", isDim ? "normal" : "bold");
      if (!isDim) doc.setTextColor(239, 68, 68);
      doc.text(`${record.dimension} mm`, margin + 120, y + 4.5);
      
      doc.setFont("Helvetica", "bold");
      if (isDim) {
        doc.setTextColor(16, 185, 129);
        doc.text("CONFORME", margin + 155, y + 4.5);
      } else {
        doc.setTextColor(239, 68, 68);
        doc.text("DÉVIATION", margin + 155, y + 4.5);
      }
      doc.line(margin, y + 6.5, margin + contentWidth, y + 6.5);
      y += 6.5;
    }

    // Fragility of plates
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(17, 24, 39);
    doc.text("Fragilité des plaques", margin + 4, y + 4.5);
    doc.text("Test pliage sans rupture", margin + 50, y + 4.5);
    doc.setFont("Helvetica", record.fragilityOk ? "normal" : "bold");
    if (record.fragilityOk === false) doc.setTextColor(239, 68, 68);
    doc.text(record.fragilityOk ? "Résistant / OK" : "Fragile", margin + 120, y + 4.5);
    doc.setFont("Helvetica", "bold");
    if (record.fragilityOk) {
      doc.setTextColor(16, 185, 129);
      doc.text("CONFORME", margin + 155, y + 4.5);
    } else {
      doc.setTextColor(239, 68, 68);
      doc.text("ANOMALIE", margin + 155, y + 4.5);
    }
    doc.line(margin, y + 6.5, margin + contentWidth, y + 6.5);
    y += 6.5;

    // Color Control
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(17, 24, 39);
    doc.text("Contrôle de la Couleur", margin + 4, y + 4.5);
    doc.text(`Teinte : ${record.productColor || "Standard"}`, margin + 50, y + 4.5);
    doc.setFont("Helvetica", record.colorOk ? "normal" : "bold");
    if (record.colorOk === false) doc.setTextColor(239, 68, 68);
    const colorMeasureText = record.colorDeltaE ? `dE : ${record.colorDeltaE}` : "Conforme";
    doc.text(record.colorOk ? colorMeasureText : "Écart Teinte", margin + 115, y + 4.5);
    doc.setFont("Helvetica", "bold");
    if (record.colorOk) {
      doc.setTextColor(16, 185, 129);
      doc.text("CONFORME", margin + 155, y + 4.5);
    } else {
      doc.setTextColor(239, 68, 68);
      doc.text("DÉVIATION", margin + 155, y + 4.5);
    }
    doc.line(margin, y + 6.5, margin + contentWidth, y + 6.5);
    y += 6.5;

    // Surface condition
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(17, 24, 39);
    doc.text("Aspect / État de surface", margin + 4, y + 4.5);
    const splitSurfSpec = doc.splitTextToSize(product?.surfaceConditionTarget || "Aspect homogène lisse", 60);
    doc.text(splitSurfSpec, margin + 50, y + 4.5);
    
    doc.setFont("Helvetica", record.surfaceOk ? "normal" : "bold");
    if (!record.surfaceOk) doc.setTextColor(239, 68, 68);
    doc.text(record.surfaceOk ? "Lisse, Conforme" : "Déviation Aspect", margin + 120, y + 4.5);
    
    doc.setFont("Helvetica", "bold");
    if (record.surfaceOk) {
      doc.setTextColor(16, 185, 129);
      doc.text("CONFORME", margin + 155, y + 4.5);
    } else {
      doc.setTextColor(239, 68, 68);
      doc.text("HORS NORMES", margin + 155, y + 4.5);
    }
    doc.line(margin, y + 8, margin + contentWidth, y + 8);
    y += 14;

    // SECTION 5 : THICKNESS CONTROL CURVE (User request)
    doc.setFillColor(243, 244, 246);
    doc.rect(margin, y, contentWidth, 6, "F");
    doc.setTextColor(55, 65, 81);
    doc.setFont("Helvetica", "bold");
    doc.text("5. COURBE DE CONTRÔLE D'ÉPAISSEUR DES PLAQUES", margin + 3, y + 4.5);

    y += 9;
    
    // Draw vector thickness evolution curve on PDF
    drawThicknessCurveInPDF(doc, margin, y, contentWidth, 30);
    
    y += 36;

    // SECTION 6 : OBSERVATIONS & SIGNATURE (Renamed section count)
    doc.setFillColor(243, 244, 246);
    doc.rect(margin, y, contentWidth, 6, "F");
    doc.setTextColor(55, 65, 81);
    doc.setFont("Helvetica", "bold");
    doc.text("6. CONCLUSION TECHNIQUE & SIGNATURE QUALITÉ", margin + 3, y + 4.5);

    y += 9;
    doc.setFontSize(8);
    doc.setTextColor(17, 24, 39);
    doc.setFont("Helvetica", "bold");
    doc.text("Observations / Décisions d'ingénierie :", margin, y);
    doc.setFont("Helvetica", "normal");
    const splitComment = doc.splitTextToSize(record.comment || "Aucun commentaire particulier. Le lot s'est comporté normalement conformément au cahier des charges d'extrusion.", contentWidth - 10);
    doc.text(splitComment, margin, y + 4);

    y += (splitComment.length * 4) + 12;

    // Signatures blocks (Chef d'atelier completely removed as requested)
    const sigY = y;
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, sigY, margin + 75, sigY);

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8);
    doc.text("VISA DU CONTROLEUR QUALITÉ", margin, sigY + 4.5);
    doc.setFont("Helvetica", "normal");
    doc.text(record.inspector, margin, sigY + 9);
    doc.text("Rapport visé électroniquement pour conformité", margin, sigY + 13);

    // Save the PDF
    doc.save(`fiche_controle_${record.lotNumber}_${record.productCode}.pdf`);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6" id="report-pdf-page">
      {/* Header Bar */}
      <div className="flex items-center justify-between no-print gap-4">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-bold text-gray-700 hover:bg-gray-100 transition-all bg-white"
        >
          <ArrowLeft className="w-4 h-4" /> Retour au registre
        </button>

        <div className="flex gap-2">
          <button
            onClick={triggerPrint}
            className="flex items-center gap-1.5 px-3.5 py-1.5 border border-gray-300 rounded-lg text-xs font-bold text-gray-700 hover:bg-gray-150 transition-all bg-white"
          >
            <Printer className="w-4 h-4" /> Imprimer / PDF système
          </button>
          <button
            onClick={generatePDF}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/10 cursor-pointer"
            id="download-pdf-btn"
          >
            <FileDown className="w-4 h-4" /> Télécharger Fiche PDF
          </button>
        </div>
      </div>

      {/* Printable Sheet View */}
      <div className="bg-white rounded-xl border border-gray-200/90 shadow-md p-6 sm:p-10 space-y-6 print-card relative">
        
        {/* Header Block with ISO-9001 and metadata info */}
        <div className="border-b-2 border-slate-700 pb-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">
              PROCÉDURE QUALITÉ EXTRUSION • FO-QUAL-EXT-01
            </span>
            <h1 className="text-xl sm:text-2xl font-black font-display text-gray-900">
              FICHE DE CONTRÔLE DE PRODUCTION
            </h1>
            <p className="text-xs text-gray-500">
              Rapport d'épreuve de conformité en continu de l'extrudeuse plastique.
            </p>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 shrink-0 text-right font-mono text-xs text-slate-900">
            <p className="font-bold text-slate-800">ID RAPPORT : EXT-{record.id.slice(-6).toUpperCase()}</p>
            <p className="text-[10px] text-slate-500">Date d'édition : {formatDate(record.date)}</p>
          </div>
        </div>

        {/* Global Conformity Announcement Badge */}
        {record.hasDeviations ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-bold text-red-900 block uppercase tracking-wider">
                Attention : Déviation de production enregistrée
              </span>
              <p className="text-red-800 mt-1">
                Cette fiche présente {record.deviationsList.length} paramètre(s) technique(s) en dehors des tolérances nominales configurées sur site.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-bold text-emerald-900 block uppercase tracking-wider">
                Produit Certifié Conforme
              </span>
              <p className="text-emerald-800 mt-1">
                Tous les points de contrôle du procédé et de la matière sont conformes à la fiche de réglage.
              </p>
            </div>
          </div>
        )}

        {/* Metadata section 2 columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="bg-gray-50/50 p-4 rounded-xl border border-gray-150 space-y-2">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
              Paramètres Opérationnels
            </span>
            <p className="text-gray-600">
              Contrôleur Qualité : <strong className="text-gray-900 font-semibold">{record.inspector}</strong>
            </p>
            <p className="text-gray-600">
              Ligne d'Extrusion / Machine : <strong className="text-gray-900 font-semibold">{record.machine}</strong>
            </p>
            <p className="text-gray-600">
              Heure du contrôle : <strong className="text-gray-900 font-semibold">{formatDate(record.date)}</strong>
            </p>
          </div>
          <div className="bg-gray-50/50 p-4 rounded-xl border border-gray-150 space-y-2">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
              Fiche Produit Sélectionnée
            </span>
            <p className="text-gray-600">
              Code produit : <strong className="text-gray-900 font-semibold">{record.productCode}</strong>
            </p>
            <p className="text-gray-600">
              Référence : <strong className="text-gray-900 font-semibold">{record.productName}</strong>
            </p>
            <p className="text-gray-600">
              Numéro de Lot : <strong className="text-gray-900 font-mono font-bold text-emerald-900 bg-emerald-50 px-1.5 py-0.5 rounded">{record.lotNumber}</strong>
            </p>
          </div>
        </div>

        {/* Note de Mélange */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1">
            <ClipboardCheck className="w-4 h-4 text-amber-500" /> Formulation & Mélange d'extrusion
          </h3>
          <div className="bg-amber-50/40 p-3 rounded-lg border border-amber-100 text-xs">
            <p className="text-amber-950 font-medium">
              <span className="font-bold text-amber-900">Standard requis :</span> {product?.blendNote || "Dosage d'extrusion nominal."}
            </p>
            <p className="mt-2 text-gray-700">
              <span className="font-semibold text-gray-800">Mesure atelier :</span> {record.blendOk ? (
                <span className="text-emerald-700 font-semibold">✓ Mélange et dosage conformes</span>
              ) : (
                <span className="text-red-700 font-semibold">⚠️ Écart ou anomalie de mélange détectée</span>
              )}
            </p>
            {record.blendNotes && (
              <p className="mt-1.5 text-gray-500 italic bg-white p-2 rounded border border-gray-100">
                Notes d'atelier : {record.blendNotes}
              </p>
            )}
          </div>
        </div>

        {/* Section Températures (Table) */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
            <Thermometer className="w-4 h-4 text-red-500" /> Profil des Températures de l'extrudeuse
          </h3>
          
          <div className="border border-gray-200 rounded-xl overflow-hidden shadow-3xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-100 border-b border-gray-200 text-gray-700 font-bold">
                  <th className="p-3">Zone de Contrôle</th>
                  <th className="p-3 text-center">Cible Consigne</th>
                  <th className="p-3 text-center">Marge Tolérée</th>
                  <th className="p-3 text-center">Mesuré Atelier</th>
                  <th className="p-3 text-right">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {product && (
                  <>
                    {[
                      { label: "Température Zone 1", target: product.targetTemp1, val: record.temp1 },
                      { label: "Température Zone 2", target: product.targetTemp2, val: record.temp2 },
                      { label: "Température Zone 3", target: product.targetTemp3, val: record.temp3 },
                      { label: "Température Zone 4", target: product.targetTemp4, val: record.temp4 },
                      { label: "Température Filière / Tête", target: product.targetTempFiliere, val: record.tempFiliere },
                    ].map((row, idx) => {
                      const ok = isTempConforme(row.val, row.target, product.tempTolerance);
                      return (
                        <tr key={idx} className="hover:bg-gray-50/50">
                          <td className="p-3 font-semibold text-gray-800">{row.label}</td>
                          <td className="p-3 text-center text-gray-600 font-medium">{row.target}°C</td>
                          <td className="p-3 text-center text-gray-500">±{product.tempTolerance}°C</td>
                          <td className={`p-3 text-center font-bold ${ok ? "text-gray-900" : "text-red-600 bg-red-50/30"}`}>
                            {row.val}°C
                          </td>
                          <td className="p-3 text-right">
                            {ok ? (
                              <span className="text-emerald-600 font-bold uppercase text-[10px]">Conforme</span>
                            ) : (
                              <span className="text-red-600 font-bold uppercase text-[10px] bg-red-50 px-1.5 py-0.5 rounded border border-red-100">Déviation</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section Critères Physiques & Traitement Corona */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-blue-600" /> Critères du Produit Extrudé (Physiques & Traitement)
          </h3>
          
          <div className="border border-gray-200 rounded-xl overflow-hidden shadow-3xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-100 border-b border-gray-200 text-gray-700 font-bold">
                  <th className="p-3">Paramètre</th>
                  <th className="p-3 text-center">Spécification Standard</th>
                  <th className="p-3 text-center">Valeur Mesurée</th>
                  <th className="p-3 text-right">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {product && (
                  <>
                    {/* Thickness Row */}
                    {(() => {
                      const ok = isThicknessConforme(record.thickness, product);
                      return (
                        <tr className="hover:bg-gray-50/50">
                          <td className="p-3 font-semibold text-gray-800">Épaisseur du produit ({product.thicknessUnit})</td>
                          <td className="p-3 text-center text-gray-600">
                            Cible : {product.targetThickness} {product.thicknessUnit} ({product.thicknessMin} - {product.thicknessMax})
                          </td>
                          <td className={`p-3 text-center font-bold ${ok ? "text-gray-900" : "text-red-600 bg-red-50/30"}`}>
                            {record.thickness} {product.thicknessUnit}
                          </td>
                          <td className="p-3 text-right">
                            {ok ? (
                              <span className="text-emerald-600 font-bold uppercase text-[10px]">Conforme</span>
                            ) : (
                              <span className="text-red-600 font-bold uppercase text-[10px] bg-red-50 px-1.5 py-0.5 rounded border border-red-100">Déviation</span>
                            )}
                          </td>
                        </tr>
                      );
                    })()}

                    {/* Dimension Row */}
                    {(() => {
                      const ok = isDimensionConforme(record.dimension, product);
                      return (
                        <tr className="hover:bg-gray-50/50">
                          <td className="p-3 font-semibold text-gray-800">Dimension (Largeur / Diamètre)</td>
                          <td className="p-3 text-center text-gray-600">
                            Cible : {product.targetDimension} mm ({product.dimensionMin} - {product.dimensionMax})
                          </td>
                          <td className={`p-3 text-center font-bold ${ok ? "text-gray-900" : "text-red-600 bg-red-50/30"}`}>
                            {record.dimension} mm
                          </td>
                          <td className="p-3 text-right">
                            {ok ? (
                              <span className="text-emerald-600 font-bold uppercase text-[10px]">Conforme</span>
                            ) : (
                              <span className="text-red-600 font-bold uppercase text-[10px] bg-red-50 px-1.5 py-0.5 rounded border border-red-100">Déviation</span>
                            )}
                          </td>
                        </tr>
                      );
                    })()}

                    {/* Corona Row if applicable */}
                    {product.hasCorona && (() => {
                      const ok = isCoronaConforme(record.coronaValue, product);
                      return (
                        <tr className="hover:bg-gray-50/50">
                          <td className="p-3 font-semibold text-sky-900 flex items-center gap-1">
                            <Zap className="w-3.5 h-3.5 text-sky-500" /> Traitement Corona superficiel
                          </td>
                          <td className="p-3 text-center text-gray-600">
                            Cible : {product.targetCorona} Dyne ({product.coronaMin} - {product.coronaMax})
                          </td>
                          <td className={`p-3 text-center font-bold ${ok ? "text-gray-900" : "text-red-600 bg-red-50/30"}`}>
                            {record.coronaValue} Dyne
                          </td>
                          <td className="p-3 text-right">
                            {ok ? (
                              <span className="text-emerald-600 font-bold uppercase text-[10px]">Conforme</span>
                            ) : (
                              <span className="text-red-600 font-bold uppercase text-[10px] bg-red-50 px-1.5 py-0.5 rounded border border-red-100">Déviation</span>
                            )}
                          </td>
                        </tr>
                      );
                    })()}

                    {/* Fragility Row */}
                    <tr className="hover:bg-gray-50/50">
                      <td className="p-3 font-semibold text-gray-800">Fragilité des plaques</td>
                      <td className="p-3 text-center text-gray-600">
                        Pliage et choc mécanique standard sans rupture
                      </td>
                      <td className={`p-3 text-center font-bold ${record.fragilityOk ? "text-gray-900" : "text-red-600 bg-red-50/30"}`}>
                        {record.fragilityOk ? "Résistant / OK" : "Fragile"}
                      </td>
                      <td className="p-3 text-right">
                        {record.fragilityOk ? (
                          <span className="text-emerald-600 font-bold uppercase text-[10px]">Conforme</span>
                        ) : (
                          <span className="text-red-600 font-bold uppercase text-[10px] bg-red-50 px-1.5 py-0.5 rounded border border-red-100">Anomalie</span>
                        )}
                      </td>
                    </tr>

                    {/* Color Row */}
                    <tr className="hover:bg-gray-50/50">
                      <td className="p-3 font-semibold text-gray-800">Couleur & Teinte</td>
                      <td className="p-3 text-center text-gray-600">
                        Teinte nominale : {record.productColor || "Standard"}
                      </td>
                      <td className={`p-3 text-center font-bold ${record.colorOk ? "text-gray-900" : "text-red-600 bg-red-50/30"}`}>
                        {record.colorOk ? (record.colorDeltaE ? `Conforme (dE: ${record.colorDeltaE})` : "Conforme") : "Écart de Teinte"}
                      </td>
                      <td className="p-3 text-right">
                        {record.colorOk ? (
                          <span className="text-emerald-600 font-bold uppercase text-[10px]">Conforme</span>
                        ) : (
                          <span className="text-red-600 font-bold uppercase text-[10px] bg-red-50 px-1.5 py-0.5 rounded border border-red-100">Déviation</span>
                        )}
                      </td>
                    </tr>

                    {/* Aspect Row */}
                    <tr className="hover:bg-gray-50/50">
                      <td className="p-3 font-semibold text-gray-800">État de surface & Aspect visuel</td>
                      <td className="p-3 text-center text-gray-600 italic">
                        "{product.surfaceConditionTarget}"
                      </td>
                      <td className={`p-3 text-center font-bold ${record.surfaceOk ? "text-gray-900" : "text-red-600 bg-red-50/30"}`}>
                        {record.surfaceOk ? "Lisse, Conforme" : "Déviation Aspect"}
                      </td>
                      <td className="p-3 text-right">
                        {record.surfaceOk ? (
                          <span className="text-emerald-600 font-bold uppercase text-[10px]">Conforme</span>
                        ) : (
                          <span className="text-red-600 font-bold uppercase text-[10px] bg-red-50 px-1.5 py-0.5 rounded border border-red-100">Hors normes</span>
                        )}
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
          {record.fragilityNotes && (
            <div className="bg-slate-50 p-2.5 rounded-lg border border-gray-200 text-xs text-gray-600 mt-2">
              <span className="font-semibold text-gray-800">Observations de fragilité des plaques :</span> {record.fragilityNotes}
            </div>
          )}
          {record.colorNotes && (
            <div className="bg-slate-50 p-2.5 rounded-lg border border-gray-200 text-xs text-gray-600 mt-2">
              <span className="font-semibold text-gray-800">Observations de couleur & aspect :</span> {record.colorNotes}
            </div>
          )}
          {record.surfaceNotes && (
            <div className="bg-slate-50 p-2.5 rounded-lg border border-gray-200 text-xs text-gray-600 mt-2">
              <span className="font-semibold text-gray-800">Observations de surface d'atelier :</span> {record.surfaceNotes}
            </div>
          )}
        </div>

        {/* Dynamic curves row (Thickness, Dimension and Corona) in HTML preview */}
        <div className={`grid grid-cols-1 ${product?.hasCorona ? "lg:grid-cols-2 xl:grid-cols-3" : "lg:grid-cols-2"} gap-5`}>
          {/* Thickness Chart */}
          {record.thicknessMatrix && record.thicknessMatrix.length > 0 && (
            <div className="space-y-2 border border-gray-150 rounded-xl p-4 bg-slate-50/50 shadow-3xs">
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4.5 h-4.5 text-blue-600" /> Courbe de contrôle d'épaisseur en direct
              </h3>
              <div className="h-40 w-full text-[10px] mt-2">
                {(() => {
                  const chartData = record.thicknessMatrix.map((row, i) => {
                    const avg = Number((row.reduce((a, b) => a + b, 0) / row.length).toFixed(1));
                    return {
                      name: `Pl. ${i + 1}`,
                      "Moyenne": isNaN(avg) ? 0 : avg,
                    };
                  });

                  return (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={9} tickLine={false} />
                        <YAxis 
                          stroke="#64748b" 
                          fontSize={9} 
                          domain={[
                            Math.floor((product?.thicknessMin || 40) - 4),
                            Math.ceil((product?.thicknessMax || 60) + 4)
                          ]} 
                          tickLine={false}
                        />
                        <Tooltip />
                        {product && (
                          <>
                            <ReferenceLine y={product.targetThickness} stroke="#3b82f6" strokeDasharray="4 4" label={{ value: 'Cible', position: 'insideRight', fill: '#3b82f6', fontSize: 8 }} />
                            <ReferenceLine y={product.thicknessMin} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Min', position: 'insideLeft', fill: '#ef4444', fontSize: 8 }} />
                            <ReferenceLine y={product.thicknessMax} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Max', position: 'insideLeft', fill: '#ef4444', fontSize: 8 }} />
                          </>
                        )}
                        <Line type="monotone" dataKey="Moyenne" stroke="#0f172a" strokeWidth={2} activeDot={{ r: 5 }} dot={{ r: 3 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  );
                })()}
              </div>
            </div>
          )}

          {/* Dimension Chart */}
          <div className="space-y-2 border border-gray-150 rounded-xl p-4 bg-slate-50/50 shadow-3xs">
            <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
              <Maximize2 className="w-4.5 h-4.5 text-blue-600" /> Courbe d'évolution des dimensions (10 Plaques)
            </h3>
            <div className="h-40 w-full text-[10px] mt-2">
              {(() => {
                const dims = record.dimensionsList && record.dimensionsList.length === 10
                  ? record.dimensionsList
                  : Array(10).fill(record.dimension);

                const chartData = dims.map((val, i) => ({
                  name: `Pl. ${i + 1}`,
                  "Dimension": val,
                }));

                const minVal = product ? product.dimensionMin : 0;
                const maxVal = product ? product.dimensionMax : 1000;
                const targetVal = product ? product.targetDimension : 500;

                return (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={9} tickLine={false} />
                      <YAxis 
                        stroke="#64748b" 
                        fontSize={9} 
                        domain={[
                          Math.floor(minVal - 5),
                          Math.ceil(maxVal + 5)
                        ]} 
                        tickLine={false}
                      />
                      <Tooltip />
                      {product && (
                        <>
                          <ReferenceLine y={targetVal} stroke="#3b82f6" strokeDasharray="4 4" label={{ value: 'Cible', position: 'insideRight', fill: '#3b82f6', fontSize: 8 }} />
                          <ReferenceLine y={minVal} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Min', position: 'insideLeft', fill: '#ef4444', fontSize: 8 }} />
                          <ReferenceLine y={maxVal} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Max', position: 'insideLeft', fill: '#ef4444', fontSize: 8 }} />
                        </>
                      )}
                      <Line type="monotone" dataKey="Dimension" stroke="#10b981" strokeWidth={2} activeDot={{ r: 5 }} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                );
              })()}
            </div>
          </div>

          {/* Corona Chart */}
          {product?.hasCorona && (
            <div className="space-y-2 border border-gray-150 rounded-xl p-4 bg-slate-50/50 shadow-3xs animate-fade-in">
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="w-4.5 h-4.5 text-sky-600" /> Courbe d'évolution du traitement Corona (10 Plaques)
              </h3>
              <div className="h-40 w-full text-[10px] mt-2">
                {(() => {
                  const face1 = record.coronaFace1List && record.coronaFace1List.length === 10
                    ? record.coronaFace1List
                    : Array(10).fill(record.coronaFace1 || 0);

                  const face2 = record.coronaFace2List && record.coronaFace2List.length === 10
                    ? record.coronaFace2List
                    : Array(10).fill(record.coronaFace2 && record.coronaFace2 !== "NA" ? Number(record.coronaFace2) : 0);

                  const chartData = face1.map((val, i) => ({
                    name: `Pl. ${i + 1}`,
                    "Face 1": val,
                    "Face 2": record.coronaFace2 === "NA" ? undefined : face2[i],
                  }));

                  const minVal = product ? product.coronaMin : 0;
                  const maxVal = product ? product.coronaMax : 100;
                  const targetVal = product ? product.targetCorona : 40;

                  return (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={9} tickLine={false} />
                        <YAxis 
                          stroke="#64748b" 
                          fontSize={9} 
                          domain={[
                            Math.max(0, Math.floor(minVal - 5)),
                            Math.ceil(maxVal + 5)
                          ]} 
                          tickLine={false}
                        />
                        <Tooltip />
                        {product && (
                          <>
                            <ReferenceLine y={targetVal} stroke="#3b82f6" strokeDasharray="4 4" label={{ value: 'Cible', position: 'insideRight', fill: '#3b82f6', fontSize: 8 }} />
                            <ReferenceLine y={minVal} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Min', position: 'insideLeft', fill: '#ef4444', fontSize: 8 }} />
                            <ReferenceLine y={maxVal} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Max', position: 'insideLeft', fill: '#ef4444', fontSize: 8 }} />
                          </>
                        )}
                        <Line type="monotone" dataKey="Face 1" stroke="#0ea5e9" strokeWidth={2} activeDot={{ r: 5 }} dot={{ r: 3 }} />
                        {record.coronaFace2 !== "NA" && (
                          <Line type="monotone" dataKey="Face 2" stroke="#a855f7" strokeWidth={2} activeDot={{ r: 5 }} dot={{ r: 3 }} />
                        )}
                      </LineChart>
                    </ResponsiveContainer>
                  );
                })()}
              </div>
            </div>
          )}
        </div>

        {/* General comments section & visual signatures */}
        <div className="border-t border-gray-200 pt-5 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-gray-700">
          <div className="col-span-2 space-y-2">
            <span className="font-bold text-gray-500 uppercase tracking-widest block text-[10px]">
              Observations finales d'atelier
            </span>
            <p className="bg-slate-50 p-3.5 rounded-xl border border-gray-150 leading-relaxed min-h-[70px]">
              {record.comment || "Aucun commentaire supplémentaire enregistré pour cette production. L'extrudeuse s'est comportée de manière stable durant les prélèvements de contrôle."}
            </p>
          </div>
          <div className="space-y-4 border-l border-gray-100 pl-0 md:pl-6">
            <span className="font-bold text-gray-500 uppercase tracking-widest block text-[10px] flex items-center gap-1">
              <Signature className="w-3.5 h-3.5 text-gray-400" /> Signatures numériques
            </span>
            <div className="space-y-3">
              <div className="border-b border-gray-200 pb-2">
                <p className="font-semibold text-gray-900">{record.inspector}</p>
                <p className="text-[10px] text-gray-400">Contrôleur Qualité - Signé</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info banner */}
        <div className="border-t border-gray-150 pt-4 text-center text-[9px] text-gray-400 flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>FO-QUAL-EXT-01 • Version 4.2 (Mise à jour 2026)</span>
          <span>© Service Qualité Usine Plastique - Rapport automatisé</span>
        </div>

      </div>
    </div>
  );
}
