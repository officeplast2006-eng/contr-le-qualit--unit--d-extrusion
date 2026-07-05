import React, { useState } from "react";
import { ProductType } from "../types";
import { Plus, Edit2, Trash2, Check, X, ShieldAlert, Thermometer, Layers, Zap, Info } from "lucide-react";

interface ProductSettingsProps {
  products: ProductType[];
  onAddProduct: (product: ProductType) => void;
  onUpdateProduct: (product: ProductType) => void;
  onDeleteProduct: (id: string) => void;
}

export default function ProductSettings({
  products,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
}: ProductSettingsProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Partial<ProductType> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startAdd = () => {
    setCurrentProduct({
      id: "prod-" + Date.now(),
      name: "",
      code: "",
      formulaIng1: "Matière Principale",
      formulaPct1: 100,
      formulaIng2: "",
      formulaPct2: 0,
      formulaIng3: "",
      formulaPct3: 0,
      formulaIng4: "",
      formulaPct4: 0,
      targetTemp1: 180,
      targetTemp2: 190,
      targetTemp3: 200,
      targetTemp4: 210,
      targetTempFiliere: 215,
      tempTolerance: 5,
      blendNote: "",
      targetThickness: 50,
      thicknessMin: 45,
      thicknessMax: 55,
      thicknessUnit: "µm",
      targetDimension: 1000,
      dimensionMin: 995,
      dimensionMax: 1005,
      dimensionUnit: "mm",
      hasCorona: true,
      targetCorona: 40,
      coronaMin: 38,
      coronaMax: 42,
      surfaceConditionTarget: "Lisse, sans défauts apparents",
    });
    setIsEditing(true);
    setError(null);
  };

  const startEdit = (product: ProductType) => {
    setCurrentProduct({ ...product });
    setIsEditing(true);
    setError(null);
  };

  const saveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProduct) return;

    if (!currentProduct.name || !currentProduct.code) {
      setError("Le nom et le code du produit sont obligatoires.");
      return;
    }

    const p1 = Number(currentProduct.formulaPct1 || 0);
    const p2 = Number(currentProduct.formulaPct2 || 0);
    const p3 = Number(currentProduct.formulaPct3 || 0);
    const p4 = Number(currentProduct.formulaPct4 || 0);
    const sum = p1 + p2 + p3 + p4;

    if (sum !== 100 && sum !== 0) {
      setError(`La somme des pourcentages de formulation standard doit être égale à 100% (actuellement : ${sum}%). Veuillez corriger.`);
      return;
    }

    // Double check numeric values
    const item = {
      ...currentProduct,
      formulaIng1: currentProduct.formulaIng1 || "Composant 1",
      formulaPct1: p1,
      formulaIng2: currentProduct.formulaIng2 || "",
      formulaPct2: p2,
      formulaIng3: currentProduct.formulaIng3 || "",
      formulaPct3: p3,
      formulaIng4: currentProduct.formulaIng4 || "",
      formulaPct4: p4,
      targetTemp1: Number(currentProduct.targetTemp1 || 0),
      targetTemp2: Number(currentProduct.targetTemp2 || 0),
      targetTemp3: Number(currentProduct.targetTemp3 || 0),
      targetTemp4: Number(currentProduct.targetTemp4 || 0),
      targetTempFiliere: Number(currentProduct.targetTempFiliere || 0),
      tempTolerance: Number(currentProduct.tempTolerance || 0),
      targetThickness: Number(currentProduct.targetThickness || 0),
      thicknessMin: Number(currentProduct.thicknessMin || 0),
      thicknessMax: Number(currentProduct.thicknessMax || 0),
      targetDimension: Number(currentProduct.targetDimension || 0),
      dimensionMin: Number(currentProduct.dimensionMin || 0),
      dimensionMax: Number(currentProduct.dimensionMax || 0),
      targetCorona: Number(currentProduct.targetCorona || 0),
      coronaMin: Number(currentProduct.coronaMin || 0),
      coronaMax: Number(currentProduct.coronaMax || 0),
    } as ProductType;

    const exists = products.find((p) => p.id === item.id);
    if (exists) {
      onUpdateProduct(item);
    } else {
      onAddProduct(item);
    }

    setIsEditing(false);
    setCurrentProduct(null);
  };

  return (
    <div className="space-y-6" id="product-settings-page">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-gray-900">Paramètres Techniques des Produits</h2>
          <p className="text-sm text-gray-500">
            Gérez les fiches techniques de contrôle et tolérances pour chaque produit de l'usine d'extrusion.
          </p>
        </div>
        {!isEditing && (
          <button
            onClick={startAdd}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-xl shadow-md shadow-blue-500/10 transition-all text-xs sm:text-sm w-full sm:w-auto cursor-pointer"
            id="add-product-btn"
          >
            <Plus className="w-4 h-4" /> Ajouter un Produit
          </button>
        )}
      </div>

      {isEditing && currentProduct && (
        <form onSubmit={saveProduct} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-fade-in">
          <div className="p-4 bg-blue-50 border-b border-blue-100 flex items-center justify-between">
            <h3 className="font-semibold text-blue-950 flex items-center gap-2 text-sm sm:text-base">
              <Layers className="w-4 h-4 text-blue-600" />
              {currentProduct.id && products.some(p => p.id === currentProduct.id)
                ? `Modifier la fiche : ${currentProduct.name}`
                : "Nouvelle Fiche Technique d'Extrusion"}
            </h3>
            <button
              type="button"
              onClick={() => { setIsEditing(false); setCurrentProduct(null); }}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 sm:p-6 space-y-6">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs sm:text-sm flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            {/* Identifiants */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Nom du Produit / Référence commerciale
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Gaine PE-HD Transparente 50µm"
                  value={currentProduct.name || ""}
                  onChange={(e) => setCurrentProduct({ ...currentProduct, name: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  id="input-product-name"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Code Produit Interne (Unique)
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: PEHD-50-TRA"
                  value={currentProduct.code || ""}
                  onChange={(e) => setCurrentProduct({ ...currentProduct, code: e.target.value.toUpperCase() })}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  id="input-product-code"
                />
              </div>
            </div>

            {/* Mélange */}
            <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-100/80 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-amber-900 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-amber-600" /> Notes générales de dosage / Formulation
                </label>
                <textarea
                  placeholder="Spécifiez des commentaires de dosage complémentaires si nécessaire."
                  value={currentProduct.blendNote || ""}
                  onChange={(e) => setCurrentProduct({ ...currentProduct, blendNote: e.target.value })}
                  rows={2}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  id="input-product-blend"
                />
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-bold text-amber-950 uppercase tracking-wide">
                  Formulation standard cible (Total doit faire 100% ou rester à 0)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Ingredient 1 */}
                  <div className="flex gap-2 items-center bg-white p-2 rounded-lg border border-amber-100">
                    <input
                      type="text"
                      placeholder="Composant 1 (ex: PE-HD Vierge)"
                      value={currentProduct.formulaIng1 || ""}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, formulaIng1: e.target.value })}
                      className="w-2/3 border-b border-slate-200 text-xs py-1 focus:outline-none focus:border-blue-500"
                    />
                    <div className="w-1/3 flex items-center gap-1">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        placeholder="%"
                        value={currentProduct.formulaPct1 ?? 0}
                        onChange={(e) => setCurrentProduct({ ...currentProduct, formulaPct1: Number(e.target.value) })}
                        className="w-full text-right border-b border-slate-200 text-xs py-1 focus:outline-none focus:border-blue-500 font-bold font-mono"
                      />
                      <span className="text-xs text-gray-500 font-bold">%</span>
                    </div>
                  </div>

                  {/* Ingredient 2 */}
                  <div className="flex gap-2 items-center bg-white p-2 rounded-lg border border-amber-100">
                    <input
                      type="text"
                      placeholder="Composant 2 (ex: PE-BD)"
                      value={currentProduct.formulaIng2 || ""}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, formulaIng2: e.target.value })}
                      className="w-2/3 border-b border-slate-200 text-xs py-1 focus:outline-none focus:border-blue-500"
                    />
                    <div className="w-1/3 flex items-center gap-1">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        placeholder="%"
                        value={currentProduct.formulaPct2 ?? 0}
                        onChange={(e) => setCurrentProduct({ ...currentProduct, formulaPct2: Number(e.target.value) })}
                        className="w-full text-right border-b border-slate-200 text-xs py-1 focus:outline-none focus:border-blue-500 font-bold font-mono"
                      />
                      <span className="text-xs text-gray-500 font-bold">%</span>
                    </div>
                  </div>

                  {/* Ingredient 3 */}
                  <div className="flex gap-2 items-center bg-white p-2 rounded-lg border border-amber-100">
                    <input
                      type="text"
                      placeholder="Composant 3 (ex: Masterbatch)"
                      value={currentProduct.formulaIng3 || ""}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, formulaIng3: e.target.value })}
                      className="w-2/3 border-b border-slate-200 text-xs py-1 focus:outline-none focus:border-blue-500"
                    />
                    <div className="w-1/3 flex items-center gap-1">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        placeholder="%"
                        value={currentProduct.formulaPct3 ?? 0}
                        onChange={(e) => setCurrentProduct({ ...currentProduct, formulaPct3: Number(e.target.value) })}
                        className="w-full text-right border-b border-slate-200 text-xs py-1 focus:outline-none focus:border-blue-500 font-bold font-mono"
                      />
                      <span className="text-xs text-gray-500 font-bold">%</span>
                    </div>
                  </div>

                  {/* Ingredient 4 */}
                  <div className="flex gap-2 items-center bg-white p-2 rounded-lg border border-amber-100">
                    <input
                      type="text"
                      placeholder="Composant 4 (ex: Glissant)"
                      value={currentProduct.formulaIng4 || ""}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, formulaIng4: e.target.value })}
                      className="w-2/3 border-b border-slate-200 text-xs py-1 focus:outline-none focus:border-blue-500"
                    />
                    <div className="w-1/3 flex items-center gap-1">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        placeholder="%"
                        value={currentProduct.formulaPct4 ?? 0}
                        onChange={(e) => setCurrentProduct({ ...currentProduct, formulaPct4: Number(e.target.value) })}
                        className="w-full text-right border-b border-slate-200 text-xs py-1 focus:outline-none focus:border-blue-500 font-bold font-mono"
                      />
                      <span className="text-xs text-gray-500 font-bold">%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Températures */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-widest flex items-center gap-1 border-b border-gray-100 pb-1">
                <Thermometer className="w-4 h-4 text-red-500" /> Profil de Température de Consigne (°C)
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-500 uppercase">Zone 1</label>
                  <input
                    type="number"
                    required
                    value={currentProduct.targetTemp1 ?? ""}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, targetTemp1: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-sm text-center focus:ring-2 focus:ring-red-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-500 uppercase">Zone 2</label>
                  <input
                    type="number"
                    required
                    value={currentProduct.targetTemp2 ?? ""}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, targetTemp2: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-sm text-center focus:ring-2 focus:ring-red-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-500 uppercase">Zone 3</label>
                  <input
                    type="number"
                    required
                    value={currentProduct.targetTemp3 ?? ""}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, targetTemp3: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-sm text-center focus:ring-2 focus:ring-red-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-500 uppercase">Zone 4</label>
                  <input
                    type="number"
                    required
                    value={currentProduct.targetTemp4 ?? ""}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, targetTemp4: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-sm text-center focus:ring-2 focus:ring-red-500 focus:outline-none"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] font-semibold text-gray-500 uppercase">Filière / Tête</label>
                  <input
                    type="number"
                    required
                    value={currentProduct.targetTempFiliere ?? ""}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, targetTempFiliere: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-sm text-center font-semibold text-red-700 bg-red-50/50 focus:ring-2 focus:ring-red-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase">Marge d'erreur tolérée (°C)</label>
                <div className="flex items-center gap-2 max-w-[200px]">
                  <span className="text-slate-500 text-sm">±</span>
                  <input
                    type="number"
                    required
                    value={currentProduct.tempTolerance ?? ""}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, tempTolerance: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-1.5 text-sm text-center focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <span className="text-gray-500 text-sm">°C</span>
                </div>
              </div>
            </div>

            {/* Dimensions et Épaisseur */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Épaisseur */}
              <div className="space-y-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Épaisseur du produit</h4>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] text-gray-500">Unité</label>
                    <select
                      value={currentProduct.thicknessUnit || "µm"}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, thicknessUnit: e.target.value as "µm" | "mm" })}
                      className="w-full border border-slate-300 bg-white rounded-xl px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="µm">µm (Micron)</option>
                      <option value="mm">mm (Millimètre)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500">Cible</label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={currentProduct.targetThickness ?? ""}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, targetThickness: Number(e.target.value) })}
                      className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500">Min / Max</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="any"
                        required
                        placeholder="Min"
                        value={currentProduct.thicknessMin ?? ""}
                        onChange={(e) => setCurrentProduct({ ...currentProduct, thicknessMin: Number(e.target.value) })}
                        className="w-1/2 border border-gray-300 rounded-lg px-1 py-1.5 text-xs text-center focus:outline-none"
                      />
                      <span className="text-gray-400">-</span>
                      <input
                        type="number"
                        step="any"
                        required
                        placeholder="Max"
                        value={currentProduct.thicknessMax ?? ""}
                        onChange={(e) => setCurrentProduct({ ...currentProduct, thicknessMax: Number(e.target.value) })}
                        className="w-1/2 border border-gray-300 rounded-lg px-1 py-1.5 text-xs text-center focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Dimensions (Largeur / Diamètre) */}
              <div className="space-y-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Dimension principale (Largeur / Diamètre)</h4>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] text-gray-500">Unité</label>
                    <input
                      type="text"
                      disabled
                      value="mm"
                      className="w-full border border-gray-200 bg-gray-100 rounded-lg px-2 py-1.5 text-sm text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500">Cible (mm)</label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={currentProduct.targetDimension ?? ""}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, targetDimension: Number(e.target.value) })}
                      className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500">Min / Max</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="any"
                        required
                        placeholder="Min"
                        value={currentProduct.dimensionMin ?? ""}
                        onChange={(e) => setCurrentProduct({ ...currentProduct, dimensionMin: Number(e.target.value) })}
                        className="w-1/2 border border-gray-300 rounded-lg px-1 py-1.5 text-xs text-center focus:outline-none"
                      />
                      <span className="text-gray-400">-</span>
                      <input
                        type="number"
                        step="any"
                        required
                        placeholder="Max"
                        value={currentProduct.dimensionMax ?? ""}
                        onChange={(e) => setCurrentProduct({ ...currentProduct, dimensionMax: Number(e.target.value) })}
                        className="w-1/2 border border-gray-300 rounded-lg px-1 py-1.5 text-xs text-center focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Traitement Corona */}
            <div className="space-y-3 p-4 bg-sky-50/50 rounded-lg border border-sky-100">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-sky-950 uppercase tracking-wider flex items-center gap-1">
                  <Zap className="w-4 h-4 text-sky-600" /> Traitement Corona
                </h4>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={currentProduct.hasCorona ?? false}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, hasCorona: e.target.checked })}
                    className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-xs font-medium text-gray-700">Traitement requis</span>
                </label>
              </div>

              {currentProduct.hasCorona && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 animate-fade-in pt-1">
                  <div>
                    <label className="block text-[10px] text-gray-500">Cible (Dyne ou mN/m)</label>
                    <input
                      type="number"
                      required={currentProduct.hasCorona}
                      value={currentProduct.targetCorona ?? ""}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, targetCorona: Number(e.target.value) })}
                      className="w-full border border-gray-300 bg-white rounded-lg px-2.5 py-1.5 text-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500">Seuil Minimal Toléré</label>
                    <input
                      type="number"
                      required={currentProduct.hasCorona}
                      value={currentProduct.coronaMin ?? ""}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, coronaMin: Number(e.target.value) })}
                      className="w-full border border-gray-300 bg-white rounded-lg px-2.5 py-1.5 text-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500">Seuil Maximal Toléré</label>
                    <input
                      type="number"
                      required={currentProduct.hasCorona}
                      value={currentProduct.coronaMax ?? ""}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, coronaMax: Number(e.target.value) })}
                      className="w-full border border-gray-300 bg-white rounded-lg px-2.5 py-1.5 text-sm focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* État de Surface */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Aspect visuel attendu (État de surface)
              </label>
              <input
                type="text"
                required
                placeholder="ex: Parfaitement lisse, sans grumeaux, sans bulles"
                value={currentProduct.surfaceConditionTarget || ""}
                onChange={(e) => setCurrentProduct({ ...currentProduct, surfaceConditionTarget: e.target.value })}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => { setIsEditing(false); setCurrentProduct(null); }}
              className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-5 rounded-xl shadow-md shadow-blue-500/10 text-xs transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" /> Enregistrer la Fiche
            </button>
          </div>
        </form>
      )}

      {/* Grid of existing products */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {products.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-xl border border-gray-200/80 shadow-xs hover:shadow-md transition-all p-5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <span className="inline-block bg-slate-100 text-slate-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase mb-1">
                    Code: {product.code}
                  </span>
                  <h3 className="font-bold text-slate-900 text-base">{product.name}</h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => startEdit(product)}
                    className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Modifier"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Voulez-vous vraiment supprimer la fiche de "${product.name}" ?`)) {
                        onDeleteProduct(product.id);
                      }
                    }}
                    className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Formulation Mélange */}
              {(product.blendNote || product.formulaPct1 > 0) && (
                <div className="mb-4 bg-amber-50/50 border border-amber-100 rounded-lg p-2.5 text-xs text-amber-900">
                  <span className="font-semibold block mb-0.5">Formulation standard :</span>
                  {product.formulaPct1 > 0 && (
                    <div className="font-semibold font-mono text-[11px] text-amber-950 mb-1">
                      {[
                        product.formulaIng1 && `${product.formulaIng1} : ${product.formulaPct1}%`,
                        product.formulaIng2 && `${product.formulaIng2} : ${product.formulaPct2}%`,
                        product.formulaIng3 && `${product.formulaIng3} : ${product.formulaPct3}%`,
                        product.formulaIng4 && `${product.formulaIng4} : ${product.formulaPct4}%`
                      ].filter(Boolean).join(" | ")}
                    </div>
                  )}
                  {product.blendNote && <p className="italic text-gray-600">{product.blendNote}</p>}
                </div>
              )}

              {/* Paramètres techniques en résumé */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs border-t border-gray-100 pt-3">
                <div>
                  <span className="text-gray-500 block">Profil Températures :</span>
                  <span className="font-medium text-gray-800">
                    {product.targetTemp1} | {product.targetTemp2} | {product.targetTemp3} | {product.targetTemp4} | <span className="font-semibold text-red-600">{product.targetTempFiliere}</span> <span className="text-gray-400">({product.tempTolerance}°C)</span>
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block">Épaisseur cible :</span>
                  <span className="font-medium text-gray-800">
                    {product.targetThickness} {product.thicknessUnit} <span className="text-gray-400">({product.thicknessMin} - {product.thicknessMax})</span>
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block">Dimension cible :</span>
                  <span className="font-medium text-gray-800">
                    {product.targetDimension} {product.dimensionUnit} <span className="text-gray-400">({product.dimensionMin} - {product.dimensionMax})</span>
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block">Corona :</span>
                  <span className="font-medium text-gray-800">
                    {product.hasCorona ? (
                      <span className="text-sky-600 font-semibold">{product.targetCorona} Dyne <span className="text-gray-400">({product.coronaMin}-{product.coronaMax})</span></span>
                    ) : (
                      <span className="text-gray-400">Non Applicable</span>
                    )}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 border-t border-gray-100 pt-3 text-[11px] text-gray-500">
              <span className="font-semibold text-gray-700">Aspect requis:</span> {product.surfaceConditionTarget}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
