export interface ProductType {
  id: string;
  name: string; // Désignation du produit
  code: string; // Code Article
  
  // Formulation standard
  formulaIng1: string;
  formulaPct1: number;
  formulaIng2: string;
  formulaPct2: number;
  formulaIng3: string;
  formulaPct3: number;
  formulaIng4: string;
  formulaPct4: number;

  targetTemp1: number;
  targetTemp2: number;
  targetTemp3: number;
  targetTemp4: number;
  targetTempFiliere: number;
  tempTolerance: number; // e.g. 5 for ±5°C
  blendNote: string;
  targetThickness: number;
  thicknessMin: number;
  thicknessMax: number;
  thicknessUnit: "µm" | "mm";
  targetDimension: number; // width or diameter
  dimensionMin: number;
  dimensionMax: number;
  dimensionUnit: "mm";
  hasCorona: boolean;
  targetCorona: number; // dyne
  coronaMin: number;
  coronaMax: number;
  surfaceConditionTarget: string;
}

export interface ControlRecord {
  id: string;
  date: string; // ISO String or YYYY-MM-DD
  inspector: string;
  machine: string;
  lotNumber: string;
  productId: string;
  productName: string;
  productCode: string;
  productColor: string; // Couleur sélectionnée
  
  // Pourcentages réels saisis pour le dosage
  measuredPct1: number;
  measuredPct2: number;
  measuredPct3: number;
  measuredPct4: number;

  // Measured Process values
  temp1: number;
  temp2: number;
  temp3: number;
  temp4: number;
  tempFiliere: number;
  blendOk: boolean;
  blendNotes: string;
  
  // Dual-face corona results
  coronaFace1?: number; // Valeur Face 1
  coronaFace2?: string; // Valeur Face 2 (nombre sous forme de texte ou "NA")
  coronaValue?: number; // Compatibilité : moyenne ou valeur face 1
  coronaFace1List?: number[]; // Liste des 10 valeurs de traitement Face 1
  coronaFace2List?: number[]; // Liste des 10 valeurs de traitement Face 2 (si actif)

  // Matrice d'épaisseur : 10 plaques x 5 points
  thicknessMatrix?: number[][];

  // Measured Product values
  thickness: number; // Épaisseur moyenne calculée
  dimension: number;
  dimensionsList?: number[];
  fragilityOk?: boolean;
  fragilityNotes?: string;
  colorOk?: boolean;
  colorNotes?: string;
  colorDeltaE?: number;
  surfaceOk: boolean;
  surfaceNotes: string;

  // General details
  comment: string;
  hasDeviations: boolean;
  deviationsList: string[];
}
