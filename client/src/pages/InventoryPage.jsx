import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { fetchIngredients, fetchRecipes, fetchStockMovements } from '../services/inventoryService';
import {
  Boxes,
  ScrollText,
  History,
  AlertTriangle,
  CheckCircle,
  Search,
  RefreshCw,
  TrendingDown,
  Layers,
  FileSpreadsheet,
} from 'lucide-react';

export default function InventoryPage() {
  const { user } = useAuth();
  const { lang } = useLanguage();

  const [activeTab, setActiveTab] = useState('ingredients'); // 'ingredients' | 'recipes' | 'movements'
  const [ingredients, setIngredients] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [movements, setMovements] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const loadData = async () => {
    setIsLoading(true);
    try {
      if (activeTab === 'ingredients') {
        const res = await fetchIngredients();
        if (res?.success) setIngredients(res.data);
      } else if (activeTab === 'recipes') {
        const res = await fetchRecipes();
        if (res?.success) setRecipes(res.data);
      } else if (activeTab === 'movements') {
        const res = await fetchStockMovements(100);
        if (res?.success) setMovements(res.data);
      }
    } catch (err) {
      console.warn('Failed to fetch inventory data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const lowStockItems = ingredients.filter((i) => i.isLowStock);

  const filteredIngredients = ingredients.filter((i) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const name = lang === 'bn' ? (i.name?.bn || i.name) : (i.name?.en || i.name);
    return name.toLowerCase().includes(q) || (i.code && i.code.toLowerCase().includes(q));
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-card pb-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Boxes className="w-6 h-6 text-brand-primary-400" />
            <span>Inventory & Recipe Management</span>
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Ingredient stock tracking, recipe Bills of Materials (BOM), and FIFO depletion cost ledger.
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={isLoading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-card hover:bg-surface-elevated text-zinc-300 hover:text-white border border-surface-elevated text-xs font-bold transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Low Stock Alert Banner */}
      {lowStockItems.length > 0 && activeTab === 'ingredients' ? (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-start gap-3 text-xs">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-extrabold text-amber-300">
              Low Stock Warning ({lowStockItems.length} items below safety threshold):
            </h4>
            <div className="flex flex-wrap gap-2 pt-1">
              {lowStockItems.map((item) => (
                <span
                  key={item.id}
                  className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-amber-500/40 text-white font-mono text-[11px]"
                >
                  <strong>{lang === 'bn' ? item.name?.bn : item.name?.en}</strong>: {item.currentStock} {item.unit} (Min: {item.minThreshold})
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-surface-card pb-2 overflow-x-auto scrollbar-none">
        {[
          { id: 'ingredients', label: 'Ingredients Stock', icon: Boxes },
          { id: 'recipes', label: 'Recipe BOMs', icon: ScrollText },
          { id: 'movements', label: 'FIFO Depletion Ledger', icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                activeTab === tab.id
                  ? 'bg-brand-primary-500 text-black border-brand-primary-500 shadow-md'
                  : 'bg-surface-card text-zinc-400 border-surface-elevated hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Ingredients Stock */}
      {activeTab === 'ingredients' ? (
        <div className="space-y-4">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ingredient..."
              className="w-full bg-surface-card border border-surface-elevated rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-brand-primary-500"
            />
          </div>

          <div className="bg-surface-card rounded-2xl border border-surface-elevated overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-zinc-300">
                <thead className="bg-surface-elevated text-zinc-400 font-bold uppercase tracking-wider text-[10px] border-b border-surface-elevated">
                  <tr>
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">Ingredient Name</th>
                    <th className="py-3 px-4">Unit</th>
                    <th className="py-3 px-4">Min. Threshold</th>
                    <th className="py-3 px-4">Current Stock</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {filteredIngredients.map((ing) => (
                    <tr key={ing.id} className="hover:bg-surface-elevated/40 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-zinc-400">{ing.code}</td>
                      <td className="py-3 px-4">
                        <span className="font-extrabold text-white block">
                          {lang === 'bn' ? (ing.name?.bn || ing.name) : (ing.name?.en || ing.name)}
                        </span>
                        <span className="text-[10px] text-zinc-500">
                          {lang === 'bn' ? ing.name?.en : ing.name?.bn}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold">{ing.unit}</td>
                      <td className="py-3 px-4 font-mono text-zinc-400">{ing.minThreshold} {ing.unit}</td>
                      <td className="py-3 px-4 font-mono font-black text-base text-white">
                        {ing.currentStock} {ing.unit}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            ing.currentStock <= 0
                              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                              : ing.isLowStock
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30 animate-pulse'
                              : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          }`}
                        >
                          {ing.stockStatus || 'ADEQUATE'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}

      {/* Tab 2: Recipe BOMs */}
      {activeTab === 'recipes' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recipes.map((rec) => (
            <div
              key={rec.itemId}
              className="bg-surface-card rounded-2xl p-5 border border-surface-elevated space-y-3 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <h3 className="font-extrabold text-base text-white">{rec.itemName}</h3>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-zinc-800 rounded text-brand-primary-400">
                    {rec.itemId}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-1">Bill of Materials (BOM per single serving):</p>
              </div>

              <div className="bg-surface-elevated rounded-xl p-3 border border-zinc-800 space-y-1.5 text-xs">
                {rec.ingredients?.map((reqIng, idx) => (
                  <div key={idx} className="flex justify-between items-center text-zinc-300">
                    <span className="font-mono text-zinc-400">{reqIng.ingredientId}:</span>
                    <strong className="text-white font-mono">{reqIng.qtyRequired} unit</strong>
                  </div>
                ))}
              </div>

              <div className="text-[10px] text-zinc-500 flex items-center gap-1">
                <CheckCircle className="w-3 h-3 text-emerald-400" />
                <span>Auto-depleted via FIFO purchase batches</span>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {/* Tab 3: FIFO Depletion Ledger */}
      {activeTab === 'movements' ? (
        <div className="bg-surface-card rounded-2xl border border-surface-elevated overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-300">
              <thead className="bg-surface-elevated text-zinc-400 font-bold uppercase tracking-wider text-[10px] border-b border-surface-elevated">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Order Ref</th>
                  <th className="py-3 px-4">Ingredient</th>
                  <th className="py-3 px-4">Batch Number</th>
                  <th className="py-3 px-4">Depleted Qty</th>
                  <th className="py-3 px-4">Unit Cost</th>
                  <th className="py-3 px-4 font-mono text-right">COGS Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {movements.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-zinc-500">
                      No stock deductions recorded yet. Order confirmations trigger FIFO slices here.
                    </td>
                  </tr>
                ) : (
                  movements.map((m, idx) => (
                    <tr key={idx} className="hover:bg-surface-elevated/40 transition-colors font-mono">
                      <td className="py-3 px-4 text-zinc-500 text-[11px]">
                        {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-3 px-4 font-bold text-white">{m.orderRef}</td>
                      <td className="py-3 px-4 font-sans font-semibold text-brand-primary-400">{m.ingredientId}</td>
                      <td className="py-3 px-4 text-zinc-400">{m.batchNumber}</td>
                      <td className="py-3 px-4 font-bold text-white">{m.depletedQty}</td>
                      <td className="py-3 px-4 text-zinc-400">৳ {m.unitCost}</td>
                      <td className="py-3 px-4 font-black text-emerald-400 text-right">৳ {m.totalCost}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
