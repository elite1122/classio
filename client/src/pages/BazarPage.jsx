import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { bazarService } from '../services/bazarService';
import { supplierService } from '../services/supplierService';
import { fetchIngredients } from '../services/inventoryService';
import {
  ShoppingBag,
  Plus,
  Trash2,
  Calendar,
  Layers,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  FileText,
  DollarSign,
  TrendingDown,
  Building,
  RefreshCw,
  Loader2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export default function BazarPage() {
  const { lang } = useLanguage();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('entry'); // 'entry' | 'history'
  const [bills, setBills] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState(null);
  const [expandedBillRef, setExpandedBillRef] = useState(null);

  // Form State
  const [supplierId, setSupplierId] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().slice(0, 10));
  const [category, setCategory] = useState('General');
  const [paidAmount, setPaidAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([
    { ingredientId: '', name: '', quantity: 1, unit: 'kg', rate: 0, amount: 0 }
  ]);

  const loadInitialData = async () => {
    setIsLoading(true);
    try {
      const [billsRes, supRes, ingRes] = await Promise.all([
        bazarService.getBazarBills(),
        supplierService.getSuppliers(),
        fetchIngredients()
      ]);
      if (billsRes?.success) setBills(billsRes.data || []);
      if (supRes?.success) setSuppliers(supRes.data || []);
      if (ingRes?.success) setIngredients(ingRes.data || []);
    } catch (err) {
      console.error('Failed to load bazar data', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      { ingredientId: '', name: '', quantity: 1, unit: 'kg', rate: 0, amount: 0 }
    ]);
  };

  const handleRemoveItem = (index) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (index, field, value) => {
    setItems((prev) => {
      const updated = [...prev];
      const row = { ...updated[index], [field]: value };

      if (field === 'ingredientId') {
        const found = ingredients.find((i) => i.id === value);
        if (found) {
          row.name = found.name;
          row.unit = found.unit;
        }
      }

      if (field === 'quantity' || field === 'rate') {
        const qty = parseFloat(field === 'quantity' ? value : row.quantity) || 0;
        const rate = parseFloat(field === 'rate' ? value : row.rate) || 0;
        row.amount = Number((qty * rate).toFixed(2));
      }

      updated[index] = row;
      return updated;
    });
  };

  const totalBillAmount = items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const numPaid = parseFloat(paidAmount) || 0;
  const balanceDue = Math.max(0, totalBillAmount - numPaid);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.some((i) => !i.name || Number(i.quantity) <= 0 || Number(i.rate) <= 0)) {
      setNotification({
        type: 'error',
        message: lang === 'bn' ? 'সব আইটেমের নাম, পরিমাণ এবং দর সঠিকভাবে দিন।' : 'Please specify valid item name, quantity, and rate for all lines.'
      });
      return;
    }

    setIsSubmitting(true);
    setNotification(null);

    try {
      const payload = {
        supplierId: supplierId || null,
        purchaseDate,
        category,
        items,
        paidAmount: numPaid,
        paymentMethod,
        notes
      };

      const res = await bazarService.createBazarBill(payload);
      if (res?.success) {
        setNotification({
          type: 'success',
          message: lang === 'bn' 
            ? `বাজার বিল ${res.data.billRef} সফলভাবে সেভ ও FIFO ব্যাচ তৈরি হয়েছে!` 
            : `Bazar bill ${res.data.billRef} created and FIFO stock batches inwarded!`
        });
        // Reset form
        setItems([{ ingredientId: '', name: '', quantity: 1, unit: 'kg', rate: 0, amount: 0 }]);
        setPaidAmount('');
        setNotes('');
        setSupplierId('');
        loadInitialData();
      }
    } catch (err) {
      setNotification({
        type: 'error',
        message: err.message || 'Failed to record bazar bill.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // KPI calculations
  const totalSpend = bills.reduce((sum, b) => sum + (b.totalBill || 0), 0);
  const totalCashPaid = bills.reduce((sum, b) => sum + (b.paidAmount || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-card pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-primary-500/10 text-brand-primary-400 text-xs font-bold border border-brand-primary-500/20 mb-2">
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'কাঁচামাল ক্রয় ও বাজার রেজিস্টার' : 'Purchasing & Stock Inward'}</span>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            {lang === 'bn' ? 'বাজার ও ইনভেন্টরি পারচেজ' : 'Bazar & Procurement Register'}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {lang === 'bn'
              ? 'দৈনিক কাঁচামাল ক্রয়, সরবরাহকারী লেজার এবং সরাসরি FIFO পারচেজ ব্যাচ অটোমেশন।'
              : 'Daily raw market procurement, supplier credit tracking, and FIFO batch inventory inwards.'}
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-2 bg-surface-card p-1.5 rounded-2xl border border-surface-elevated">
          <button
            onClick={() => setActiveTab('entry')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'entry'
                ? 'bg-brand-primary-500 text-black shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            {lang === 'bn' ? '+ নতুন বাজার এন্ট্রি' : '+ New Purchase Bill'}
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'history'
                ? 'bg-brand-primary-500 text-black shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            {lang === 'bn' ? 'বিল হিস্ট্রি' : 'Bills History'} ({bills.length})
          </button>
          <button
            onClick={loadInitialData}
            disabled={isLoading}
            className="p-2 text-zinc-400 hover:text-white transition-colors"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated">
          <span className="text-xs text-zinc-400 font-bold block">{lang === 'bn' ? 'মোট ভাউচার' : 'Total Bills'}</span>
          <span className="text-2xl font-black text-white mt-1 block">{bills.length}</span>
        </div>
        <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated">
          <span className="text-xs text-zinc-400 font-bold block">{lang === 'bn' ? 'সর্বমোট ক্রয়' : 'Total Inward'}</span>
          <span className="text-2xl font-black text-white mt-1 block">৳ {totalSpend.toLocaleString()}</span>
        </div>
        <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated">
          <span className="text-xs text-zinc-400 font-bold block">{lang === 'bn' ? 'নগদ পরিশোধ' : 'Cash Paid'}</span>
          <span className="text-2xl font-black text-emerald-400 mt-1 block">৳ {totalCashPaid.toLocaleString()}</span>
        </div>
        <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated">
          <span className="text-xs text-zinc-400 font-bold block">{lang === 'bn' ? 'বকেয়া দায়' : 'Outstanding Credit'}</span>
          <span className="text-2xl font-black text-amber-400 mt-1 block">৳ {Math.max(0, totalSpend - totalCashPaid).toLocaleString()}</span>
        </div>
      </div>

      {/* Notification Banner */}
      {notification && (
        <div
          className={`p-4 rounded-2xl flex items-center gap-3 text-sm font-semibold border ${
            notification.type === 'success'
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
          }`}
        >
          {notification.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Tab 1: New Bazar Entry */}
      {activeTab === 'entry' && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-surface-card rounded-3xl p-6 border border-surface-elevated space-y-6">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-brand-primary-400" />
              <span>{lang === 'bn' ? 'ভাউচার তথ্য' : 'Bill Header & Supplier'}</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-zinc-400 block mb-1">
                  {lang === 'bn' ? 'সরবরাহকারী (Supplier)' : 'Supplier / Vendor'}
                </label>
                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="w-full bg-surface-elevated border border-surface-elevated rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-primary-500"
                >
                  <option value="">{lang === 'bn' ? '— সরাসরি খোলা বাজার (Direct Market) —' : '— Direct Bazar / Cash Vendor —'}</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.category}) {s.currentDue > 0 ? `— বকেয়া ৳${s.currentDue}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-400 block mb-1">
                  {lang === 'bn' ? 'ক্রয় তারিখ' : 'Purchase Date'}
                </label>
                <input
                  type="date"
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                  className="w-full bg-surface-elevated border border-surface-elevated rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-primary-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-400 block mb-1">
                  {lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-surface-elevated border border-surface-elevated rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-primary-500"
                >
                  <option value="General">General / বিবিধ</option>
                  <option value="Chicken & Meat">Meat & Poultry (মুরগি ও মাংস)</option>
                  <option value="Dairy & Bakery">Dairy & Bakery (দুধ, চিজ ও রুটি)</option>
                  <option value="Vegetables & Grocery">Vegetables & Fresh Groceries</option>
                  <option value="Spices & Oil">Spices & Cooking Oil</option>
                  <option value="Packaging">Packaging Boxes & Disposables</option>
                </select>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="space-y-3 pt-4 border-t border-surface-elevated">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-brand-primary-400" />
                  <span>{lang === 'bn' ? 'ক্রয়কৃত আইটেম তালিকা' : 'Purchased Line Items'}</span>
                </span>
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-elevated hover:bg-brand-primary-500 hover:text-black text-xs font-bold text-zinc-300 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{lang === 'bn' ? '+ লাইন যোগ করুন' : '+ Add Line'}</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface-elevated/50 text-zinc-400 font-bold">
                    <tr>
                      <th className="p-3 rounded-l-xl">{lang === 'bn' ? 'ইনভেন্টরি উপাদান (ঐচ্ছিক)' : 'Linked Ingredient'}</th>
                      <th className="p-3">{lang === 'bn' ? 'আইটেম নাম' : 'Item Description'}</th>
                      <th className="p-3 w-24">{lang === 'bn' ? 'পরিমাণ' : 'Qty'}</th>
                      <th className="p-3 w-20">{lang === 'bn' ? 'একক' : 'Unit'}</th>
                      <th className="p-3 w-28">{lang === 'bn' ? 'দর (৳)' : 'Rate (৳)'}</th>
                      <th className="p-3 w-32">{lang === 'bn' ? 'মোট (৳)' : 'Line Total'}</th>
                      <th className="p-3 w-12 rounded-r-xl"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-elevated/40">
                    {items.map((item, idx) => (
                      <tr key={idx} className="hover:bg-surface-elevated/20 transition-colors">
                        <td className="p-2">
                          <select
                            value={item.ingredientId}
                            onChange={(e) => handleItemChange(idx, 'ingredientId', e.target.value)}
                            className="w-full bg-surface-elevated border border-surface-elevated rounded-lg px-2.5 py-1.5 text-xs text-white"
                          >
                            <option value="">— Unlinked / Custom —</option>
                            {ingredients.map((ing) => (
                              <option key={ing.id} value={ing.id}>
                                {ing.name} ({ing.unit})
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            placeholder="Item name"
                            value={item.name}
                            onChange={(e) => handleItemChange(idx, 'name', e.target.value)}
                            className="w-full bg-surface-elevated border border-surface-elevated rounded-lg px-2.5 py-1.5 text-xs text-white"
                            required
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            value={item.quantity}
                            onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                            className="w-full bg-surface-elevated border border-surface-elevated rounded-lg px-2 py-1.5 text-xs text-white text-right"
                            required
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={item.unit}
                            onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                            className="w-full bg-surface-elevated border border-surface-elevated rounded-lg px-2 py-1.5 text-xs text-white text-center"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            value={item.rate}
                            onChange={(e) => handleItemChange(idx, 'rate', e.target.value)}
                            className="w-full bg-surface-elevated border border-surface-elevated rounded-lg px-2 py-1.5 text-xs text-white text-right"
                            required
                          />
                        </td>
                        <td className="p-2 font-bold text-white text-right pr-4">
                          ৳ {item.amount.toLocaleString()}
                        </td>
                        <td className="p-2 text-center">
                          {items.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(idx)}
                              className="text-zinc-500 hover:text-rose-400 transition-colors p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Payment & Settlement Card */}
            <div className="bg-surface-elevated/40 rounded-2xl p-5 border border-surface-elevated space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-zinc-400 font-bold block">{lang === 'bn' ? 'মোট বাজার ভাউচার' : 'Total Bill Amount'}</span>
                  <span className="text-3xl font-black text-white">৳ {totalBillAmount.toLocaleString()}</span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div>
                    <label className="text-xs font-bold text-zinc-400 block mb-1">
                      {lang === 'bn' ? 'তাৎক্ষণিক পরিশোধ (Paid)' : 'Paid Amount (৳)'}
                    </label>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      max={totalBillAmount}
                      placeholder="0"
                      value={paidAmount}
                      onChange={(e) => setPaidAmount(e.target.value)}
                      className="w-36 bg-surface-pitch border border-surface-elevated rounded-xl px-3 py-2 text-sm text-emerald-400 font-bold text-right focus:outline-none focus:border-brand-primary-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-400 block mb-1">
                      {lang === 'bn' ? 'পেমেন্ট মাধ্যম' : 'Method'}
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      disabled={!numPaid}
                      className="bg-surface-pitch border border-surface-elevated rounded-xl px-3 py-2 text-sm text-white focus:outline-none"
                    >
                      <option value="Cash">Cash (ড্রয়ার ক্যাশ)</option>
                      <option value="bKash">bKash</option>
                      <option value="Nagad">Nagad</option>
                      <option value="Bank">Bank Transfer</option>
                    </select>
                  </div>

                  <div>
                    <span className="text-xs text-zinc-400 font-bold block mb-1">{lang === 'bn' ? 'বকেয়া দায়' : 'Remaining Due'}</span>
                    <span className={`text-base font-black px-3 py-2 rounded-xl block ${balanceDue > 0 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400'}`}>
                      ৳ {balanceDue.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Two-Event Principle Explanation */}
              <div className="p-3 bg-brand-primary-500/5 rounded-xl border border-brand-primary-500/10 text-[11px] text-zinc-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-brand-primary-400 shrink-0 mt-0.5" />
                <span>
                  <strong>{lang === 'bn' ? 'আর্থিক সততা নীতি:' : 'Financial Principle:'}</strong>{' '}
                  {paymentMethod === 'Cash' && numPaid > 0 ? (
                    <span className="text-emerald-300">
                      নগদ পরিশোধকৃত ৳{numPaid} আজকের ক্যাশ ড্রয়ার দৈনিক সমাপনী (Closing) থেকে বিয়োগ হবে।
                    </span>
                  ) : (
                    <span>ভাউচার সেভ করলে স্টক বৃদ্ধি পাবে এবং বকেয়া টাকা সাপ্লায়ার লেজারে সংরক্ষিত থাকবে।</span>
                  )}
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-400 block mb-1">{lang === 'bn' ? 'মন্তব্য / রসিদ নং' : 'Notes / Cash Memo #'}</label>
                <input
                  type="text"
                  placeholder="e.g. Memo # 4829 from Karwan Bazar"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-surface-pitch border border-surface-elevated rounded-xl px-3.5 py-2 text-xs text-white"
                />
              </div>
            </div>

            {/* Action Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting || totalBillAmount <= 0}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black font-extrabold text-sm transition-all disabled:opacity-50 shadow-lg shadow-brand-primary-500/20"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{lang === 'bn' ? 'সংরক্ষণ হচ্ছে...' : 'Saving Bill & Inwarding FIFO Batches...'}</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{lang === 'bn' ? 'ভাউচার সেভ ও ইনভেন্টরি ইনওয়ার্ড করুন' : 'Confirm Bazar Bill & Inward Stock'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Tab 2: Bazar Purchase History */}
      {activeTab === 'history' && (
        <div className="bg-surface-card rounded-3xl border border-surface-elevated overflow-hidden">
          <div className="p-4 border-b border-surface-elevated flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-primary-400" />
              <span>{lang === 'bn' ? 'বাজার ক্রয় ভাউচার ইতিহাস' : 'Recent Bazar Procurement Bills'}</span>
            </h3>
            <span className="text-xs text-zinc-400">{bills.length} bills recorded</span>
          </div>

          <div className="divide-y divide-surface-elevated">
            {bills.length === 0 ? (
              <div className="p-8 text-center text-zinc-400 text-sm">
                No bazar bills recorded yet. Click '+ New Purchase Bill' to create one.
              </div>
            ) : (
              bills.map((bill) => {
                const isExpanded = expandedBillRef === bill.billRef;
                return (
                  <div key={bill.billRef} className="p-4 hover:bg-surface-elevated/20 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-brand-primary-400 text-xs">
                            {bill.billRef}
                          </span>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-surface-elevated text-zinc-300">
                            {bill.category}
                          </span>
                        </div>
                        <div className="text-xs text-zinc-300 mt-1 flex items-center gap-3">
                          <span className="font-bold text-white flex items-center gap-1">
                            <Building className="w-3.5 h-3.5 text-zinc-400" />
                            {bill.supplierName}
                          </span>
                          <span>•</span>
                          <span className="text-zinc-400">
                            {new Date(bill.purchaseDate || bill.createdAt).toLocaleDateString()}
                          </span>
                          <span>•</span>
                          <span className="text-zinc-400">By {bill.recordedBy}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="text-sm font-black text-white block">৳ {bill.totalBill}</span>
                          <span className="text-[11px] text-emerald-400 font-semibold block">
                            Paid: ৳{bill.paidAmount} {bill.paymentMethod ? `(${bill.paymentMethod})` : ''}
                          </span>
                        </div>

                        <button
                          onClick={() => setExpandedBillRef(isExpanded ? null : bill.billRef)}
                          className="p-2 rounded-xl bg-surface-elevated hover:bg-surface-card text-zinc-300 hover:text-white transition-colors"
                        >
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Expandable Line Items & FIFO Batches */}
                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-surface-elevated space-y-2">
                        <span className="text-xs font-bold text-zinc-400 block">
                          {lang === 'bn' ? 'ক্রয়কৃত উপাদানসমূহ (FIFO ব্যাচ সংযুক্ত)' : 'Line Items (FIFO batches generated):'}
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                          {bill.items?.map((item, idx) => (
                            <div key={idx} className="bg-surface-elevated/40 p-2.5 rounded-xl border border-surface-elevated flex items-center justify-between text-xs">
                              <div>
                                <span className="font-bold text-white block">{item.name}</span>
                                <span className="text-[11px] text-zinc-400">
                                  {item.quantity} {item.unit} @ ৳{item.rate}
                                </span>
                              </div>
                              <span className="font-bold text-brand-primary-400">
                                ৳ {item.amount}
                              </span>
                            </div>
                          ))}
                        </div>
                        {bill.notes && (
                          <p className="text-xs text-zinc-400 italic pt-1">Notes: {bill.notes}</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
