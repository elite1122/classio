import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { supplierService } from '../services/supplierService';
import {
  Building2,
  Plus,
  Phone,
  FileText,
  DollarSign,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Loader2,
  X,
  CreditCard,
  UserCheck
} from 'lucide-react';

export default function SuppliersPage() {
  const { lang } = useLanguage();
  const { user } = useAuth();

  const [suppliers, setSuppliers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  // Add Supplier Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newCategory, setNewCategory] = useState('Chicken & Meat');
  const [newOpeningBalance, setNewOpeningBalance] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  // Ledger & Payment Modal
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [ledgerEntries, setLedgerEntries] = useState([]);
  const [isLedgerLoading, setIsLedgerLoading] = useState(false);
  const [isPaymentFormOpen, setIsPaymentFormOpen] = useState(false);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('Cash');
  const [payRefNo, setPayRefNo] = useState('');
  const [payNotes, setPayNotes] = useState('');
  const [isPaying, setIsPaying] = useState(false);

  const loadSuppliers = async () => {
    setIsLoading(true);
    try {
      const res = await supplierService.getSuppliers();
      if (res?.success) {
        setSuppliers(res.data || []);
      }
    } catch (err) {
      console.error('Failed to load suppliers', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, []);

  const handleOpenLedger = async (supplier) => {
    setSelectedSupplier(supplier);
    setIsLedgerLoading(true);
    setIsPaymentFormOpen(false);
    try {
      const res = await supplierService.getSupplierLedger(supplier.id);
      if (res?.success) {
        setSelectedSupplier(res.data.supplier);
        setLedgerEntries(res.data.ledger || []);
      }
    } catch (err) {
      console.error('Failed to load ledger', err);
    } finally {
      setIsLedgerLoading(false);
    }
  };

  const handleCreateSupplier = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;

    setIsAdding(true);
    try {
      const res = await supplierService.createSupplier({
        name: newName.trim(),
        phone: newPhone.trim(),
        category: newCategory,
        openingBalance: parseFloat(newOpeningBalance) || 0
      });

      if (res?.success) {
        setNotification({
          type: 'success',
          message: lang === 'bn' ? `সরবরাহকারী ${newName} সফলভাবে যুক্ত হয়েছে!` : `Supplier ${newName} added successfully!`
        });
        setIsAddModalOpen(false);
        setNewName('');
        setNewPhone('');
        setNewOpeningBalance('');
        loadSuppliers();
      }
    } catch (err) {
      setNotification({
        type: 'error',
        message: err.message || 'Failed to create supplier.'
      });
    } finally {
      setIsAdding(false);
    }
  };

  const handleDisbursePayment = async (e) => {
    e.preventDefault();
    const num = parseFloat(payAmount);
    if (!num || num <= 0) return;

    setIsPaying(true);
    try {
      const res = await supplierService.disbursePayment(selectedSupplier.id, {
        amount: num,
        paymentMethod: payMethod,
        referenceNo: payRefNo.trim(),
        notes: payNotes.trim()
      });

      if (res?.success) {
        setNotification({
          type: 'success',
          message: lang === 'bn' ? `৳${num} পরিশোধ সফল হয়েছে!` : `Payment of ৳${num} recorded!`
        });
        setPayAmount('');
        setPayRefNo('');
        setPayNotes('');
        setIsPaymentFormOpen(false);
        // Refresh supplier & ledger
        handleOpenLedger(selectedSupplier);
        loadSuppliers();
      }
    } catch (err) {
      setNotification({
        type: 'error',
        message: err.message || 'Payment disbursement failed.'
      });
    } finally {
      setIsPaying(false);
    }
  };

  const totalOutstandingDue = suppliers.reduce((sum, s) => sum + (s.currentDue || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-card pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-primary-500/10 text-brand-primary-400 text-xs font-bold border border-brand-primary-500/20 mb-2">
            <Building2 className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'সরবরাহকারী ও মহাজন লেজার' : 'Vendor Ledger & Accounts Payable'}</span>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            {lang === 'bn' ? 'সাপ্লায়ার ডিরেক্টরি ও দেনা হিসাব' : 'Suppliers & Outstanding Balances'}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {lang === 'bn'
              ? 'দুই-ঘটনা নীতি: বিল ইস্যু ও নগদ পরিশোধের স্বচ্ছ পৃথকীকরণ।'
              : 'Two-Event Principle: Strict segregation between bill liability and cash outflow.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black font-extrabold text-xs transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === 'bn' ? '+ নতুন সরবরাহকারী' : '+ Add Supplier'}</span>
          </button>
          <button
            onClick={loadSuppliers}
            disabled={isLoading}
            className="p-2.5 rounded-xl bg-surface-card border border-surface-elevated text-zinc-400 hover:text-white transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated">
          <span className="text-xs text-zinc-400 font-bold block">{lang === 'bn' ? 'নিবন্ধিত সরবরাহকারী' : 'Active Suppliers'}</span>
          <span className="text-2xl font-black text-white mt-1 block">{suppliers.length}</span>
        </div>
        <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated">
          <span className="text-xs text-zinc-400 font-bold block">{lang === 'bn' ? 'মোট বকেয়া পাওনা (দেনা)' : 'Total Outstanding Payable'}</span>
          <span className="text-2xl font-black text-rose-400 mt-1 block">৳ {totalOutstandingDue.toLocaleString()}</span>
        </div>
        <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated">
          <span className="text-xs text-zinc-400 font-bold block">{lang === 'bn' ? 'ক্যাটাগরি কভারেজ' : 'Categories Handled'}</span>
          <span className="text-2xl font-black text-brand-primary-400 mt-1 block">
            {new Set(suppliers.map((s) => s.category)).size}
          </span>
        </div>
      </div>

      {/* Notification */}
      {notification && (
        <div
          className={`p-4 rounded-2xl flex items-center justify-between text-sm font-semibold border ${
            notification.type === 'success'
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
          }`}
        >
          <div className="flex items-center gap-2">
            {notification.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
            <span>{notification.message}</span>
          </div>
          <button onClick={() => setNotification(null)} className="p-1 hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Suppliers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {suppliers.map((sup) => (
          <div
            key={sup.id}
            className="bg-surface-card rounded-2xl border border-surface-elevated p-5 flex flex-col justify-between hover:border-brand-primary-500/50 transition-all group"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-extrabold text-white group-hover:text-brand-primary-400 transition-colors">
                    {sup.name}
                  </h3>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-surface-elevated text-zinc-300 mt-1 inline-block">
                    {sup.category}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-zinc-400 font-bold block">{lang === 'bn' ? 'বকেয়া' : 'Balance'}</span>
                  <span
                    className={`text-base font-black ${
                      sup.currentDue > 0 ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    ৳ {sup.currentDue.toLocaleString()}
                  </span>
                </div>
              </div>

              {sup.phone && (
                <div className="flex items-center gap-1.5 text-xs text-zinc-400 mt-4">
                  <Phone className="w-3.5 h-3.5 text-zinc-500" />
                  <span>{sup.phone}</span>
                </div>
              )}
            </div>

            <div className="pt-4 mt-4 border-t border-surface-elevated flex items-center justify-between">
              <span className="text-[11px] text-zinc-500 font-mono">{sup.id}</span>
              <button
                onClick={() => handleOpenLedger(sup)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-surface-elevated hover:bg-brand-primary-500 hover:text-black text-xs font-bold text-zinc-200 transition-all"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'লেজার দেখুন' : 'View Ledger'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Supplier Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-card rounded-3xl border border-surface-elevated p-6 w-full max-w-md space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-brand-primary-400" />
                <span>{lang === 'bn' ? 'নতুন সরবরাহকারী নিবন্ধন' : 'Register New Supplier'}</span>
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSupplier} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-zinc-400 block mb-1">
                  {lang === 'bn' ? 'সরবরাহকারী / প্রতিষ্ঠানের নাম *' : 'Supplier Business Name *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Al-Amin Poultry Farm"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-surface-elevated border border-surface-elevated rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-primary-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-400 block mb-1">
                  {lang === 'bn' ? 'যোগাযোগের ফোন নম্বর' : 'Contact Phone'}
                </label>
                <input
                  type="text"
                  placeholder="017XXXXXXXX"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full bg-surface-elevated border border-surface-elevated rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-primary-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-400 block mb-1">
                  {lang === 'bn' ? 'সরবরাহের ধরণ (Category)' : 'Product Category'}
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full bg-surface-elevated border border-surface-elevated rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-primary-500"
                >
                  <option value="Chicken & Meat">Chicken & Meat (মুরগি ও মাংস)</option>
                  <option value="Dairy & Bakery">Dairy & Bakery (দুধ, চিজ ও রুটি)</option>
                  <option value="Packaging">Packaging & Disposables</option>
                  <option value="Vegetables & Grocery">Vegetables & Fresh Groceries</option>
                  <option value="Drinks & Beverages">Drinks & Beverages</option>
                  <option value="General">General / অন্যান্য</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-400 block mb-1">
                  {lang === 'bn' ? 'প্রারম্ভিক বকেয়া (Opening Due ৳)' : 'Opening Balance (৳)'}
                </label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  placeholder="0"
                  value={newOpeningBalance}
                  onChange={(e) => setNewOpeningBalance(e.target.value)}
                  className="w-full bg-surface-elevated border border-surface-elevated rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-primary-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isAdding}
                  className="px-5 py-2 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black font-extrabold text-xs transition-all disabled:opacity-50"
                >
                  {isAdding ? 'Saving...' : 'Add Supplier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Supplier Ledger Drawer / Modal */}
      {selectedSupplier && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-card rounded-3xl border border-surface-elevated p-6 w-full max-w-2xl max-h-[90vh] flex flex-col space-y-5">
            <div className="flex items-start justify-between border-b border-surface-elevated pb-4">
              <div>
                <h3 className="text-xl font-black text-white flex items-center gap-2">
                  <span>{selectedSupplier.name}</span>
                </h3>
                <span className="text-xs text-zinc-400 mt-0.5 block">
                  {selectedSupplier.category} • {selectedSupplier.phone || 'No phone'}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-[10px] text-zinc-400 font-bold block">{lang === 'bn' ? 'বর্তমান বকেয়া' : 'Current Due'}</span>
                  <span className="text-xl font-black text-rose-400">৳ {selectedSupplier.currentDue.toLocaleString()}</span>
                </div>
                <button
                  onClick={() => setSelectedSupplier(null)}
                  className="p-1.5 rounded-xl bg-surface-elevated hover:bg-surface-pitch text-zinc-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-400">
                {lang === 'bn' ? 'লেনদেন ইতিহাস (Ledger History)' : 'Two-Event Transaction Chronology'}
              </span>
              <button
                onClick={() => setIsPaymentFormOpen(!isPaymentFormOpen)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition-all"
              >
                <DollarSign className="w-3.5 h-3.5" />
                <span>{isPaymentFormOpen ? 'Close Form' : (lang === 'bn' ? '+ দেনা পরিশোধ করুন' : '+ Disburse Payment')}</span>
              </button>
            </div>

            {/* Disburse Payment Form */}
            {isPaymentFormOpen && (
              <form onSubmit={handleDisbursePayment} className="p-4 bg-surface-elevated/40 rounded-2xl border border-surface-elevated space-y-3">
                <h4 className="text-xs font-black text-emerald-400 uppercase tracking-wider">
                  {lang === 'bn' ? 'মহাজনকে নগদ / ব্যাংক পরিশোধ' : 'Disburse Supplier Payment'}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-zinc-400 block mb-1">
                      {lang === 'bn' ? 'পরিশোধের পরিমাণ (৳) *' : 'Amount (৳) *'}
                    </label>
                    <input
                      type="number"
                      step="1"
                      min="1"
                      required
                      placeholder="0"
                      value={payAmount}
                      onChange={(e) => setPayAmount(e.target.value)}
                      className="w-full bg-surface-pitch border border-surface-elevated rounded-xl px-3 py-1.5 text-xs text-emerald-400 font-bold focus:outline-none focus:border-brand-primary-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-zinc-400 block mb-1">
                      {lang === 'bn' ? 'পেমেন্ট মাধ্যম' : 'Payment Method'}
                    </label>
                    <select
                      value={payMethod}
                      onChange={(e) => setPayMethod(e.target.value)}
                      className="w-full bg-surface-pitch border border-surface-elevated rounded-xl px-3 py-1.5 text-xs text-white"
                    >
                      <option value="Cash">Cash (ড্রয়ার ক্যাশ)</option>
                      <option value="bKash">bKash</option>
                      <option value="Nagad">Nagad</option>
                      <option value="Bank">Bank Transfer</option>
                      <option value="Cheque">Cheque</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-zinc-400 block mb-1">
                      {lang === 'bn' ? 'রসিদ / ভাউচার নং' : 'Ref / Trx ID'}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. REC-9821"
                      value={payRefNo}
                      onChange={(e) => setPayRefNo(e.target.value)}
                      className="w-full bg-surface-pitch border border-surface-elevated rounded-xl px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>

                {payMethod === 'Cash' && (
                  <div className="text-[11px] text-amber-300 bg-amber-500/10 p-2 rounded-xl border border-amber-500/20">
                    ⚠️ {lang === 'bn' ? 'নগদ ক্যাশ নির্বাচন করায় এই টাকা ক্যাশ ড্রয়ার ডেইলি ক্লোজিং থেকে কর্তন হবে।' : 'Drawer cash selected: This payout will deduct from the cashier daily shift closing cash balance.'}
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={isPaying}
                    className="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs transition-all disabled:opacity-50"
                  >
                    {isPaying ? 'Recording...' : (lang === 'bn' ? 'পরিশোধ সম্পন্ন করুন' : 'Confirm Payout')}
                  </button>
                </div>
              </form>
            )}

            {/* Ledger List */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {isLedgerLoading ? (
                <div className="p-8 text-center text-zinc-400 flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Loading ledger transactions...</span>
                </div>
              ) : ledgerEntries.length === 0 ? (
                <div className="p-8 text-center text-zinc-400 text-sm">
                  No transaction events recorded in this ledger yet.
                </div>
              ) : (
                ledgerEntries.map((tx, idx) => {
                  const isBill = tx.type === 'BILL';
                  return (
                    <div
                      key={idx}
                      className="p-3 bg-surface-elevated/30 rounded-2xl border border-surface-elevated flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold ${
                            isBill
                              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                              : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          }`}
                        >
                          {isBill ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                        </div>
                        <div>
                          <span className="font-bold text-white block">
                            {isBill ? 'Purchase Bill Liability' : 'Disbursed Payment'}
                          </span>
                          <span className="text-[11px] text-zinc-400">
                            {new Date(tx.timestamp).toLocaleString()} • By {tx.disbursedBy}
                          </span>
                          {tx.notes && <p className="text-[11px] text-zinc-500 mt-0.5">{tx.notes}</p>}
                        </div>
                      </div>

                      <div className="text-right">
                        <span
                          className={`text-sm font-black block ${
                            isBill ? 'text-rose-400' : 'text-emerald-400'
                          }`}
                        >
                          {isBill ? `+ ৳${tx.amount}` : `- ৳${tx.amount}`}
                        </span>
                        {!isBill && (
                          <span className="text-[10px] text-zinc-400 font-semibold block">
                            via {tx.paymentMethod} {tx.isDrawerCash ? '(Drawer Cash)' : ''}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
