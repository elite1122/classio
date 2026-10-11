import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { accountingService } from '../services/accountingService';
import {
  Coins,
  ShieldCheck,
  Plus,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Lock,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Receipt,
  FileText,
  Clock,
  Loader2,
  Calendar,
  DollarSign
} from 'lucide-react';

export default function DailyClosingPage() {
  const { lang } = useLanguage();
  const { user } = useAuth();

  const [shiftSummary, setShiftSummary] = useState(null);
  const [closings, setClosings] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  // Expense Quick Add State
  const [expenseCategory, setExpenseCategory] = useState('Operational Supplies');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDesc, setExpenseDesc] = useState('');
  const [isAddingExpense, setIsAddingExpense] = useState(false);

  // Closing Finalization State
  const [openingCashInput, setOpeningCashInput] = useState('');
  const [countedCashInput, setCountedCashInput] = useState('');
  const [closingNotes, setClosingNotes] = useState('');
  const [isFinalizing, setIsFinalizing] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [sumRes, expRes, clsRes] = await Promise.all([
        accountingService.getShiftSummary(),
        accountingService.getExpenses(),
        accountingService.getDailyClosings()
      ]);

      if (sumRes?.success) {
        setShiftSummary(sumRes.data);
        if (openingCashInput === '') {
          setOpeningCashInput(sumRes.data.openingCash?.toString() || '2000');
        }
      }
      if (expRes?.success) setExpenses(expRes.data || []);
      if (clsRes?.success) setClosings(clsRes.data || []);
    } catch (err) {
      console.error('Failed to load accounting data', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddExpense = async (e) => {
    e.preventDefault();
    const amount = parseFloat(expenseAmount);
    if (!amount || amount <= 0) return;

    setIsAddingExpense(true);
    try {
      const res = await accountingService.recordExpense({
        category: expenseCategory,
        amount,
        description: expenseDesc.trim(),
        isCash: true
      });

      if (res?.success) {
        setNotification({
          type: 'success',
          message: lang === 'bn' ? `খরচের ভাউচার ${res.data.voucherNo} তৈরি হয়েছে!` : `Expense voucher ${res.data.voucherNo} recorded!`
        });
        setExpenseAmount('');
        setExpenseDesc('');
        loadData();
      }
    } catch (err) {
      setNotification({
        type: 'error',
        message: err.message || 'Failed to record expense.'
      });
    } finally {
      setIsAddingExpense(false);
    }
  };

  const handleFinalizeClosing = async (e) => {
    e.preventDefault();
    if (countedCashInput === '' || isNaN(parseFloat(countedCashInput))) {
      setNotification({
        type: 'error',
        message: lang === 'bn' ? 'ড্রয়ারের ফিজিক্যাল ক্যাশ গুনে লিখুন।' : 'Please enter actual physically counted cash.'
      });
      return;
    }

    if (!window.confirm(
      lang === 'bn'
        ? 'সতর্কতা: সমাপনী চূড়ান্ত করার পর এটি অপরিবর্তনীয় (Immutable) হবে। আপনি কি নিশ্চিত?'
        : 'Warning: Finalized daily closing is strictly immutable and cannot be edited. Proceed?'
    )) {
      return;
    }

    setIsFinalizing(true);
    try {
      const res = await accountingService.finalizeDailyClosing({
        openingCash: parseFloat(openingCashInput) || 2000,
        countedCash: parseFloat(countedCashInput),
        closingNotes: closingNotes.trim()
      });

      if (res?.success) {
        setNotification({
          type: 'success',
          message: lang === 'bn'
            ? `শিফট ক্লোজিং সফলভাবে সম্পন্ন ও লক করা হয়েছে! (Ref: ${res.data.closingRef})`
            : `Daily shift locked and sealed! Reference: ${res.data.closingRef}`
        });
        setCountedCashInput('');
        setClosingNotes('');
        loadData();
      }
    } catch (err) {
      setNotification({
        type: 'error',
        message: err.message || 'Closing finalization failed.'
      });
    } finally {
      setIsFinalizing(false);
    }
  };

  // Calculations
  const opening = parseFloat(openingCashInput) || (shiftSummary?.openingCash || 2000);
  const sales = shiftSummary?.cashSales || 0;
  const exp = shiftSummary?.cashExpenses || 0;
  const supPaid = shiftSummary?.supplierCashPaid || 0;
  const refunds = shiftSummary?.refundsPaid || 0;
  const expectedCash = Number((opening + sales - exp - supPaid - refunds).toFixed(2));

  const counted = parseFloat(countedCashInput);
  const variance = !isNaN(counted) ? Number((counted - expectedCash).toFixed(2)) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-card pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20 mb-2">
            <Coins className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'দৈনিক হিসাব ও ক্যাশ ড্রয়ার ক্লোজিং' : 'Cash Drawer Shift Closing'}</span>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            {lang === 'bn' ? 'ক্যাশিয়ার শিফট সমাপনী ও খরচ খাতা' : 'Daily Cashbook & Drawer Closing'}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {lang === 'bn'
              ? 'বাস্তব কাগজের নোট/কয়েন মিলকরণ এবং অপরিবর্তনীয় (Immutable) আর্থিক সমাপনী।'
              : 'Physical cash reconciliation, petty cash operational vouchers, and immutable shift records.'}
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={isLoading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-card border border-surface-elevated text-zinc-300 hover:text-white text-xs font-bold transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>{lang === 'bn' ? 'রিফ্রেশ হিসাব' : 'Recalculate Summary'}</span>
        </button>
      </div>

      {/* Notification */}
      {notification && (
        <div
          className={`p-4 rounded-2xl flex items-center gap-3 text-sm font-semibold border ${
            notification.type === 'success'
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
          }`}
        >
          {notification.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Main Grid: Shift Formula & Reconciliation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Real-time Cash Formula Card */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-surface-card rounded-3xl p-6 border border-surface-elevated space-y-6">
            <div className="flex items-center justify-between border-b border-surface-elevated pb-4">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Coins className="w-5 h-5 text-brand-primary-400" />
                  <span>{lang === 'bn' ? 'আজকের ক্যাশ প্রবাহ হিসাব' : 'Shift Physical Cash Breakdown'}</span>
                </h2>
                <span className="text-xs text-zinc-400">
                  Date: {shiftSummary?.shiftDate || new Date().toISOString().slice(0, 10)} • Mirpur Branch
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs text-zinc-400 font-bold block">{lang === 'bn' ? 'ড্রয়ারে প্রত্যাশিত ক্যাশ' : 'Expected In Drawer'}</span>
                <span className="text-2xl font-black text-brand-primary-400">৳ {expectedCash.toLocaleString()}</span>
              </div>
            </div>

            {/* Formula Step-by-Step Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 bg-surface-elevated/40 rounded-2xl border border-surface-elevated flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-zinc-400 block">{lang === 'bn' ? 'প্রারম্ভিক ক্যাশ (Float)' : 'Opening Cash Float'}</span>
                  <span className="text-lg font-black text-white">৳ {opening.toLocaleString()}</span>
                </div>
                <span className="text-xs font-bold px-2 py-1 rounded bg-zinc-800 text-zinc-400">Start</span>
              </div>

              <div className="p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/20 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-emerald-400 block">{lang === 'bn' ? '(+) নগদ বিক্রয়' : '(+) Cash Sales Receipts'}</span>
                  <span className="text-lg font-black text-emerald-400">+ ৳ {sales.toLocaleString()}</span>
                </div>
                <TrendingUp className="w-5 h-5 text-emerald-400" />
              </div>

              <div className="p-4 bg-rose-500/5 rounded-2xl border border-rose-500/20 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-rose-400 block">{lang === 'bn' ? '(-) দোকান খরচ (Petty Cash)' : '(-) Petty Cash Expenses'}</span>
                  <span className="text-lg font-black text-rose-400">- ৳ {exp.toLocaleString()}</span>
                </div>
                <TrendingDown className="w-5 h-5 text-rose-400" />
              </div>

              <div className="p-4 bg-amber-500/5 rounded-2xl border border-amber-500/20 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-amber-400 block">{lang === 'bn' ? '(-) মহাজন নগদ পরিশোধ' : '(-) Supplier Cash Payouts'}</span>
                  <span className="text-lg font-black text-amber-400">- ৳ {supPaid.toLocaleString()}</span>
                </div>
                <Receipt className="w-5 h-5 text-amber-400" />
              </div>
            </div>

            {/* Separate Digital Sales Card (Non-drawer) */}
            <div className="p-4 bg-surface-elevated/20 rounded-2xl border border-surface-elevated">
              <span className="text-xs font-bold text-zinc-400 block mb-2">
                {lang === 'bn' ? 'ডিজিটাল পেমেন্ট (ব্যাংক/ওয়ালেট — ড্রয়ার বহির্ভূত)' : 'Digital Sales (Isolated from Cash Drawer):'}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="bg-surface-elevated p-2 rounded-xl text-center">
                  <span className="text-zinc-400 block">bKash</span>
                  <span className="font-bold text-pink-400">৳ {shiftSummary?.digitalSales?.bKash || 0}</span>
                </div>
                <div className="bg-surface-elevated p-2 rounded-xl text-center">
                  <span className="text-zinc-400 block">Nagad</span>
                  <span className="font-bold text-orange-400">৳ {shiftSummary?.digitalSales?.Nagad || 0}</span>
                </div>
                <div className="bg-surface-elevated p-2 rounded-xl text-center">
                  <span className="text-zinc-400 block">Card</span>
                  <span className="font-bold text-blue-400">৳ {shiftSummary?.digitalSales?.Card || 0}</span>
                </div>
                <div className="bg-surface-elevated p-2 rounded-xl text-center">
                  <span className="text-zinc-400 block">Bank</span>
                  <span className="font-bold text-indigo-400">৳ {shiftSummary?.digitalSales?.Bank || 0}</span>
                </div>
              </div>
            </div>

            {/* Quick Add Expense Voucher */}
            <div className="pt-4 border-t border-surface-elevated space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-brand-primary-400" />
                <span>{lang === 'bn' ? 'দোকানের তাৎক্ষণিক খরচ এন্ট্রি (Petty Cash)' : 'Record Operational Expense Voucher'}</span>
              </h3>

              <form onSubmit={handleAddExpense} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <select
                    value={expenseCategory}
                    onChange={(e) => setExpenseCategory(e.target.value)}
                    className="w-full bg-surface-elevated border border-surface-elevated rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="Operational Supplies">Operational Supplies (টিস্যু, সাবান)</option>
                    <option value="LP Gas Cylinder">LP Gas Refill (সিলিন্ডার গ্যাস)</option>
                    <option value="Staff Refreshment">Staff Food & Tea (নাস্তা/চা)</option>
                    <option value="Minor Repair">Minor Repair / মেরামত</option>
                    <option value="Delivery Fuel">Delivery Fuel / জ্বালানি</option>
                  </select>
                </div>
                <div>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    required
                    placeholder="Amount (৳)"
                    value={expenseAmount}
                    onChange={(e) => setExpenseAmount(e.target.value)}
                    className="w-full bg-surface-elevated border border-surface-elevated rounded-xl px-3 py-2 text-xs text-rose-400 font-bold focus:outline-none"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Description / Reason"
                    value={expenseDesc}
                    onChange={(e) => setExpenseDesc(e.target.value)}
                    className="w-full bg-surface-elevated border border-surface-elevated rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    disabled={isAddingExpense}
                    className="w-full px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white font-bold text-xs border border-rose-500/30 transition-all disabled:opacity-50"
                  >
                    {isAddingExpense ? 'Saving...' : '+ Add Expense'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Finalize Shift Closing Terminal */}
        <div className="space-y-6">
          <form
            onSubmit={handleFinalizeClosing}
            className="bg-surface-card rounded-3xl p-6 border border-surface-elevated space-y-5"
          >
            <div className="flex items-center justify-between border-b border-surface-elevated pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-brand-primary-400" />
                <span>{lang === 'bn' ? 'শিফট সমাপনী সিল' : 'Shift Lock Terminal'}</span>
              </h3>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-brand-primary-500/10 text-brand-primary-400 border border-brand-primary-500/20">
                Immutable
              </span>
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-400 block mb-1">
                {lang === 'bn' ? 'প্রারম্ভিক ক্যাশ ফ্লোট (৳)' : 'Opening Cash Float (৳)'}
              </label>
              <input
                type="number"
                step="1"
                value={openingCashInput}
                onChange={(e) => setOpeningCashInput(e.target.value)}
                className="w-full bg-surface-elevated border border-surface-elevated rounded-xl px-3.5 py-2 text-sm text-white font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-400 block mb-1">
                {lang === 'bn' ? 'ফিজিক্যাল গোনা ক্যাশ (Counted Cash ৳) *' : 'Physically Counted Cash in Drawer (৳) *'}
              </label>
              <input
                type="number"
                step="0.5"
                required
                placeholder="Count notes & coins..."
                value={countedCashInput}
                onChange={(e) => setCountedCashInput(e.target.value)}
                className="w-full bg-surface-pitch border-2 border-brand-primary-500 rounded-xl px-4 py-3 text-lg text-white font-black text-right focus:outline-none"
              />
            </div>

            {/* Variance Badge */}
            {countedCashInput !== '' && !isNaN(counted) && (
              <div
                className={`p-4 rounded-2xl border text-xs space-y-1 ${
                  variance === 0
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    : variance > 0
                    ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                    : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span>{lang === 'bn' ? 'পার্থক্য (Variance):' : 'Closing Variance:'}</span>
                  <span className="text-base font-black">
                    {variance === 0 ? '৳ 0 (Balanced)' : variance > 0 ? `+ ৳${variance} (Surplus)` : `- ৳${Math.abs(variance)} (Shortage)`}
                  </span>
                </div>
                <p className="text-[11px] opacity-80">
                  {variance === 0
                    ? 'Drawer physically matches the system expected cash perfectly.'
                    : variance > 0
                    ? 'Surplus: More cash physically found than calculated.'
                    : 'Shortage: Physical cash is less than calculated amount.'}
                </p>
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-zinc-400 block mb-1">
                {lang === 'bn' ? 'সমাপনী কারণ ও মন্তব্য' : 'Closing Notes / Variance Reason'}
              </label>
              <textarea
                rows="2"
                placeholder="e.g. End of dinner shift, 20 Tk shortage due to small coin roundings"
                value={closingNotes}
                onChange={(e) => setClosingNotes(e.target.value)}
                className="w-full bg-surface-elevated border border-surface-elevated rounded-xl p-3 text-xs text-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isFinalizing || countedCashInput === ''}
              className="w-full py-3.5 rounded-2xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black font-black text-sm transition-all disabled:opacity-50 shadow-lg shadow-brand-primary-500/20 flex items-center justify-center gap-2"
            >
              {isFinalizing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Locking Shift...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>{lang === 'bn' ? 'শিফট চূড়ান্ত ও সিল করুন' : 'Finalize & Lock Daily Closing'}</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-zinc-500 text-center italic">
              Once closed, this snapshot cannot be modified. Adjustments must be new entries.
            </p>
          </form>
        </div>
      </div>

      {/* Historical Daily Closings Table */}
      <div className="bg-surface-card rounded-3xl border border-surface-elevated overflow-hidden">
        <div className="p-4 border-b border-surface-elevated flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-brand-primary-400" />
            <span>{lang === 'bn' ? 'অতীত শিফট সমাপনী আর্কাইভ' : 'Finalized Shift Closings Archive'}</span>
          </h3>
          <span className="text-xs text-zinc-400">{closings.length} immutable records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-elevated/50 text-zinc-400 font-bold">
              <tr>
                <th className="p-3.5">{lang === 'bn' ? 'রেফারেন্স' : 'Reference'}</th>
                <th className="p-3.5">{lang === 'bn' ? 'তারিখ' : 'Date'}</th>
                <th className="p-3.5">{lang === 'bn' ? 'ক্যাশিয়ার' : 'Cashier'}</th>
                <th className="p-3.5 text-right">{lang === 'bn' ? 'প্রত্যাশিত (৳)' : 'Expected (৳)'}</th>
                <th className="p-3.5 text-right">{lang === 'bn' ? 'গোনা ক্যাশ (৳)' : 'Counted (৳)'}</th>
                <th className="p-3.5 text-right">{lang === 'bn' ? 'পার্থক্য' : 'Variance'}</th>
                <th className="p-3.5 text-center">{lang === 'bn' ? 'স্ট্যাটাস' : 'Status'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-elevated/40">
              {closings.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-6 text-center text-zinc-500">
                    No finalized daily closings yet. Complete today's shift above.
                  </td>
                </tr>
              ) : (
                closings.map((c) => (
                  <tr key={c.closingRef} className="hover:bg-surface-elevated/20 transition-colors">
                    <td className="p-3.5 font-mono text-brand-primary-400 font-bold">{c.closingRef}</td>
                    <td className="p-3.5 text-white font-medium">{c.closingDate}</td>
                    <td className="p-3.5 text-zinc-300">{c.cashier?.name || c.cashier?.username || 'Cashier'}</td>
                    <td className="p-3.5 text-right text-zinc-300 font-semibold">৳ {c.expectedClosingCash?.toLocaleString()}</td>
                    <td className="p-3.5 text-right text-white font-black">৳ {c.countedCash?.toLocaleString()}</td>
                    <td
                      className={`p-3.5 text-right font-black ${
                        c.variance === 0 ? 'text-emerald-400' : c.variance > 0 ? 'text-blue-400' : 'text-rose-400'
                      }`}
                    >
                      {c.variance > 0 ? `+৳${c.variance}` : `৳${c.variance}`}
                    </td>
                    <td className="p-3.5 text-center">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <Lock className="w-2.5 h-2.5" />
                        <span>SEALED</span>
                      </span>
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
}
