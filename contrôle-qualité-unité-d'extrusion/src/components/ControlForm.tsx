import React, { useState, useEffect } from "react";
import { ProductType, ControlRecord } from "../types";
import { 
  Check, 
  ArrowRight, 
  ArrowLeft, 
  AlertTriangle, 
  Settings, 
  Layers, 
  Thermometer, 
  Zap, 
  Maximize2, 
  Sparkles, 
  User, 
  ClipboardList,
  Save,
  CheckCircle2,
  Palette,
  ShieldAlert
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine
} from "recharts";

interface ControlFormProps {
  products: ProductType[];
  onSaveRecord: (record: ControlRecord) => void;
  initialRecord?: ControlRecord | null;
  onCancel: () => void;
}

export default function ControlForm({
  products,
  onSaveRecord,
  initialRecord,
  onCancel,
}: ControlFormProps) {
  // Current step in the wizard (1 to 8)
  const [step, setStep] = useState(1);
  
  // Selected Product
  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<ProductType | null>(null);

  // General Metadata
  const [inspector, setInspector] = useState("");
  const [machine, setMachine] = useState("Extrudeuse 2017");
  const [lotNumber, setLotNumber] = useState("");
  const [controlDate, setControlDate] = useState("");
  const [productColor, setProductColor] = useState("Neutre / Transparent");

  // Process Parameters
  const [temp1, setTemp1] = useState<string>("");
  const [temp2, setTemp2] = useState<string>("");
  const [temp3, setTemp3] = useState<string>("");
  const [temp4, setTemp4] = useState<string>("");
  const [tempFiliere, setTempFiliere] = useState<string>("");
  
  const [blendOk, setBlendOk] = useState<boolean | null>(null);
  const [blendNotes, setBlendNotes] = useState("");
  
  // Formulation percentages actual dosage
  const [measuredPct1, setMeasuredPct1] = useState<number>(0);
  const [measuredPct2, setMeasuredPct2] = useState<number>(0);
  const [measuredPct3, setMeasuredPct3] = useState<number>(0);
  const [measuredPct4, setMeasuredPct4] = useState<number>(0);

  // Dual-face corona treatment
  const [coronaFace1, setCoronaFace1] = useState<number | undefined>(undefined);
  const [coronaFace2, setCoronaFace2] = useState<string>("NA");
  const [coronaValue, setCoronaValue] = useState<string>("");
  
  // Corona lists for 10 plates/samples
  const [coronaFace1List, setCoronaFace1List] = useState<number[]>(() => {
    return Array(10).fill(0);
  });
  const [coronaFace2List, setCoronaFace2List] = useState<number[]>(() => {
    return Array(10).fill(0);
  });

  // Product Criteria
  const [thickness, setThickness] = useState<string>("");
  
  // Thickness matrix: 10 plaques x 5 points
  const [thicknessMatrix, setThicknessMatrix] = useState<number[][]>(() => {
    return Array.from({ length: 10 }, () => Array(5).fill(50));
  });

  // Dimensions for 10 plates
  const [dimensionsList, setDimensionsList] = useState<number[]>(() => {
    return Array(10).fill(0);
  });

  const [dimension, setDimension] = useState<string>("");
  const [surfaceOk, setSurfaceOk] = useState<boolean | null>(null);
  const [surfaceNotes, setSurfaceNotes] = useState("");

  // Fragilité des plaques et contrôle de la couleur
  const [fragilityOk, setFragilityOk] = useState<boolean | null>(null);
  const [fragilityNotes, setFragilityNotes] = useState("");
  const [colorOk, setColorOk] = useState<boolean | null>(null);
  const [colorNotes, setColorNotes] = useState("");
  const [colorDeltaE, setColorDeltaE] = useState("");

  // Comment & submission
  const [comment, setComment] = useState("");

  // Track validation states for each field to enforce strict step progression
  const [errors, setErrors] = useState<string[]>([]);

  // Helper to generate thickness matrix filled with a target value
  const generateMatrixOfTarget = (target: number): number[][] => {
    return Array.from({ length: 10 }, () => Array(5).fill(target));
  };

  // Helper to calculate average of the matrix cells
  const getMatrixAverage = (matrix: number[][]): number => {
    let sum = 0;
    let count = 0;
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        sum += matrix[r][c];
        count++;
      }
    }
    return count > 0 ? Number((sum / count).toFixed(2)) : 0;
  };

  // Helper to calculate average of the 10 dimension plates
  const getDimensionsAverage = (list: number[]): number => {
    if (!list || list.length === 0) return 0;
    const sum = list.reduce((acc, val) => acc + val, 0);
    return Number((sum / list.length).toFixed(2));
  };

  // On mount or when initialRecord changes, load values for editing
  useEffect(() => {
    if (initialRecord) {
      setSelectedProductId(initialRecord.productId);
      setInspector(initialRecord.inspector);
      setMachine(initialRecord.machine || "Extrudeuse 2017");
      setLotNumber(initialRecord.lotNumber);
      setProductColor(initialRecord.productColor || "Neutre / Transparent");
      
      // Local date string in YYYY-MM-DDTHH:MM for datetime-local input
      if (initialRecord.date) {
        try {
          const d = new Date(initialRecord.date);
          const offset = d.getTimezoneOffset();
          const localTime = new Date(d.getTime() - (offset * 60 * 1000));
          setControlDate(localTime.toISOString().slice(0, 16));
        } catch {
          setControlDate(new Date().toISOString().slice(0, 16));
        }
      } else {
        setControlDate(new Date().toISOString().slice(0, 16));
      }

      setTemp1(initialRecord.temp1.toString());
      setTemp2(initialRecord.temp2.toString());
      setTemp3(initialRecord.temp3.toString());
      setTemp4(initialRecord.temp4.toString());
      setTempFiliere(initialRecord.tempFiliere.toString());
      
      setBlendOk(initialRecord.blendOk);
      setBlendNotes(initialRecord.blendNotes);
      
      setMeasuredPct1(initialRecord.measuredPct1 ?? 0);
      setMeasuredPct2(initialRecord.measuredPct2 ?? 0);
      setMeasuredPct3(initialRecord.measuredPct3 ?? 0);
      setMeasuredPct4(initialRecord.measuredPct4 ?? 0);

      setCoronaFace1(initialRecord.coronaFace1);
      setCoronaFace2(initialRecord.coronaFace2 || "NA");
      setCoronaValue(initialRecord.coronaValue !== undefined ? initialRecord.coronaValue.toString() : "");
      
      if (initialRecord.coronaFace1List && Array.isArray(initialRecord.coronaFace1List) && initialRecord.coronaFace1List.length === 10) {
        setCoronaFace1List(initialRecord.coronaFace1List);
      } else {
        setCoronaFace1List(Array(10).fill(initialRecord.coronaFace1 || 0));
      }
      
      if (initialRecord.coronaFace2List && Array.isArray(initialRecord.coronaFace2List) && initialRecord.coronaFace2List.length === 10) {
        setCoronaFace2List(initialRecord.coronaFace2List);
      } else {
        const val2 = initialRecord.coronaFace2 && initialRecord.coronaFace2 !== "NA" ? Number(initialRecord.coronaFace2) : 0;
        setCoronaFace2List(Array(10).fill(isNaN(val2) ? 0 : val2));
      }
      
      if (initialRecord.thicknessMatrix) {
        setThicknessMatrix(initialRecord.thicknessMatrix);
      } else {
        setThicknessMatrix(generateMatrixOfTarget(initialRecord.thickness));
      }

      setThickness(initialRecord.thickness.toString());
      if (initialRecord.dimensionsList && Array.isArray(initialRecord.dimensionsList) && initialRecord.dimensionsList.length === 10) {
        setDimensionsList(initialRecord.dimensionsList);
      } else {
        setDimensionsList(Array(10).fill(initialRecord.dimension));
      }
      setDimension(initialRecord.dimension.toString());
      setFragilityOk(initialRecord.fragilityOk !== undefined ? initialRecord.fragilityOk : null);
      setFragilityNotes(initialRecord.fragilityNotes || "");
      setColorOk(initialRecord.colorOk !== undefined ? initialRecord.colorOk : null);
      setColorNotes(initialRecord.colorNotes || "");
      setColorDeltaE(initialRecord.colorDeltaE !== undefined ? initialRecord.colorDeltaE.toString() : "");
      setSurfaceOk(initialRecord.surfaceOk);
      setSurfaceNotes(initialRecord.surfaceNotes);
      setComment(initialRecord.comment);
      
      const prod = products.find(p => p.id === initialRecord.productId);
      if (prod) setSelectedProduct(prod);
      
      setStep(1); // Start at step 1 but fully populated
    } else {
      // Default initial states
      const defaultMachine = "Extrudeuse 2017";
      setMachine(defaultMachine);
      setInspector("");
      setLotNumber(`LOT-${new Date().toISOString().slice(2,10).replace(/-/g, "")}-${Math.floor(100+Math.random()*900)}`);
      setControlDate(new Date().toISOString().slice(0, 16));
      setProductColor("Neutre / Transparent");
      
      if (products.length > 0) {
        const prod = products[0];
        setSelectedProductId(prod.id);
        setSelectedProduct(prod);
        setThicknessMatrix(generateMatrixOfTarget(prod.targetThickness));
        setThickness(prod.targetThickness.toString());
        setDimensionsList(Array(10).fill(prod.targetDimension));
        setDimension(prod.targetDimension.toString());
        
        setFragilityOk(null);
        setFragilityNotes("");
        setColorOk(null);
        setColorNotes("");
        setColorDeltaE("");

        // Auto-populate formulation actual percentages with standard ones as initial guess
        setMeasuredPct1(prod.formulaPct1 || 0);
        setMeasuredPct2(prod.formulaPct2 || 0);
        setMeasuredPct3(prod.formulaPct3 || 0);
        setMeasuredPct4(prod.formulaPct4 || 0);
        setCoronaFace1(prod.hasCorona ? prod.targetCorona : undefined);
        setCoronaFace2("NA");
        setCoronaValue(prod.hasCorona ? prod.targetCorona.toString() : "");
        setCoronaFace1List(prod.hasCorona ? Array(10).fill(prod.targetCorona) : Array(10).fill(0));
        setCoronaFace2List(Array(10).fill(0));
      }
      setStep(1);
    }
  }, [initialRecord, products]);

  // Handle product type selection
  const handleProductChange = (productId: string) => {
    setSelectedProductId(productId);
    const prod = products.find((p) => p.id === productId);
    if (prod) {
      setSelectedProduct(prod);
      setThicknessMatrix(generateMatrixOfTarget(prod.targetThickness));
      setThickness(prod.targetThickness.toString());
      setDimensionsList(Array(10).fill(prod.targetDimension));
      setDimension(prod.targetDimension.toString());
      
      // Auto-populate actual blend with standard values initially
      setMeasuredPct1(prod.formulaPct1 || 0);
      setMeasuredPct2(prod.formulaPct2 || 0);
      setMeasuredPct3(prod.formulaPct3 || 0);
      setMeasuredPct4(prod.formulaPct4 || 0);

      setCoronaFace1(prod.hasCorona ? prod.targetCorona : undefined);
      setCoronaFace2("NA");
      setCoronaValue(prod.hasCorona ? prod.targetCorona.toString() : "");
      setCoronaFace1List(prod.hasCorona ? Array(10).fill(prod.targetCorona) : Array(10).fill(0));
      setCoronaFace2List(Array(10).fill(0));

      // Reset temperatures and statuses
      setTemp1("");
      setTemp2("");
      setTemp3("");
      setTemp4("");
      setTempFiliere("");
      setBlendOk(null);
      setBlendNotes("");
      setSurfaceOk(null);
      setSurfaceNotes("");
    }
  };

  // Check deviations for specific fields in real-time
  const getTempDeviation = (valStr: string, target: number, tolerance: number): { isDeviant: boolean; message: string } => {
    if (!valStr) return { isDeviant: false, message: "" };
    const val = Number(valStr);
    const min = target - tolerance;
    const max = target + tolerance;
    if (isNaN(val)) return { isDeviant: true, message: "Entrée numérique invalide." };
    if (val < min || val > max) {
      return { 
        isDeviant: true, 
        message: `Déviation ! Mesuré: ${val}°C (Consigne: ${target}°C ±${tolerance}°C, Plage: ${min}°C - ${max}°C)` 
      };
    }
    return { isDeviant: false, message: "Conforme" };
  };

  const getCoronaDeviation = (): { isDeviant: boolean; message: string } => {
    if (!selectedProduct || !selectedProduct.hasCorona) return { isDeviant: false, message: "" };
    if (coronaFace1 === undefined) return { isDeviant: false, message: "" };

    const errorsList: string[] = [];

    // Face 1 check
    if (coronaFace1 < selectedProduct.coronaMin || coronaFace1 > selectedProduct.coronaMax) {
      errorsList.push(`Face 1 (${coronaFace1} Dyne) hors tolérances (${selectedProduct.coronaMin} - ${selectedProduct.coronaMax} Dyne)`);
    }

    // Face 2 check
    if (coronaFace2 !== "NA" && coronaFace2.trim() !== "") {
      const f2Num = Number(coronaFace2);
      if (isNaN(f2Num)) {
        errorsList.push(`Face 2 : entrée numérique invalide`);
      } else if (f2Num < selectedProduct.coronaMin || f2Num > selectedProduct.coronaMax) {
        errorsList.push(`Face 2 (${f2Num} Dyne) hors tolérances (${selectedProduct.coronaMin} - ${selectedProduct.coronaMax} Dyne)`);
      }
    }

    if (errorsList.length > 0) {
      return { isDeviant: true, message: errorsList.join(" | ") };
    }
    return { isDeviant: false, message: "Conforme" };
  };

  const getFormulaDeviation = (): { isDeviant: boolean; message: string } => {
    if (!selectedProduct) return { isDeviant: false, message: "" };
    const devs: string[] = [];
    if (selectedProduct.formulaPct1 > 0 && measuredPct1 !== selectedProduct.formulaPct1) {
      devs.push(`${selectedProduct.formulaIng1}: ${measuredPct1}% (Cible: ${selectedProduct.formulaPct1}%)`);
    }
    if (selectedProduct.formulaPct2 > 0 && measuredPct2 !== selectedProduct.formulaPct2) {
      devs.push(`${selectedProduct.formulaIng2}: ${measuredPct2}% (Cible: ${selectedProduct.formulaPct2}%)`);
    }
    if (selectedProduct.formulaPct3 > 0 && measuredPct3 !== selectedProduct.formulaPct3) {
      devs.push(`${selectedProduct.formulaIng3}: ${measuredPct3}% (Cible: ${selectedProduct.formulaPct3}%)`);
    }
    if (selectedProduct.formulaPct4 > 0 && measuredPct4 !== selectedProduct.formulaPct4) {
      devs.push(`${selectedProduct.formulaIng4}: ${measuredPct4}% (Cible: ${selectedProduct.formulaPct4}%)`);
    }
    if (devs.length > 0) {
      return { isDeviant: true, message: `Écart Formulation: ${devs.join(" | ")}` };
    }
    return { isDeviant: false, message: "Conforme" };
  };

  const getThicknessDeviation = (valStr: string, prod: ProductType): { isDeviant: boolean; message: string } => {
    if (!valStr) return { isDeviant: false, message: "" };
    const val = Number(valStr);
    if (isNaN(val)) return { isDeviant: true, message: "Entrée numérique invalide." };
    if (val < prod.thicknessMin || val > prod.thicknessMax) {
      return { 
        isDeviant: true, 
        message: `Déviation ! Épaisseur Moyenne: ${val} ${prod.thicknessUnit} (Cible: ${prod.targetThickness} ${prod.thicknessUnit}, Plage: ${prod.thicknessMin} - ${prod.thicknessMax})` 
      };
    }
    return { isDeviant: false, message: "Conforme" };
  };

  const getDimensionDeviation = (valStr: string, prod: ProductType): { isDeviant: boolean; message: string } => {
    if (!valStr) return { isDeviant: false, message: "" };
    const val = Number(valStr);
    if (isNaN(val)) return { isDeviant: true, message: "Entrée numérique invalide." };
    if (val < prod.dimensionMin || val > prod.dimensionMax) {
      return { 
        isDeviant: true, 
        message: `Déviation ! Mesuré: ${val} mm (Cible: ${prod.targetDimension} mm, Plage: ${prod.dimensionMin} - ${prod.dimensionMax} mm)` 
      };
    }
    return { isDeviant: false, message: "Conforme" };
  };

  // Compile list of all deviations detected so far
  const getAllDeviations = (): string[] => {
    if (!selectedProduct) return [];
    const list: string[] = [];

    // Temps
    const d1 = getTempDeviation(temp1, selectedProduct.targetTemp1, selectedProduct.tempTolerance);
    if (d1.isDeviant) list.push(`Zone 1: ${d1.message}`);
    
    const d2 = getTempDeviation(temp2, selectedProduct.targetTemp2, selectedProduct.tempTolerance);
    if (d2.isDeviant) list.push(`Zone 2: ${d2.message}`);
    
    const d3 = getTempDeviation(temp3, selectedProduct.targetTemp3, selectedProduct.tempTolerance);
    if (d3.isDeviant) list.push(`Zone 3: ${d3.message}`);
    
    const d4 = getTempDeviation(temp4, selectedProduct.targetTemp4, selectedProduct.tempTolerance);
    if (d4.isDeviant) list.push(`Zone 4: ${d4.message}`);
    
    const dF = getTempDeviation(tempFiliere, selectedProduct.targetTempFiliere, selectedProduct.tempTolerance);
    if (dF.isDeviant) list.push(`Filière: ${dF.message}`);

    // Blend & formulation standard comparison
    if (blendOk === false) {
      list.push(`Mélange Non-Conforme : ${blendNotes || "Aucune note fournie"}`);
    }
    const dForm = getFormulaDeviation();
    if (dForm.isDeviant) {
      list.push(dForm.message);
    }

    // Corona dual-face
    if (selectedProduct.hasCorona) {
      const dC = getCoronaDeviation();
      if (dC.isDeviant) list.push(`Corona: ${dC.message}`);
    }

    // Thickness
    const dT = getThicknessDeviation(thickness, selectedProduct);
    if (dT.isDeviant) list.push(dT.message);

    // Dimension
    const dDim = getDimensionDeviation(dimension, selectedProduct);
    if (dDim.isDeviant) list.push(`Dimension (Largeur/Diamètre): ${dDim.message}`);

    // Fragility of plates
    if (fragilityOk === false) {
      list.push(`Fragilité des plaques Non-Conforme : ${fragilityNotes || "Échec au test de fragilité"}`);
    }

    // Color
    if (colorOk === false) {
      list.push(`Contrôle Couleur Non-Conforme : ${colorNotes || "Écart de teinte"}`);
    }
    if (colorDeltaE !== "" && !isNaN(Number(colorDeltaE)) && Number(colorDeltaE) > 1.0) {
      list.push(`Contrôle Couleur : Écart Delta E (${colorDeltaE}) supérieur au seuil toléré de 1.0`);
    }

    // Surface
    if (surfaceOk === false) {
      list.push(`État de surface Non-Conforme : ${surfaceNotes || "Aucune note d'aspect fournie"}`);
    }

    return list;
  };

  // Form submit handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    const devs = getAllDeviations();
    
    // Calculate direct single compatibility corona value
    const finalCoronaValue = coronaFace1 !== undefined
      ? (coronaFace2 === "NA" || !coronaFace2.trim() ? coronaFace1 : Math.round((coronaFace1 + Number(coronaFace2)) / 2))
      : undefined;

    // Build the formatted local ISO date string from the input state
    let isoDateString = new Date().toISOString();
    if (controlDate) {
      try {
        isoDateString = new Date(controlDate).toISOString();
      } catch {
        isoDateString = new Date().toISOString();
      }
    }

    const record: ControlRecord = {
      id: initialRecord?.id || "rec-" + Date.now(),
      date: isoDateString,
      inspector: inspector.trim(),
      machine: machine.trim(),
      lotNumber: lotNumber.trim(),
      productId: selectedProductId,
      productName: selectedProduct.name,
      productCode: selectedProduct.code,
      productColor: productColor,
      
      measuredPct1: measuredPct1,
      measuredPct2: measuredPct2,
      measuredPct3: measuredPct3,
      measuredPct4: measuredPct4,
      
      temp1: Number(temp1),
      temp2: Number(temp2),
      temp3: Number(temp3),
      temp4: Number(temp4),
      tempFiliere: Number(tempFiliere),
      
      blendOk: blendOk ?? true,
      blendNotes: blendNotes.trim(),
      
      coronaFace1: coronaFace1,
      coronaFace2: coronaFace2,
      coronaValue: finalCoronaValue,
      coronaFace1List: coronaFace1List,
      coronaFace2List: coronaFace2List,
      
      thicknessMatrix: thicknessMatrix,
      thickness: Number(thickness),
      dimension: Number(dimension),
      dimensionsList: dimensionsList,
      fragilityOk: fragilityOk ?? true,
      fragilityNotes: fragilityNotes.trim(),
      colorOk: colorOk ?? true,
      colorNotes: colorNotes.trim(),
      colorDeltaE: colorDeltaE ? Number(colorDeltaE) : undefined,
      surfaceOk: surfaceOk ?? true,
      surfaceNotes: surfaceNotes.trim(),
      
      comment: comment.trim(),
      hasDeviations: devs.length > 0,
      deviationsList: devs,
    };

    onSaveRecord(record);
  };

  // Validation rules per step to control the wizard progress
  const isStepValid = (stepNum: number): boolean => {
    if (!selectedProduct) return false;

    switch (stepNum) {
      case 1: // General Info
        return inspector.trim() !== "" && machine.trim() !== "" && lotNumber.trim() !== "" && selectedProductId !== "" && controlDate !== "";
      
      case 2: // Blend notes and recipe validation
        const totalPct = measuredPct1 + measuredPct2 + measuredPct3 + measuredPct4;
        // Total must be 100% or we allow proceeding if blendOk is explicitly marked Conforme
        return blendOk !== null && (totalPct === 100 || (selectedProduct.formulaPct1 === 0 && totalPct === 0));
      
      case 3: // Temperatures (Strictly sequential check of temperatures)
        return temp1 !== "" && temp2 !== "" && temp3 !== "" && temp4 !== "" && tempFiliere !== "";
      
      case 4: // Corona treatment (face 1 & face 2 input validation)
        if (!selectedProduct.hasCorona) return true;
        
        // Face 1 must be fully entered (all 10 values > 0)
        const face1Valid = coronaFace1List.length === 10 && coronaFace1List.every(val => val > 0 && !isNaN(val));
        if (!face1Valid) return false;
        
        // If Face 2 is not NA, it must also be fully entered (all 10 values > 0)
        if (coronaFace2 !== "NA") {
          const face2Valid = coronaFace2List.length === 10 && coronaFace2List.every(val => val > 0 && !isNaN(val));
          if (!face2Valid) return false;
        }
        return true;
      
      case 5: // Thickness Matrix (10x5 points) validation
        return thicknessMatrix.every(row => row.every(val => val > 0 && !isNaN(val))) && thickness !== "";
      
      case 6: // Dimension (Width/Diameter)
        return dimensionsList.length === 10 && dimensionsList.every(val => val > 0 && !isNaN(val)) && dimension !== "";
      
      case 7: // Fragility of plates
        return fragilityOk !== null;
      
      case 8: // Color control
        return colorOk !== null;
      
      case 9: // Surface condition
        return surfaceOk !== null;
      
      case 10: // Final check
        return true;
      
      default:
        return false;
    }
  };

  const handleNextStep = () => {
    if (isStepValid(step)) {
      setStep(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevStep = () => {
    setStep(prev => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Get current step name
  const getStepTitle = (stepNum: number) => {
    switch (stepNum) {
      case 1: return "Informations de Production";
      case 2: return "Contrôle du Mélange / Dosage";
      case 3: return "Températures d'Extrusion";
      case 4: return "Traitement Corona";
      case 5: return "Mesure de l'Épaisseur";
      case 6: return "Mesure Dimensionnelle";
      case 7: return "Contrôle de Fragilité des Plaques";
      case 8: return "Contrôle de la Couleur";
      case 9: return "Contrôle d'Aspect Visuel";
      case 10: return "Validation & Signature du Rapport";
      default: return "";
    }
  };

  if (!selectedProduct) {
    return (
      <div className="bg-red-50 p-4 rounded-xl border border-red-200 text-red-800 text-sm">
        Veuillez d'abord configurer au moins un produit dans l'onglet des "Paramètres Techniques".
      </div>
    );
  }

  // Real-time calculations for visual warnings
  const devTemp1 = getTempDeviation(temp1, selectedProduct.targetTemp1, selectedProduct.tempTolerance);
  const devTemp2 = getTempDeviation(temp2, selectedProduct.targetTemp2, selectedProduct.tempTolerance);
  const devTemp3 = getTempDeviation(temp3, selectedProduct.targetTemp3, selectedProduct.tempTolerance);
  const devTemp4 = getTempDeviation(temp4, selectedProduct.targetTemp4, selectedProduct.tempTolerance);
  const devTempFiliere = getTempDeviation(tempFiliere, selectedProduct.targetTempFiliere, selectedProduct.tempTolerance);

  const devCorona = getCoronaDeviation();
  const devThickness = getThicknessDeviation(thickness, selectedProduct);
  const devDimension = getDimensionDeviation(dimension, selectedProduct);

  const dimensionChartData = dimensionsList.map((val, idx) => ({
    name: `Pl. ${idx + 1}`,
    "Dimension (mm)": val,
    Cible: selectedProduct?.targetDimension || 0,
    Min: selectedProduct?.dimensionMin || 0,
    Max: selectedProduct?.dimensionMax || 0,
  }));

  const handleDimensionChange = (index: number, valStr: string) => {
    const val = Number(valStr);
    const updated = [...dimensionsList];
    updated[index] = isNaN(val) ? 0 : val;
    setDimensionsList(updated);
    
    // Auto-update overall average dimension
    const avg = getDimensionsAverage(updated);
    setDimension(avg > 0 ? avg.toString() : "");
  };

  const coronaChartData = coronaFace1List.map((val, idx) => ({
    name: `Pl. ${idx + 1}`,
    "Face 1 (Dyne)": val,
    "Face 2 (Dyne)": coronaFace2 === "NA" ? undefined : coronaFace2List[idx],
    Cible: selectedProduct?.targetCorona || 0,
    Min: selectedProduct?.coronaMin || 0,
    Max: selectedProduct?.coronaMax || 0,
  }));

  const handleCoronaFace1Change = (index: number, valStr: string) => {
    const val = Number(valStr);
    const updated = [...coronaFace1List];
    updated[index] = isNaN(val) ? 0 : val;
    setCoronaFace1List(updated);
    
    // Calculate new average for Face 1
    const avg1 = getDimensionsAverage(updated);
    setCoronaFace1(avg1 > 0 ? avg1 : undefined);
    
    // Update final overall compatibility value
    let currentF2 = coronaFace2;
    const finalVal = avg1 > 0
      ? (currentF2 === "NA" ? avg1 : Math.round((avg1 + (currentF2 !== "" ? Number(currentF2) : 0)) / 2))
      : undefined;
    setCoronaValue(finalVal !== undefined ? finalVal.toString() : "");
  };

  const handleCoronaFace2Change = (index: number, valStr: string) => {
    const val = Number(valStr);
    const updated = [...coronaFace2List];
    updated[index] = isNaN(val) ? 0 : val;
    setCoronaFace2List(updated);
    
    // Calculate new average for Face 2
    const avg2 = getDimensionsAverage(updated);
    setCoronaFace2(avg2 > 0 ? avg2.toString() : "");
    
    // Update final overall compatibility value
    const avg1 = coronaFace1 !== undefined ? coronaFace1 : 0;
    const finalVal = avg1 > 0
      ? Math.round((avg1 + avg2) / 2)
      : undefined;
    setCoronaValue(finalVal !== undefined ? finalVal.toString() : "");
  };

  return (
    <div className="max-w-xl mx-auto space-y-6" id="control-form-page">
      {/* Step Progress Bar Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 sm:p-4 shadow-xs">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase text-blue-600 tracking-wider">
            Étape {step} sur 10
          </span>
          <span className="text-xs font-semibold text-slate-800 font-display">
            {getStepTitle(step)}
          </span>
        </div>
        
        {/* Progress indicator segment */}
        <div className="flex gap-1 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((s) => (
            <div
              key={s}
              className={`h-full flex-1 rounded-full transition-all duration-300 ${
                s < step 
                  ? "bg-blue-600" 
                  : s === step 
                    ? "bg-blue-500 animate-pulse" 
                    : "bg-slate-200"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Main wizard card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden min-h-[380px] flex flex-col justify-between">
        
        {/* STEP 1: General Info */}
        {step === 1 && (
          <div className="p-5 sm:p-6 space-y-5 animate-fade-in">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-blue-600" /> Informations de Production
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Identifiez le lot de production, la machine, le contrôleur, et le produit en cours.
              </p>
            </div>

            <div className="space-y-4">
              {/* Date & Heure */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <span>📅</span> Date et Heure du Contrôle
                </label>
                <input
                  type="datetime-local"
                  required
                  value={controlDate}
                  onChange={(e) => setControlDate(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold text-slate-800"
                />
              </div>

              {/* Product Code Selector & Designation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-slate-400" /> Code Article
                  </label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => handleProductChange(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    id="form-select-product"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.code}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    🎨 Couleur de la production
                  </label>
                  <select
                    value={productColor}
                    onChange={(e) => setProductColor(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Neutre / Transparent">Neutre / Transparent</option>
                    <option value="Blanc">Blanc</option>
                    <option value="Noir">Noir</option>
                    <option value="Bleu">Bleu</option>
                    <option value="Rouge">Rouge</option>
                    <option value="Vert">Vert</option>
                    <option value="Jaune">Jaune</option>
                  </select>
                </div>
              </div>

              {/* Designation display */}
              <div className="bg-slate-50 border border-slate-250 p-3 rounded-xl">
                <span className="block text-[10px] font-bold text-slate-500 uppercase">Désignation Correspondante :</span>
                <span className="font-bold text-slate-900 text-sm">{selectedProduct.name}</span>
                
                <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] text-slate-600 pt-1 border-t border-slate-200/50">
                  <div>
                    <span className="font-semibold text-slate-800">Épaisseur :</span> {selectedProduct.targetThickness} {selectedProduct.thicknessUnit} ({selectedProduct.thicknessMin}-{selectedProduct.thicknessMax})
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800">Largeur :</span> {selectedProduct.targetDimension} mm ({selectedProduct.dimensionMin}-{selectedProduct.dimensionMax})
                  </div>
                </div>
              </div>

              {/* Machine / Ligne d'extrusion */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Settings className="w-3.5 h-3.5 text-slate-400" /> Machine d'extrusion
                </label>
                <select
                  value={machine}
                  onChange={(e) => setMachine(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  id="form-select-machine"
                >
                  <option value="Extrudeuse 2014">Extrudeuse 2014</option>
                  <option value="Extrudeuse 2017">Extrudeuse 2017</option>
                  <option value="CPP1">CPP1</option>
                  <option value="CPP2">CPP2</option>
                  <option value="Blown Film 1">Blown Film 1</option>
                  <option value="Blown Film 2">Blown Film 2</option>
                </select>
              </div>

              {/* Lot Number */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Numéro de Lot
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: LOT-040726-01"
                  value={lotNumber}
                  onChange={(e) => setLotNumber(e.target.value.toUpperCase())}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  id="form-input-lot"
                />
              </div>

              {/* Inspector Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-slate-400" /> Nom du Contrôleur Qualité
                </label>
                <input
                  type="text"
                  required
                  placeholder="Saisissez votre nom"
                  value={inspector}
                  onChange={(e) => setInspector(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  id="form-input-inspector"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Blend and Dosage */}
        {step === 2 && (
          <div className="p-5 sm:p-6 space-y-5 animate-fade-in">
            <div className="border-b border-gray-100 pb-3">
              <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" /> Contrôle du Mélange / Dosage
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Saisissez les pourcentages réels de dosage et comparez-les aux consignes standards de la formulation.
              </p>
            </div>

            <div className="space-y-4">
              {/* Product Blend recipe specifications */}
              <div className="bg-amber-50 border border-amber-100/80 rounded-xl p-3.5 text-xs text-amber-950 space-y-1">
                <span className="font-bold text-amber-900 block">
                  Consigne Standard de Formulation :
                </span>
                <p className="italic leading-relaxed text-amber-800">
                  {selectedProduct.blendNote || "Aucune consigne technique particulière."}
                </p>
              </div>

              {/* Formula comparison inputs */}
              <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                <div className="bg-slate-100 p-2 font-bold text-slate-700 grid grid-cols-12 gap-1 uppercase tracking-wider text-[10px]">
                  <div className="col-span-6">Composants</div>
                  <div className="col-span-3 text-center">Standard</div>
                  <div className="col-span-3 text-center">Mesuré (%)</div>
                </div>
                <div className="divide-y divide-slate-150 bg-white">
                  {/* Ingredient 1 */}
                  {selectedProduct.formulaIng1 && selectedProduct.formulaIng1 !== "Aucun" && (
                    <div className="p-3 grid grid-cols-12 gap-1 items-center">
                      <div className="col-span-6 font-semibold text-slate-800">{selectedProduct.formulaIng1}</div>
                      <div className="col-span-3 text-center font-bold text-slate-600 bg-slate-50 py-1 rounded-md">{selectedProduct.formulaPct1}%</div>
                      <div className="col-span-3">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={measuredPct1 || ""}
                          onChange={(e) => setMeasuredPct1(Number(e.target.value))}
                          className={`w-full text-center border rounded-lg py-1 font-bold ${
                            measuredPct1 !== selectedProduct.formulaPct1
                              ? "border-red-300 bg-red-50/50 text-red-900 focus:ring-red-500"
                              : "border-slate-300 focus:ring-blue-500"
                          }`}
                        />
                      </div>
                    </div>
                  )}

                  {/* Ingredient 2 */}
                  {selectedProduct.formulaIng2 && selectedProduct.formulaIng2 !== "Aucun" && (
                    <div className="p-3 grid grid-cols-12 gap-1 items-center">
                      <div className="col-span-6 font-semibold text-slate-800">{selectedProduct.formulaIng2}</div>
                      <div className="col-span-3 text-center font-bold text-slate-600 bg-slate-50 py-1 rounded-md">{selectedProduct.formulaPct2}%</div>
                      <div className="col-span-3">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={measuredPct2 || ""}
                          onChange={(e) => setMeasuredPct2(Number(e.target.value))}
                          className={`w-full text-center border rounded-lg py-1 font-bold ${
                            measuredPct2 !== selectedProduct.formulaPct2
                              ? "border-red-300 bg-red-50/50 text-red-900 focus:ring-red-500"
                              : "border-slate-300 focus:ring-blue-500"
                          }`}
                        />
                      </div>
                    </div>
                  )}

                  {/* Ingredient 3 */}
                  {selectedProduct.formulaIng3 && selectedProduct.formulaIng3 !== "Aucun" && (
                    <div className="p-3 grid grid-cols-12 gap-1 items-center">
                      <div className="col-span-6 font-semibold text-slate-800">{selectedProduct.formulaIng3}</div>
                      <div className="col-span-3 text-center font-bold text-slate-600 bg-slate-50 py-1 rounded-md">{selectedProduct.formulaPct3}%</div>
                      <div className="col-span-3">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={measuredPct3 || ""}
                          onChange={(e) => setMeasuredPct3(Number(e.target.value))}
                          className={`w-full text-center border rounded-lg py-1 font-bold ${
                            measuredPct3 !== selectedProduct.formulaPct3
                              ? "border-red-300 bg-red-50/50 text-red-900 focus:ring-red-500"
                              : "border-slate-300 focus:ring-blue-500"
                          }`}
                        />
                      </div>
                    </div>
                  )}

                  {/* Ingredient 4 */}
                  {selectedProduct.formulaIng4 && selectedProduct.formulaIng4 !== "Aucun" && (
                    <div className="p-3 grid grid-cols-12 gap-1 items-center">
                      <div className="col-span-6 font-semibold text-slate-800">{selectedProduct.formulaIng4}</div>
                      <div className="col-span-3 text-center font-bold text-slate-600 bg-slate-50 py-1 rounded-md">{selectedProduct.formulaPct4}%</div>
                      <div className="col-span-3">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={measuredPct4 || ""}
                          onChange={(e) => setMeasuredPct4(Number(e.target.value))}
                          className={`w-full text-center border rounded-lg py-1 font-bold ${
                            measuredPct4 !== selectedProduct.formulaPct4
                              ? "border-red-300 bg-red-50/50 text-red-900 focus:ring-red-500"
                              : "border-slate-300 focus:ring-blue-500"
                          }`}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Total sum feedback */}
                <div className="bg-slate-50 p-2.5 px-3 flex justify-between items-center border-t border-slate-200">
                  <span className="font-bold text-slate-700">Somme des dosages saisis :</span>
                  {(() => {
                    const total = measuredPct1 + measuredPct2 + measuredPct3 + measuredPct4;
                    const isValid = total === 100 || (selectedProduct.formulaPct1 === 0 && total === 0);
                    return (
                      <span className={`font-extrabold text-sm px-2.5 py-1 rounded-lg ${isValid ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800 animate-pulse"}`}>
                        {total}% {isValid ? "✓ OK" : "⚠️ (Doit être égal à 100%)"}
                      </span>
                    );
                  })()}
                </div>
              </div>

              {/* Visual Deviation Alert */}
              {getFormulaDeviation().isDeviant && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs space-y-1">
                  <span className="font-bold uppercase tracking-wider flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                    Écart de formulation détecté !
                  </span>
                  <p className="font-medium">
                    Les pourcentages saisis diffèrent de la formulation de référence. Ces écarts seront notifiés dans le rapport.
                  </p>
                </div>
              )}

              {/* Hopper compliance check */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2.5">
                  Conformité visuelle générale de l'alimentation / trémie :
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setBlendOk(true)}
                    className={`py-3 px-4 rounded-xl text-xs font-bold border flex flex-col items-center gap-1 justify-center transition-all ${
                      blendOk === true
                        ? "bg-emerald-50 border-emerald-500 text-emerald-800 ring-2 ring-emerald-500/10"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50 cursor-pointer"
                    }`}
                  >
                    <CheckCircle2 className={`w-4 h-4 ${blendOk === true ? "text-emerald-600" : "text-gray-400"}`} />
                    <span>Mélange Conforme</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBlendOk(false)}
                    className={`py-3 px-4 rounded-xl text-xs font-bold border flex flex-col items-center gap-1 justify-center transition-all ${
                      blendOk === false
                        ? "bg-red-50 border-red-500 text-red-800 ring-2 ring-red-500/10"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50 cursor-pointer"
                    }`}
                  >
                    <AlertTriangle className={`w-4 h-4 ${blendOk === false ? "text-red-600" : "text-gray-400"}`} />
                    <span>Écart / Anomalie</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Notes de mélange ou observations de dosage
                </label>
                <textarea
                  placeholder="Décrivez les observations, les lots de matières vierges/recyclées ou les anomalies détectées."
                  value={blendNotes}
                  onChange={(e) => setBlendNotes(e.target.value)}
                  rows={2}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Temperatures (With strictly sequential unlocking within the step) */}
        {step === 3 && (
          <div className="p-5 sm:p-6 space-y-4 animate-fade-in">
            <div className="border-b border-gray-100 pb-2">
              <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                <Thermometer className="w-5 h-5 text-red-500 animate-pulse" /> Températures de l'Extrudeuse
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Saisissez les températures mesurées de l'extrudeuse de manière séquentielle.
              </p>
            </div>

            <div className="space-y-4">
              <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-2.5 text-[11px] text-slate-700 flex justify-between">
                <span>Cibles produit d'extrusion :</span>
                <span className="font-semibold text-blue-700">
                  Zones: {selectedProduct.targetTemp1}°C / {selectedProduct.targetTemp2}°C / {selectedProduct.targetTemp3}°C / {selectedProduct.targetTemp4}°C
                </span>
              </div>

              {/* Zone 1 Temperature */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs font-bold text-gray-700 uppercase">
                  <span>Température Zone 1</span>
                  <span className="text-gray-400">Cible: {selectedProduct.targetTemp1}°C ±{selectedProduct.tempTolerance}</span>
                </div>
                <input
                  type="number"
                  placeholder={`Cible: ${selectedProduct.targetTemp1}°C`}
                  value={temp1}
                  onChange={(e) => {
                    setTemp1(e.target.value);
                    // Clear downstream if upstream changes
                    if (!e.target.value) { setTemp2(""); setTemp3(""); setTemp4(""); setTempFiliere(""); }
                  }}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                />
                {devTemp1.isDeviant ? (
                  <p className="text-[11px] text-amber-600 font-semibold flex items-center gap-1 bg-amber-50 p-1.5 rounded border border-amber-100">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" /> {devTemp1.message}
                  </p>
                ) : temp1 ? (
                  <p className="text-[11px] text-emerald-600 font-semibold">✓ Température Conforme</p>
                ) : null}
              </div>

              {/* Zone 2 Temperature - UNLOCKED ONLY IF ZONE 1 IS FILLED */}
              <div className={`space-y-1 transition-all ${!temp1 ? "opacity-35 pointer-events-none" : "opacity-100"}`}>
                <div className="flex justify-between items-center text-xs font-bold text-gray-700 uppercase">
                  <span>Température Zone 2</span>
                  <span className="text-gray-400">Cible: {selectedProduct.targetTemp2}°C ±{selectedProduct.tempTolerance}</span>
                </div>
                <input
                  type="number"
                  disabled={!temp1}
                  placeholder={temp1 ? `Cible: ${selectedProduct.targetTemp2}°C` : "En attente de la Zone 1..."}
                  value={temp2}
                  onChange={(e) => {
                    setTemp2(e.target.value);
                    if (!e.target.value) { setTemp3(""); setTemp4(""); setTempFiliere(""); }
                  }}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 disabled:bg-gray-50"
                />
                {devTemp2.isDeviant ? (
                  <p className="text-[11px] text-amber-600 font-semibold flex items-center gap-1 bg-amber-50 p-1.5 rounded border border-amber-100">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" /> {devTemp2.message}
                  </p>
                ) : temp2 ? (
                  <p className="text-[11px] text-emerald-600 font-semibold">✓ Température Conforme</p>
                ) : null}
              </div>

              {/* Zone 3 Temperature - UNLOCKED ONLY IF ZONE 2 IS FILLED */}
              <div className={`space-y-1 transition-all ${!temp2 ? "opacity-35 pointer-events-none" : "opacity-100"}`}>
                <div className="flex justify-between items-center text-xs font-bold text-gray-700 uppercase">
                  <span>Température Zone 3</span>
                  <span className="text-gray-400">Cible: {selectedProduct.targetTemp3}°C ±{selectedProduct.tempTolerance}</span>
                </div>
                <input
                  type="number"
                  disabled={!temp2}
                  placeholder={temp2 ? `Cible: ${selectedProduct.targetTemp3}°C` : "En attente de la Zone 2..."}
                  value={temp3}
                  onChange={(e) => {
                    setTemp3(e.target.value);
                    if (!e.target.value) { setTemp4(""); setTempFiliere(""); }
                  }}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 disabled:bg-gray-50"
                />
                {devTemp3.isDeviant ? (
                  <p className="text-[11px] text-amber-600 font-semibold flex items-center gap-1 bg-amber-50 p-1.5 rounded border border-amber-100">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" /> {devTemp3.message}
                  </p>
                ) : temp3 ? (
                  <p className="text-[11px] text-emerald-600 font-semibold">✓ Température Conforme</p>
                ) : null}
              </div>

              {/* Zone 4 Temperature - UNLOCKED ONLY IF ZONE 3 IS FILLED */}
              <div className={`space-y-1 transition-all ${!temp3 ? "opacity-35 pointer-events-none" : "opacity-100"}`}>
                <div className="flex justify-between items-center text-xs font-bold text-gray-700 uppercase">
                  <span>Température Zone 4</span>
                  <span className="text-gray-400">Cible: {selectedProduct.targetTemp4}°C ±{selectedProduct.tempTolerance}</span>
                </div>
                <input
                  type="number"
                  disabled={!temp3}
                  placeholder={temp3 ? `Cible: ${selectedProduct.targetTemp4}°C` : "En attente de la Zone 3..."}
                  value={temp4}
                  onChange={(e) => {
                    setTemp4(e.target.value);
                    if (!e.target.value) { setTempFiliere(""); }
                  }}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 disabled:bg-gray-50"
                />
                {devTemp4.isDeviant ? (
                  <p className="text-[11px] text-amber-600 font-semibold flex items-center gap-1 bg-amber-50 p-1.5 rounded border border-amber-100">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" /> {devTemp4.message}
                  </p>
                ) : temp4 ? (
                  <p className="text-[11px] text-emerald-600 font-semibold">✓ Température Conforme</p>
                ) : null}
              </div>

              {/* Die / Filière Temperature - UNLOCKED ONLY IF ZONE 4 IS FILLED */}
              <div className={`space-y-1 transition-all ${!temp4 ? "opacity-35 pointer-events-none" : "opacity-100"}`}>
                <div className="flex justify-between items-center text-xs font-bold text-gray-700 uppercase">
                  <span className="text-red-700">Température de la Filière / Tête</span>
                  <span className="text-gray-400 font-medium">Cible: {selectedProduct.targetTempFiliere}°C ±{selectedProduct.tempTolerance}</span>
                </div>
                <input
                  type="number"
                  disabled={!temp4}
                  placeholder={temp4 ? `Cible: ${selectedProduct.targetTempFiliere}°C` : "En attente de la Zone 4..."}
                  value={tempFiliere}
                  onChange={(e) => setTempFiliere(e.target.value)}
                  className="w-full border border-red-200 rounded-xl px-3 py-2 text-sm bg-red-50/20 font-semibold focus:outline-none focus:ring-2 focus:ring-red-500 disabled:bg-gray-50"
                />
                {devTempFiliere.isDeviant ? (
                  <p className="text-[11px] text-amber-600 font-semibold flex items-center gap-1 bg-amber-50 p-1.5 rounded border border-amber-100">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" /> {devTempFiliere.message}
                  </p>
                ) : tempFiliere ? (
                  <p className="text-[11px] text-emerald-600 font-semibold">✓ Température de Filière Conforme</p>
                ) : null}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Corona Treatment */}
        {step === 4 && (
          <div className="p-5 sm:p-6 space-y-6 animate-fade-in" id="step-corona-view">
            <div className="border-b border-gray-100 pb-3">
              <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                <Zap className="w-5 h-5 text-sky-500" /> Contrôle du Traitement Corona des 10 Plaques
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Saisissez les tensions superficielles mesurées en Dyne/cm sur chacune des 10 plaques.
              </p>
            </div>

            <div className="space-y-4">
              {!selectedProduct.hasCorona ? (
                <div className="bg-sky-50 border border-sky-100 rounded-xl p-5 text-center text-sky-900 space-y-2">
                  <p className="font-semibold text-sm">Non Applicable</p>
                  <p className="text-xs text-sky-700">
                    Le produit sélectionné <strong>[{selectedProduct.code}]</strong> ne nécessite pas de traitement corona. Vous pouvez passer directement à l'étape suivante.
                  </p>
                </div>
              ) : (
                <>
                  <div className="bg-sky-50/50 border border-sky-100 rounded-xl p-3.5 text-xs text-sky-950 flex justify-between items-center">
                    <div>
                      <span className="font-bold text-sky-900 block mb-0.5">Cibles & Tolérances :</span>
                      Cible standard : <strong className="text-sky-950">{selectedProduct.targetCorona} Dyne</strong> (Plage conforme : {selectedProduct.coronaMin} - {selectedProduct.coronaMax} Dyne).
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-sky-700 bg-sky-100/50 px-2 py-0.5 rounded">
                        10 Échantillons
                      </span>
                    </div>
                  </div>

                  {/* Face 1: 10 Plates Inputs */}
                  <div className="bg-slate-50/50 border border-slate-200/60 rounded-xl p-4 space-y-3">
                    <span className="text-[11px] font-bold text-sky-700 uppercase tracking-wider block">
                      Tension superficielle - FACE 1 (Dyne/cm) :
                    </span>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                      {coronaFace1List.map((val, idx) => {
                        const isPlateDeviant = val > 0 && (val < selectedProduct.coronaMin || val > selectedProduct.coronaMax);
                        return (
                          <div key={idx} className="space-y-1">
                            <label className="block text-[10px] font-bold text-slate-600">
                              Plaque {idx + 1}
                            </label>
                            <input
                              type="number"
                              required
                              placeholder={`${selectedProduct.targetCorona}`}
                              value={val === 0 ? "" : val}
                              onChange={(e) => handleCoronaFace1Change(idx, e.target.value)}
                              className={`w-full border rounded-lg px-2 py-1.5 text-xs text-center font-mono focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                                isPlateDeviant 
                                  ? "bg-red-50 border-red-300 text-red-900 focus:ring-red-500" 
                                  : val > 0 
                                    ? "bg-emerald-50/30 border-emerald-200 text-slate-800"
                                    : "bg-white border-slate-200"
                              }`}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Face 2 Input / Toggle NA */}
                  <div className="bg-slate-50/50 border border-slate-200/60 rounded-xl p-4 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-bold text-purple-700 uppercase tracking-wider">
                        Tension superficielle - FACE 2 (Dyne/cm) :
                      </span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          id="corona-f2-na-checkbox"
                          checked={coronaFace2 === "NA"}
                          onChange={(e) => {
                            const isChecked = e.target.checked;
                            const val = isChecked ? "NA" : "";
                            setCoronaFace2(val);
                            
                            // If marked NA, reset list to 0 or leave empty
                            if (isChecked) {
                              setCoronaFace2List(Array(10).fill(0));
                            } else {
                              setCoronaFace2List(Array(10).fill(selectedProduct.targetCorona));
                            }

                            // Calculate average
                            const avg1 = coronaFace1 !== undefined ? coronaFace1 : 0;
                            const finalVal = avg1 > 0
                              ? (isChecked ? avg1 : Math.round((avg1 + selectedProduct.targetCorona) / 2))
                              : undefined;
                            setCoronaValue(finalVal !== undefined ? finalVal.toString() : "");
                          }}
                          className="w-3.5 h-3.5 rounded text-blue-600 focus:ring-blue-500"
                        />
                        <label htmlFor="corona-f2-na-checkbox" className="text-xs font-bold text-slate-500 uppercase cursor-pointer select-none">
                          Non exigé (NA)
                        </label>
                      </div>
                    </div>

                    {coronaFace2 !== "NA" ? (
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 animate-fade-in">
                        {coronaFace2List.map((val, idx) => {
                          const isPlateDeviant = val > 0 && (val < selectedProduct.coronaMin || val > selectedProduct.coronaMax);
                          return (
                            <div key={idx} className="space-y-1">
                              <label className="block text-[10px] font-bold text-slate-600">
                                Plaque {idx + 1}
                              </label>
                              <input
                                type="number"
                                required
                                placeholder={`${selectedProduct.targetCorona}`}
                                value={val === 0 ? "" : val}
                                onChange={(e) => handleCoronaFace2Change(idx, e.target.value)}
                                className={`w-full border rounded-lg px-2 py-1.5 text-xs text-center font-mono focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                                  isPlateDeviant 
                                    ? "bg-red-50 border-red-300 text-red-900 focus:ring-red-500" 
                                    : val > 0 
                                      ? "bg-emerald-50/30 border-emerald-200 text-slate-800"
                                      : "bg-white border-slate-200"
                                }`}
                              />
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="bg-slate-100 border border-dashed border-slate-300 text-slate-500 rounded-xl p-4 text-center text-xs font-medium italic">
                        Face 2 désactivée (Marquée NA)
                      </div>
                    )}
                  </div>

                  {/* Real-time calculated average & deviation warnings */}
                  {coronaFace1 !== undefined && (
                    <div className="bg-slate-100 p-3.5 rounded-xl border border-slate-200 text-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div>
                        <span className="font-semibold text-slate-700">Moyenne Corona calculée :</span>
                        <span className="ml-1 text-sm font-extrabold text-slate-900">{coronaValue} Dyne</span>
                        {coronaFace2 !== "NA" && coronaFace2 !== "" && (
                          <span className="text-[10px] text-slate-500 block sm:inline sm:ml-2">
                            (Face 1: {coronaFace1} | Face 2: {coronaFace2})
                          </span>
                        )}
                      </div>
                      
                      {(() => {
                        const dev = getCoronaDeviation();
                        if (dev.isDeviant) {
                          return (
                            <span className="bg-red-100 text-red-800 font-bold px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5" /> Hors tolérances
                            </span>
                          );
                        } else {
                          return (
                            <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider">
                              ✓ Corona Conforme
                            </span>
                          );
                        }
                      })()}
                    </div>
                  )}

                  {/* Evolution Curve of the 10 Corona measurements */}
                  <div className="space-y-2 border border-slate-200/60 rounded-xl p-4 bg-white shadow-3xs">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                      Courbe d'évolution du traitement Corona (10 Échantillons) :
                    </span>
                    <div className="h-48 w-full text-[10px] mt-1">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={coronaChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                          <XAxis dataKey="name" stroke="#64748b" fontSize={9} />
                          <YAxis 
                            stroke="#64748b" 
                            fontSize={9} 
                            domain={[
                              Math.max(0, Math.floor(selectedProduct.coronaMin - 5)),
                              Math.ceil(selectedProduct.coronaMax + 5)
                            ]}
                          />
                          <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                          <ReferenceLine y={selectedProduct.targetCorona} stroke="#3b82f6" strokeDasharray="4 4" label={{ value: 'Cible', position: 'insideRight', fill: '#3b82f6', fontSize: 8 }} />
                          <ReferenceLine y={selectedProduct.coronaMin} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Min', position: 'insideLeft', fill: '#ef4444', fontSize: 8 }} />
                          <ReferenceLine y={selectedProduct.coronaMax} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Max', position: 'insideLeft', fill: '#ef4444', fontSize: 8 }} />
                          <Line 
                            type="monotone" 
                            dataKey="Face 1 (Dyne)" 
                            stroke="#0ea5e9" 
                            strokeWidth={2} 
                            activeDot={{ r: 5 }} 
                            dot={{ r: 3, strokeWidth: 1 }} 
                          />
                          {coronaFace2 !== "NA" && (
                            <Line 
                              type="monotone" 
                              dataKey="Face 2 (Dyne)" 
                              stroke="#a855f7" 
                              strokeWidth={2} 
                              activeDot={{ r: 5 }} 
                              dot={{ r: 3, strokeWidth: 1 }} 
                            />
                          )}
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* STEP 5: Thickness */}
        {step === 5 && (
          <div className="p-4 sm:p-6 space-y-5 animate-fade-in">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                <Layers className="w-5 h-5 text-blue-600" /> Contrôle d'Épaisseur (10 Plaques x 5 Points)
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Saisissez les 5 points de mesure d'épaisseur pour les 10 plaques prélevées.
              </p>
            </div>

            {/* Target reminder & Quick Fill helper */}
            <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs">
              <div className="text-blue-950 font-medium">
                Consigne : <strong className="text-blue-700">{selectedProduct.targetThickness} {selectedProduct.thicknessUnit}</strong> (Marge tolérée : {selectedProduct.thicknessMin} - {selectedProduct.thicknessMax} {selectedProduct.thicknessUnit})
              </div>
              <button
                type="button"
                onClick={() => {
                  const filled = generateMatrixOfTarget(selectedProduct.targetThickness);
                  setThicknessMatrix(filled);
                  setThickness(selectedProduct.targetThickness.toString());
                }}
                className="bg-blue-100 hover:bg-blue-200 text-blue-800 px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer"
              >
                ⚡ Remplissage rapide ({selectedProduct.targetThickness})
              </button>
            </div>

            {/* Matrix table with horizontal scroll support for small mobile phones */}
            <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white shadow-xs">
              <table className="min-w-full divide-y divide-slate-150 text-left">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-3 py-2 text-[10px] font-extrabold text-slate-500 uppercase tracking-wider text-center w-16">Plaque</th>
                    {[1, 2, 3, 4, 5].map(pt => (
                      <th key={pt} className="px-1.5 py-2 text-[10px] font-extrabold text-slate-500 uppercase tracking-wider text-center">Pt {pt}</th>
                    ))}
                    <th className="px-3 py-2 text-[10px] font-extrabold text-slate-500 uppercase tracking-wider text-center w-20">Moy.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {thicknessMatrix.map((row, rowIndex) => {
                    const rowAvg = Number((row.reduce((a, b) => a + b, 0) / row.length).toFixed(1));
                    const isRowDeviant = rowAvg < selectedProduct.thicknessMin || rowAvg > selectedProduct.thicknessMax;
                    return (
                      <tr key={rowIndex} className="hover:bg-slate-50/50">
                        <td className="px-2 py-1.5 text-xs font-bold text-slate-600 text-center bg-slate-50/40">
                          Pl. {rowIndex + 1}
                        </td>
                        {row.map((val, colIndex) => (
                          <td key={colIndex} className="px-1 py-1.5 text-center">
                            <input
                              type="number"
                              min="0"
                              step="any"
                              value={val || ""}
                              onChange={(e) => {
                                const newval = Number(e.target.value);
                                const newMatrix = thicknessMatrix.map((r, ri) => 
                                  ri === rowIndex ? r.map((c, ci) => ci === colIndex ? newval : c) : r
                                );
                                setThicknessMatrix(newMatrix);
                                const totalAvg = getMatrixAverage(newMatrix);
                                setThickness(totalAvg.toString());
                              }}
                              className="w-12 sm:w-14 text-center text-xs font-bold border border-slate-300 rounded py-1 px-0.5 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            />
                          </td>
                        ))}
                        <td className={`px-2 py-1.5 text-xs font-extrabold text-center rounded-r-lg ${isRowDeviant ? "text-red-600 bg-red-50" : "text-emerald-700 bg-emerald-50/30"}`}>
                          {rowAvg}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Thickness Evolution Curve container */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <span className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                Courbe d'évolution de l'épaisseur (µm)
              </span>

              <div className="h-44 w-full text-xs">
                {(() => {
                  const chartData = thicknessMatrix.map((row, i) => {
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
                        <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                        <YAxis 
                          stroke="#64748b" 
                          fontSize={10} 
                          domain={[
                            Math.floor(selectedProduct.thicknessMin - 5),
                            Math.ceil(selectedProduct.thicknessMax + 5)
                          ]} 
                          tickLine={false}
                        />
                        <Tooltip />
                        <ReferenceLine y={selectedProduct.targetThickness} stroke="#3b82f6" strokeDasharray="4 4" label={{ value: 'Cible', position: 'insideRight', fill: '#3b82f6', fontSize: 9 }} />
                        <ReferenceLine y={selectedProduct.thicknessMin} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Min', position: 'insideLeft', fill: '#ef4444', fontSize: 9 }} />
                        <ReferenceLine y={selectedProduct.thicknessMax} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Max', position: 'insideLeft', fill: '#ef4444', fontSize: 9 }} />
                        <Line type="monotone" dataKey="Moyenne" stroke="#0f172a" strokeWidth={2.5} activeDot={{ r: 6 }} dot={{ r: 3.5, strokeWidth: 1.5 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  );
                })()}
              </div>
            </div>

            {/* Calculated Average Summary Panel */}
            <div className="bg-slate-100 p-3.5 rounded-xl border border-slate-200 text-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <span className="font-semibold text-slate-700">Épaisseur Globale Moyenne :</span>
                <span className="ml-1 text-sm font-extrabold text-slate-900">{thickness} {selectedProduct.thicknessUnit}</span>
              </div>
              {(() => {
                const dev = getThicknessDeviation(thickness, selectedProduct);
                if (dev.isDeviant) {
                  return (
                    <span className="bg-red-100 text-red-800 font-bold px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> Hors tolérances
                    </span>
                  );
                }
                return (
                  <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider">
                    ✓ Épaisseur Conforme
                  </span>
                );
              })()}
            </div>
          </div>
        )}

        {/* STEP 6: Dimension */}
        {step === 6 && (
          <div className="p-5 sm:p-6 space-y-6 animate-fade-in" id="step-dimension-view">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                <Maximize2 className="w-5 h-5 text-blue-600" /> Mesure Dimensionnelle des 10 Plaques
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Saisissez les dimensions (largeur/diamètre) mesurées pour chacune des 10 plaques prélevées.
              </p>
            </div>

            <div className="space-y-4">
              <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 text-xs text-blue-950 flex justify-between items-center">
                <div>
                  <span className="font-bold text-blue-900 block mb-0.5">Dimension standard exigée :</span>
                  Cible : <strong>{selectedProduct.targetDimension} mm</strong> (Marge : {selectedProduct.dimensionMin} à {selectedProduct.dimensionMax} mm).
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-blue-700 bg-blue-100/50 px-2 py-0.5 rounded">
                    10 Échantillons
                  </span>
                </div>
              </div>

              {/* Grid of 10 Plate inputs */}
              <div className="bg-slate-50/50 border border-slate-200/60 rounded-xl p-4 space-y-3">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Valeurs individuelles (mm) :
                </span>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {dimensionsList.map((val, idx) => {
                    const isPlateDeviant = val > 0 && (val < selectedProduct.dimensionMin || val > selectedProduct.dimensionMax);
                    return (
                      <div key={idx} className="space-y-1">
                        <label className="block text-[10px] font-bold text-slate-600">
                          Plaque {idx + 1}
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            step="any"
                            required
                            placeholder={`${selectedProduct.targetDimension}`}
                            value={val === 0 ? "" : val}
                            onChange={(e) => handleDimensionChange(idx, e.target.value)}
                            className={`w-full border rounded-lg px-2 py-1.5 text-xs text-center font-mono focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                              isPlateDeviant 
                                ? "bg-red-50 border-red-300 text-red-900 focus:ring-red-500" 
                                : val > 0 
                                  ? "bg-emerald-50/30 border-emerald-200 text-slate-800"
                                  : "bg-white border-slate-200"
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Real-time Statistics / Average Indicator */}
              <div className="bg-slate-100 p-3.5 rounded-xl border border-slate-200 text-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <span className="font-semibold text-slate-700">Dimension Moyenne Calculée :</span>
                  <span className="ml-1 text-sm font-extrabold text-slate-900">
                    {dimension ? `${dimension} mm` : "En attente de saisie..."}
                  </span>
                </div>
                {(() => {
                  if (!dimension) return null;
                  const dev = getDimensionDeviation(dimension, selectedProduct);
                  if (dev.isDeviant) {
                    return (
                      <span className="bg-red-100 text-red-800 font-bold px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" /> Hors tolérances
                      </span>
                    );
                  }
                  return (
                    <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider">
                      ✓ Moyenne Conforme
                    </span>
                  );
                })()}
              </div>

              {/* Evolution Curve of the 10 Dimensions */}
              <div className="space-y-2 border border-slate-200/60 rounded-xl p-4 bg-white shadow-3xs">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Courbe d'évolution des dimensions (10 Plaques) :
                </span>
                <div className="h-48 w-full text-[10px] mt-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dimensionChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={9} />
                      <YAxis 
                        stroke="#64748b" 
                        fontSize={9} 
                        domain={[
                          Math.floor(selectedProduct.dimensionMin - 5),
                          Math.ceil(selectedProduct.dimensionMax + 5)
                        ]}
                      />
                      <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                      <ReferenceLine y={selectedProduct.targetDimension} stroke="#3b82f6" strokeDasharray="4 4" label={{ value: 'Cible', position: 'insideRight', fill: '#3b82f6', fontSize: 8 }} />
                      <ReferenceLine y={selectedProduct.dimensionMin} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Min', position: 'insideLeft', fill: '#ef4444', fontSize: 8 }} />
                      <ReferenceLine y={selectedProduct.dimensionMax} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Max', position: 'insideLeft', fill: '#ef4444', fontSize: 8 }} />
                      <Line 
                        type="monotone" 
                        dataKey="Dimension (mm)" 
                        stroke="#10b981" 
                        strokeWidth={2} 
                        activeDot={{ r: 5 }} 
                        dot={{ r: 3, strokeWidth: 1 }} 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* STEP 7: Fragilité des Plaques */}
        {step === 7 && (
          <div className="p-5 sm:p-6 space-y-5 animate-fade-in" id="step-fragility-view">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-600" /> Contrôle de Fragilité des Plaques
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Vérifiez la résistance mécanique des plaques et l'absence de fragilité critique.
              </p>
            </div>

            <div className="space-y-4">
              <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-4 text-xs text-gray-900">
                <span className="font-bold text-gray-700 block mb-1">Méthode de contrôle :</span>
                <p className="italic">Vérifier que les plaques extrudées résistent aux tests de pliage et d'impact mécanique standard sans fissuration ni rupture fragile.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">
                  Résultat du test de fragilité des plaques :
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFragilityOk(true)}
                    className={`py-3.5 px-4 rounded-xl text-sm font-semibold border flex flex-col items-center gap-1.5 justify-center transition-all ${
                      fragilityOk === true
                        ? "bg-emerald-50 border-emerald-500 text-emerald-800 ring-2 ring-emerald-500/20"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <CheckCircle2 className={`w-5 h-5 ${fragilityOk === true ? "text-emerald-600" : "text-gray-400"}`} />
                    <span>Conforme / Résistant</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFragilityOk(false)}
                    className={`py-3.5 px-4 rounded-xl text-sm font-semibold border flex flex-col items-center gap-1.5 justify-center transition-all ${
                      fragilityOk === false
                        ? "bg-red-50 border-red-500 text-red-800 ring-2 ring-red-500/20"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <AlertTriangle className={`w-5 h-5 ${fragilityOk === false ? "text-red-600" : "text-gray-400"}`} />
                    <span>Fragile / Échec</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Remarques & Observations du test de fragilité
                </label>
                <textarea
                  placeholder="Saisissez les observations : comportement au pliage, micro-fissures observées, résistance au choc..."
                  value={fragilityNotes}
                  onChange={(e) => setFragilityNotes(e.target.value)}
                  rows={3}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 8: Contrôle de la Couleur */}
        {step === 8 && (
          <div className="p-5 sm:p-6 space-y-5 animate-fade-in" id="step-color-view">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                <Palette className="w-5 h-5 text-blue-600" /> Contrôle de la Couleur / Teinte
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Contrôlez la conformité de la couleur produite par rapport au standard demandé.
              </p>
            </div>

            <div className="space-y-4">
              <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 text-xs text-blue-950">
                <span className="font-bold text-blue-900 block mb-1">Cible Couleur Demandée :</span>
                Couleur de la production : <strong className="text-blue-800">{productColor}</strong>.
              </div>

              {/* Color Conformity Switch */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">
                  La couleur est-elle conforme au standard ?
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setColorOk(true)}
                    className={`py-3.5 px-4 rounded-xl text-sm font-semibold border flex flex-col items-center gap-1.5 justify-center transition-all ${
                      colorOk === true
                        ? "bg-emerald-50 border-emerald-500 text-emerald-800 ring-2 ring-emerald-500/20"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <CheckCircle2 className={`w-5 h-5 ${colorOk === true ? "text-emerald-600" : "text-gray-400"}`} />
                    <span>Couleur Conforme</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setColorOk(false)}
                    className={`py-3.5 px-4 rounded-xl text-sm font-semibold border flex flex-col items-center gap-1.5 justify-center transition-all ${
                      colorOk === false
                        ? "bg-red-50 border-red-500 text-red-800 ring-2 ring-red-500/20"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <AlertTriangle className={`w-5 h-5 ${colorOk === false ? "text-red-600" : "text-gray-400"}`} />
                    <span>Écart de Teinte</span>
                  </button>
                </div>
              </div>

              {/* Delta E numerical value (Optional) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Écart de Couleur dE (Delta E) - Facultatif
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="ex: 0.45"
                    value={colorDeltaE}
                    onChange={(e) => setColorDeltaE(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-bold font-mono">
                    dE
                  </span>
                </div>
                {colorDeltaE !== "" && !isNaN(Number(colorDeltaE)) && (
                  <p className={`text-[11px] font-semibold mt-1.5 ${Number(colorDeltaE) > 1.0 ? "text-red-600" : "text-emerald-600"}`}>
                    {Number(colorDeltaE) > 1.0 
                      ? `⚠️ Écart de couleur important (Delta E > 1.0)` 
                      : `✓ Écart acceptable (Delta E ≤ 1.0)`}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Remarques d'aspect de couleur & brillance
                </label>
                <textarea
                  placeholder="Précisez les détails : reflet, teinte trop foncée, manque de colorant, brillance conforme..."
                  value={colorNotes}
                  onChange={(e) => setColorNotes(e.target.value)}
                  rows={3}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 9: Surface Aspect */}
        {step === 9 && (
          <div className="p-5 sm:p-6 space-y-5 animate-fade-in" id="step-surface-view">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-blue-600" /> Contrôle de l'État de Surface
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Examinez visuellement l'aspect extérieur du produit extrudé.
              </p>
            </div>

            <div className="space-y-4">
              <div className="bg-gray-50 border border-gray-200/60 rounded-xl p-4 text-xs text-gray-900">
                <span className="font-bold text-gray-700 block mb-1">Aspect cible requis :</span>
                <p className="italic">"{selectedProduct.surfaceConditionTarget}"</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">
                  L'état de surface est-il conforme au standard ?
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSurfaceOk(true)}
                    className={`py-3.5 px-4 rounded-xl text-sm font-semibold border flex flex-col items-center gap-1.5 justify-center transition-all ${
                      surfaceOk === true
                        ? "bg-emerald-50 border-emerald-500 text-emerald-800 ring-2 ring-emerald-500/20"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <CheckCircle2 className={`w-5 h-5 ${surfaceOk === true ? "text-emerald-600" : "text-gray-400"}`} />
                    <span>Conforme</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSurfaceOk(false)}
                    className={`py-3.5 px-4 rounded-xl text-sm font-semibold border flex flex-col items-center gap-1.5 justify-center transition-all ${
                      surfaceOk === false
                        ? "bg-red-50 border-red-500 text-red-800 ring-2 ring-red-500/20"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <AlertTriangle className={`w-5 h-5 ${surfaceOk === false ? "text-red-600" : "text-gray-400"}`} />
                    <span>Non-Conforme / Écart</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Remarques d'aspect visuel / État de surface
                </label>
                <textarea
                  placeholder="Notez toute imperfection : stries, grains de gel, bulles, vagues, variations d'opacité, ou certifiez la conformité."
                  value={surfaceNotes}
                  onChange={(e) => setSurfaceNotes(e.target.value)}
                  rows={3}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 10: Summary and Final submit */}
        {step === 10 && (
          <div className="p-5 sm:p-6 space-y-4 animate-fade-in" id="step-summary-view">
            <div className="border-b border-slate-100 pb-2">
              <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                <Check className="w-5 h-5 text-blue-600" /> Récapitulatif et Validation
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Examinez le rapport général avant l'enregistrement automatique du protocole.
              </p>
            </div>

            <div className="space-y-3">
              {/* Deviations Alert Panel */}
              {getAllDeviations().length > 0 ? (
                <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl space-y-1.5 text-xs">
                  <span className="font-bold text-red-900 uppercase tracking-wider flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                    Alerte : Déviations Détectées ({getAllDeviations().length})
                  </span>
                  <ul className="list-disc pl-4 space-y-0.5 text-red-800 font-medium leading-relaxed">
                    {getAllDeviations().map((dev, i) => (
                      <li key={i}>{dev}</li>
                    ))}
                  </ul>
                  <p className="text-[10px] text-red-600 italic mt-1">
                    ⚠️ Les valeurs hors tolérances seront signalées en rouge sur le rapport PDF officiel.
                  </p>
                </div>
              ) : (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  Parfait ! Aucune déviation n'a été détectée. Le produit est 100% conforme.
                </div>
              )}

              {/* Technical Summary table */}
              <div className="border border-gray-200 rounded-xl overflow-hidden text-xs bg-gray-50/50">
                <div className="bg-gray-100 p-2 font-bold text-gray-700 border-b border-gray-200 text-[10px] uppercase tracking-wider">
                  Données du Procédé & Produit
                </div>
                <div className="divide-y divide-gray-100 px-3 py-1 bg-white">
                  <div className="flex justify-between py-1.5">
                    <span className="text-gray-500">Produit extrudé :</span>
                    <span className="font-bold text-gray-900">{selectedProduct.name}</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-gray-500">Machine & Lot :</span>
                    <span className="font-medium text-gray-800">{machine} / <span className="font-mono">{lotNumber}</span></span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-gray-500">Contrôleur :</span>
                    <span className="font-medium text-gray-800">{inspector}</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-gray-500">Températures (°C) :</span>
                    <span className="font-mono text-gray-800">
                      Z1:{temp1} | Z2:{temp2} | Z3:{temp3} | Z4:{temp4} | <span className="font-bold text-red-600">Fil:{tempFiliere}</span>
                    </span>
                  </div>
                  {selectedProduct.hasCorona && (
                    <div className="flex justify-between py-1.5">
                      <span className="text-gray-500">Corona (Dyne) :</span>
                      <span className={`font-semibold ${devCorona.isDeviant ? "text-red-600" : "text-emerald-700"}`}>
                        {coronaValue} Dyne
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between py-1.5">
                    <span className="text-gray-500">Épaisseur mesurée :</span>
                    <span className={`font-semibold ${devThickness.isDeviant ? "text-red-600" : "text-emerald-700"}`}>
                      {thickness} {selectedProduct.thicknessUnit}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-gray-500">Dimension :</span>
                    <span className={`font-semibold ${devDimension.isDeviant ? "text-red-600" : "text-emerald-700"}`}>
                      {dimension} mm
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-gray-500">Mélange & Aspect :</span>
                    <span className="font-medium text-gray-800">
                      Mélange: {blendOk ? "✓" : "❌"} | Aspect: {surfaceOk ? "✓" : "❌"}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-gray-500">Fragilité & Couleur :</span>
                    <span className="font-medium text-gray-800">
                      Plaques: {fragilityOk ? "✓ Résistant" : "❌ Fragile"} | Couleur: {colorOk ? "✓ Conforme" : "❌ Écart"}{colorDeltaE ? ` (dE: ${colorDeltaE})` : ""}
                    </span>
                  </div>
                </div>
              </div>

              {/* Final Comment Box */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Commentaires finaux / Remarques de libération du lot
                </label>
                <textarea
                  placeholder="Entrez vos remarques finales, pannes, explications de déviation..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={2}
                  className="w-full border border-slate-300 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Form Bottom Wizard Navigation Buttons */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={handlePrevStep}
              className="flex items-center gap-1 px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Précédent
            </button>
          ) : (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800"
            >
              Annuler
            </button>
          )}

          {step < 10 ? (
            <button
              type="button"
              disabled={!isStepValid(step)}
              onClick={handleNextStep}
              className={`flex items-center gap-1.5 py-2.5 px-5 rounded-xl text-xs font-bold shadow-xs transition-all ${
                isStepValid(step)
                  ? "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-md shadow-blue-500/15"
                  : "bg-slate-100 text-slate-400 cursor-not-allowed"
              }`}
              id="next-step-btn"
            >
              Suivant <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl shadow-md shadow-blue-500/15 transition-all text-xs"
              id="submit-record-btn"
            >
              <Save className="w-4 h-4" /> Enregistrer & Valider
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
