import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { reportService } from '../services/reportService';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  Download,
  Printer,
  ShoppingBag,
  UtensilsCrossed,
  Bike,
  Layers,
  Coins,
  Building,
  RefreshCw,
  Loader2,
  AlertCircle,
  FileText,
  PieChart,
  Percent,
  CheckCircle2,
  Lock,
  ArrowRight
} from 'lucide-react';

export default function ReportsPage() {
  const { lang } = useLanguage();
  const { user } = useAuth();

  const [period, setPeriod] = useState('daily'); // 'daily' | 'monthly' | 'yearly'
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [activeTab, setActiveTab] = useState('sales'); // 'sales' | 'pnl' | 'purchasing' | 'inventory'
  const [isLoading, setIsLoading] = useState(false);
  const [salesData, setSalesData] = useState(null);
  const [pnlData, setPnlData] = useState(null);
  const [inventoryData, setInventoryData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const isOwner = user?.role === 'Owner';

  const loadReports = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const salesRes = await reportService.getSalesSummary({ period, date: selectedDate });
      if (salesRes?.success) setSalesData(salesRes.data);

      if (isOwner) {
        try {
          const pnlRes = await reportService.getPnLSummary({ period, date: selectedDate });
          if (pnlRes?.success) setPnlData(pnlRes.data?.pnl);
        } catch (err) {
          console.warn('P&L not accessible or failed', err);
        }
      }

      const invRes = await reportService.getInventoryValuation();
      if (invRes?.success) setInventoryData(invRes.data);
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to generate reports.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [period, selectedDate]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = (type) => {
    const token = localStorage.getItem('classio_token');
    const url = `${reportService.exportCSVUrl(type, period, selectedDate)}&auth=${token || ''}`;
    window.open(url, '_blank');
  };

  const sales = salesData?.sales;
  const purchasing = salesData?.purchasing;
  const variances = salesData?.variances;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 print:p-0 print:m-0">
      {/* Top Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-surface-card pb-6 print:border-none">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-primary-500/10 text-brand-primary-400 text-xs font-bold border border-brand-primary-500/20 mb-2">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'আর্থিক প্রতিবেদন ও বিশ্লেষণ' : 'Analytics & Financial Reporting'}</span>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            {lang === 'bn' ? 'ব্যবসায়িক প্রতিবেদন ও লাভ-ক্ষতি' : 'Executive Reports & Analytics'}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {lang === 'bn'
              ? 'বাস্তব ট্রানজ্যাকশন ডাটা থেকে দৈনিক, মাসিক ও বার্ষিক নির্ভুল হিসাব।'
              : 'Computed dynamically from source order, stock depletion, and voucher records.'}
          </p>
        </div>

        {/* Period & Date Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Period Toggle */}
          <div className="bg-surface-card p-1 rounded-2xl border border-surface-elevated flex items-center gap-1">
            {[
              { id: 'daily', label: lang === 'bn' ? 'দৈনিক' : 'Daily' },
              { id: 'monthly', label: lang === 'bn' ? 'মাসিক' : 'Monthly' },
              { id: 'yearly', label: lang === 'bn' ? 'বার্ষিক' : 'Yearly' }
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setPeriod(p.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  period === p.id
                    ? 'bg-brand-primary-500 text-black shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Date Picker Input */}
          <input
            type={period === 'yearly' ? 'number' : period === 'monthly' ? 'month' : 'date'}
            value={period === 'yearly' ? selectedDate.slice(0, 4) : period === 'monthly' ? selectedDate.slice(0, 7) : selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-surface-card border border-surface-elevated rounded-xl px-3 py-1.5 text-xs text-white font-bold focus:outline-none focus:border-brand-primary-500"
          />

          {/* Action Buttons */}
          <div className="flex items-center gap-1 print:hidden">
            <button
              onClick={() => handleExportCSV(activeTab === 'pnl' ? 'pnl' : activeTab === 'purchasing' ? 'expenses' : 'sales')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-card hover:bg-surface-elevated text-zinc-300 hover:text-white border border-surface-elevated text-xs font-bold transition-all"
              title="Download CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">CSV</span>
            </button>
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-card hover:bg-surface-elevated text-zinc-300 hover:text-white border border-surface-elevated text-xs font-bold transition-all"
              title="Print Report"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>
            <button
              onClick={loadReports}
              disabled={isLoading}
              className="p-2 rounded-xl bg-surface-card hover:bg-surface-elevated text-zinc-300 hover:text-white border border-surface-elevated transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Period Banner Indicator */}
      <div className="p-3 bg-surface-card/60 rounded-2xl border border-surface-elevated flex items-center justify-between text-xs text-zinc-300">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-brand-primary-400" />
          <span>
            {lang === 'bn' ? 'রিপোর্ট সময়কাল:' : 'Reporting Window:'}{' '}
            <strong className="text-white font-mono text-sm">{salesData?.label || selectedDate}</strong>
          </span>
        </div>
        <span className="text-[11px] text-zinc-500 font-mono">
          Branch: Mirpur, Dhaka • Timezone: Asia/Dhaka
        </span>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-surface-elevated pb-3 print:hidden overflow-x-auto">
        <button
          onClick={() => setActiveTab('sales')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'sales'
              ? 'bg-brand-primary-500 text-black shadow-md'
              : 'text-zinc-400 hover:text-white bg-surface-card'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>{lang === 'bn' ? 'বিক্রয় ও অর্ডার চ্যানেল' : 'Sales & Channels'}</span>
        </button>

        {isOwner && (
          <button
            onClick={() => setActiveTab('pnl')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'pnl'
                ? 'bg-emerald-500 text-black shadow-md'
                : 'text-zinc-400 hover:text-white bg-surface-card'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>{lang === 'bn' ? 'লাভ-ক্ষতি ও মার্জিন (P&L)' : 'Profit & Loss (P&L)'}</span>
          </button>
        )}

        <button
          onClick={() => setActiveTab('purchasing')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'purchasing'
              ? 'bg-brand-primary-500 text-black shadow-md'
              : 'text-zinc-400 hover:text-white bg-surface-card'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>{lang === 'bn' ? 'বাজার ক্রয় ও খরচ খাতা' : 'Purchasing & Expenses'}</span>
        </button>

        <button
          onClick={() => setActiveTab('inventory')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'inventory'
              ? 'bg-brand-primary-500 text-black shadow-md'
              : 'text-zinc-400 hover:text-white bg-surface-card'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>{lang === 'bn' ? 'ইনভেন্টরি সম্পদ মূল্যায়ন' : 'FIFO Stock Valuation'}</span>
        </button>
      </div>

      {isLoading ? (
        <div className="p-16 text-center text-zinc-400 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-brand-primary-400" />
          <span className="text-sm font-bold">Compiling financial intelligence...</span>
        </div>
      ) : (
        <>
          {/* TAB 1: Sales & Channels Performance */}
          {activeTab === 'sales' && sales && (
            <div className="space-y-6">
              {/* Executive Sales KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
                <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated col-span-2 sm:col-span-1">
                  <span className="text-[11px] text-zinc-400 font-bold block">{lang === 'bn' ? 'নিট বিক্রয় আয়' : 'Net Sales Revenue'}</span>
                  <span className="text-2xl font-black text-emerald-400 mt-1 block">৳ {sales.netSales.toLocaleString()}</span>
                  <span className="text-[10px] text-zinc-500">Paid customer revenue</span>
                </div>

                <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated">
                  <span className="text-[11px] text-zinc-400 font-bold block">{lang === 'bn' ? 'গ্রস আইটেম বিক্রয়' : 'Gross Sales'}</span>
                  <span className="text-xl font-black text-white mt-1 block">৳ {sales.grossSales.toLocaleString()}</span>
                  <span className="text-[10px] text-zinc-500">Before discounts</span>
                </div>

                <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated">
                  <span className="text-[11px] text-zinc-400 font-bold block">{lang === 'bn' ? 'মোট অর্ডার' : 'Total Orders'}</span>
                  <span className="text-xl font-black text-brand-primary-400 mt-1 block">{sales.totalOrdersCount}</span>
                  <span className="text-[10px] text-zinc-500">{sales.paidCount} paid</span>
                </div>

                <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated">
                  <span className="text-[11px] text-zinc-400 font-bold block">{lang === 'bn' ? 'গড় অর্ডার মূল্য (AOV)' : 'Average Order (AOV)'}</span>
                  <span className="text-xl font-black text-white mt-1 block">৳ {sales.averageOrderValue}</span>
                  <span className="text-[10px] text-zinc-500">Per paid ticket</span>
                </div>

                <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated">
                  <span className="text-[11px] text-zinc-400 font-bold block">{lang === 'bn' ? 'ডিসকাউন্ট ছাড়' : 'Discounts Given'}</span>
                  <span className="text-xl font-black text-amber-400 mt-1 block">৳ {sales.totalDiscounts}</span>
                  <span className="text-[10px] text-zinc-500">Cashier/promos</span>
                </div>

                <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated">
                  <span className="text-[11px] text-zinc-400 font-bold block">{lang === 'bn' ? 'বাতিল হার' : 'Cancellation Rate'}</span>
                  <span className="text-xl font-black text-rose-400 mt-1 block">{sales.cancellationRate}%</span>
                  <span className="text-[10px] text-zinc-500">{sales.cancelledCount} cancelled</span>
                </div>
              </div>

              {/* Channels & Payment Methods Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Sale Channels */}
                <div className="bg-surface-card p-6 rounded-3xl border border-surface-elevated space-y-4">
                  <h3 className="text-sm font-black text-white flex items-center gap-2">
                    <UtensilsCrossed className="w-4 h-4 text-brand-primary-400" />
                    <span>{lang === 'bn' ? 'অর্ডার চ্যানেল ভিত্তিক পারফরম্যান্স' : 'Fulfillment Channel Breakdown'}</span>
                  </h3>

                  <div className="space-y-3">
                    {[
                      { key: 'Dine-in', icon: UtensilsCrossed, label: 'Dine-in (ডাইন-ইন)', color: 'text-amber-400', bg: 'bg-amber-400' },
                      { key: 'Takeaway', icon: ShoppingBag, label: 'Takeaway (পার্সেল)', color: 'text-brand-primary-400', bg: 'bg-brand-primary-500' },
                      { key: 'Delivery', icon: Bike, label: 'Delivery (ডেলিভারি)', color: 'text-emerald-400', bg: 'bg-emerald-400' }
                    ].map((ch) => {
                      const data = sales.saleTypeBreakdown[ch.key] || { count: 0, revenue: 0 };
                      const share = sales.netSales > 0 ? ((data.revenue / sales.netSales) * 100).toFixed(1) : 0;
                      const Icon = ch.icon;

                      return (
                        <div key={ch.key} className="p-3 bg-surface-elevated/40 rounded-2xl border border-surface-elevated space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2 font-bold text-white">
                              <Icon className={`w-4 h-4 ${ch.color}`} />
                              <span>{ch.label}</span>
                              <span className="text-zinc-500 font-normal">({data.count} orders)</span>
                            </div>
                            <div className="text-right">
                              <span className="font-black text-white">৳ {data.revenue.toLocaleString()}</span>
                              <span className="text-[10px] text-zinc-400 block">{share}% of sales</span>
                            </div>
                          </div>
                          {/* Progress bar */}
                          <div className="w-full bg-surface-pitch h-1.5 rounded-full overflow-hidden">
                            <div className={`h-full ${ch.bg}`} style={{ width: `${Math.min(100, share)}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Payment Methods Mix */}
                <div className="bg-surface-card p-6 rounded-3xl border border-surface-elevated space-y-4">
                  <h3 className="text-sm font-black text-white flex items-center gap-2">
                    <Coins className="w-4 h-4 text-emerald-400" />
                    <span>{lang === 'bn' ? 'পেমেন্ট মাধ্যম অনুপাত' : 'Payment Method Mix'}</span>
                  </h3>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[
                      { key: 'Cash', label: 'Cash (নগদ)', color: 'text-emerald-400' },
                      { key: 'bKash', label: 'bKash', color: 'text-pink-400' },
                      { key: 'Nagad', label: 'Nagad', color: 'text-orange-400' },
                      { key: 'Card', label: 'Card / POS', color: 'text-blue-400' },
                      { key: 'Bank', label: 'Bank Wire', color: 'text-indigo-400' }
                    ].map((pm) => {
                      const amount = sales.paymentMethodBreakdown[pm.key] || 0;
                      const share = sales.netSales > 0 ? ((amount / sales.netSales) * 100).toFixed(1) : 0;

                      return (
                        <div key={pm.key} className="p-3 bg-surface-elevated/40 rounded-2xl border border-surface-elevated text-center">
                          <span className="text-xs text-zinc-400 font-bold block">{pm.label}</span>
                          <span className={`text-base font-black mt-1 block ${pm.color}`}>৳ {amount.toLocaleString()}</span>
                          <span className="text-[10px] text-zinc-500 font-semibold">{share}%</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Top Selling Items Table */}
              <div className="bg-surface-card rounded-3xl border border-surface-elevated overflow-hidden">
                <div className="p-4 border-b border-surface-elevated flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-brand-primary-400" />
                    <span>{lang === 'bn' ? 'শীর্ষ বিক্রিত খাবার তালিকা' : 'Top Selling Menu Items'}</span>
                  </h3>
                  <span className="text-xs text-zinc-400">Ranked by volume sold</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-surface-elevated/50 text-zinc-400 font-bold">
                      <tr>
                        <th className="p-3.5">#</th>
                        <th className="p-3.5">{lang === 'bn' ? 'খাবারের নাম' : 'Dish Name'}</th>
                        <th className="p-3.5 text-right">{lang === 'bn' ? 'বিক্রয় সংখ্যা' : 'Units Sold'}</th>
                        <th className="p-3.5 text-right">{lang === 'bn' ? 'মোট আয় (৳)' : 'Revenue (৳)'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-elevated/40">
                      {sales.topItems.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="p-6 text-center text-zinc-500">
                            No menu item sales logged in this period.
                          </td>
                        </tr>
                      ) : (
                        sales.topItems.map((item, idx) => (
                          <tr key={idx} className="hover:bg-surface-elevated/20 transition-colors">
                            <td className="p-3.5 font-bold text-zinc-500">{idx + 1}</td>
                            <td className="p-3.5 font-bold text-white">{item.name || item.itemId}</td>
                            <td className="p-3.5 text-right font-black text-brand-primary-400">{item.quantity}</td>
                            <td className="p-3.5 text-right font-black text-emerald-400">৳ {item.revenue.toLocaleString()}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Profit & Loss (P&L) */}
          {activeTab === 'pnl' && isOwner && pnlData && (
            <div className="space-y-6">
              {/* P&L Waterfall Card */}
              <div className="bg-surface-card rounded-3xl p-6 border border-surface-elevated space-y-6">
                <div className="flex items-center justify-between border-b border-surface-elevated pb-4">
                  <div>
                    <h2 className="text-lg font-black text-white flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-emerald-400" />
                      <span>{lang === 'bn' ? 'লাভ ও ক্ষতি বিবরণী (P&L Statement)' : 'Income & Expense Statement'}</span>
                    </h2>
                    <span className="text-xs text-zinc-400">Classio Restaurant • Single Branch (Mirpur)</span>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-zinc-400 font-bold block">{lang === 'bn' ? 'আনুমানিক নিট অপারেটিং লাভ' : 'Operating Net Profit'}</span>
                    <span
                      className={`text-3xl font-black ${
                        pnlData.operatingNetProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      ৳ {pnlData.operatingNetProfit.toLocaleString()}
                    </span>
                    <span className="text-xs font-bold text-zinc-400 block">{pnlData.netMarginPercent}% Net Margin</span>
                  </div>
                </div>

                {/* Mathematical Waterfall Steps */}
                <div className="space-y-3 font-mono text-sm">
                  {/* Revenue */}
                  <div className="p-4 bg-surface-elevated/40 rounded-2xl border border-surface-elevated flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white block">Net Sales Revenue</span>
                      <span className="text-xs text-zinc-400 font-sans">
                        Gross (৳{pnlData.revenue.grossSales}) - Discounts (৳{pnlData.revenue.discounts}) + Delivery (৳{pnlData.revenue.deliveryFees})
                      </span>
                    </div>
                    <span className="text-lg font-black text-white">৳ {pnlData.revenue.netSales.toLocaleString()}</span>
                  </div>

                  {/* COGS */}
                  <div className="p-4 bg-rose-500/5 rounded-2xl border border-rose-500/20 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-rose-400 block">(-) Cost of Goods Sold (COGS)</span>
                      <span className="text-xs text-zinc-400 font-sans">
                        FIFO purchase batch ingredients depleted at order fulfillment ({pnlData.costOfGoodsSold.depletionEvents} batches)
                      </span>
                    </div>
                    <span className="text-lg font-black text-rose-400">- ৳ {pnlData.costOfGoodsSold.totalCOGS.toLocaleString()}</span>
                  </div>

                  {/* Gross Profit */}
                  <div className="p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/30 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-emerald-400 block">(=) Gross Profit</span>
                      <span className="text-xs text-emerald-300/80 font-sans">
                        Gross Margin: {pnlData.grossMarginPercent}%
                      </span>
                    </div>
                    <span className="text-xl font-black text-emerald-400">৳ {pnlData.grossProfit.toLocaleString()}</span>
                  </div>

                  {/* Operating Expenses */}
                  <div className="p-4 bg-rose-500/5 rounded-2xl border border-rose-500/20 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-rose-400 block">(-) Operating Expenses (OPEX)</span>
                      <span className="text-xs text-zinc-400 font-sans">
                        Petty cash operational expenses (Gas, supplies, staff tea, maintenance)
                      </span>
                    </div>
                    <span className="text-lg font-black text-rose-400">- ৳ {pnlData.operatingExpenses.total.toLocaleString()}</span>
                  </div>

                  {/* Final Net Profit */}
                  <div className="p-5 bg-gradient-to-r from-surface-pitch to-surface-elevated rounded-2xl border-2 border-brand-primary-500/40 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-brand-primary-400 text-base block">(=) Estimated Operating Net Profit</span>
                      <span className="text-xs text-zinc-400 font-sans">
                        Excludes income tax/VAT and long-term capital depreciation
                      </span>
                    </div>
                    <span
                      className={`text-2xl font-black ${
                        pnlData.operatingNetProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      ৳ {pnlData.operatingNetProfit.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Accounting Disclosures Note */}
                <div className="p-4 bg-brand-primary-500/5 rounded-2xl border border-brand-primary-500/10 text-xs text-zinc-400 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-brand-primary-400 mb-1">
                    <AlertCircle className="w-4 h-4" />
                    <span>Financial Standards & Assumptions:</span>
                  </div>
                  {pnlData.disclosures?.map((d, i) => (
                    <p key={i}>• {d}</p>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Purchasing & Expenses */}
          {activeTab === 'purchasing' && purchasing && (
            <div className="space-y-6">
              {/* Purchasing Overview Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated">
                  <span className="text-xs text-zinc-400 font-bold block">{lang === 'bn' ? 'বাজার ক্রয় ভাউচার' : 'Bazar Inward Bills'}</span>
                  <span className="text-2xl font-black text-white mt-1 block">{purchasing.bazarBillsCount}</span>
                </div>
                <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated">
                  <span className="text-xs text-zinc-400 font-bold block">{lang === 'bn' ? 'মোট বাজার খরচ' : 'Total Inward Spend'}</span>
                  <span className="text-2xl font-black text-white mt-1 block">৳ {purchasing.totalBazarSpend.toLocaleString()}</span>
                </div>
                <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated">
                  <span className="text-xs text-zinc-400 font-bold block">{lang === 'bn' ? 'ক্রয়কালে নগদ পরিশোধ' : 'Cash Paid At Purchase'}</span>
                  <span className="text-2xl font-black text-emerald-400 mt-1 block">৳ {purchasing.totalBazarPaidAtPurchase.toLocaleString()}</span>
                </div>
                <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated">
                  <span className="text-xs text-zinc-400 font-bold block">{lang === 'bn' ? 'মোট মহাজন বকেয়া দায়' : 'Outstanding Supplier Payable'}</span>
                  <span className="text-2xl font-black text-rose-400 mt-1 block">৳ {purchasing.totalOutstandingSupplierDue.toLocaleString()}</span>
                </div>
              </div>

              {/* Drawer Closing Variances Summary */}
              {variances && (
                <div className="bg-surface-card p-6 rounded-3xl border border-surface-elevated space-y-4">
                  <div className="flex items-center justify-between border-b border-surface-elevated pb-3">
                    <h3 className="text-sm font-black text-white flex items-center gap-2">
                      <Coins className="w-4 h-4 text-brand-primary-400" />
                      <span>{lang === 'bn' ? 'ক্যাশ সমাপনী পার্থক্য ও অডিট' : 'Cash Drawer Closing Reconciliation & Variances'}</span>
                    </h3>
                    <span className="text-xs text-zinc-400">{variances.closingsCount} finalized shift closes</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="p-3 bg-surface-elevated/40 rounded-2xl border border-surface-elevated text-center">
                      <span className="text-xs text-zinc-400 block">Balanced Shifts</span>
                      <span className="text-lg font-black text-emerald-400 mt-1 block">{variances.balancedCount}</span>
                    </div>
                    <div className="p-3 bg-surface-elevated/40 rounded-2xl border border-surface-elevated text-center">
                      <span className="text-xs text-zinc-400 block">Shortage Shifts</span>
                      <span className="text-lg font-black text-rose-400 mt-1 block">{variances.shortageCount}</span>
                    </div>
                    <div className="p-3 bg-surface-elevated/40 rounded-2xl border border-surface-elevated text-center">
                      <span className="text-xs text-zinc-400 block">Surplus Shifts</span>
                      <span className="text-lg font-black text-blue-400 mt-1 block">{variances.surplusCount}</span>
                    </div>
                    <div className="p-3 bg-surface-elevated/40 rounded-2xl border border-surface-elevated text-center">
                      <span className="text-xs text-zinc-400 block">Net Variance</span>
                      <span
                        className={`text-lg font-black mt-1 block ${
                          variances.netVariance === 0 ? 'text-emerald-400' : variances.netVariance > 0 ? 'text-blue-400' : 'text-rose-400'
                        }`}
                      >
                        {variances.netVariance > 0 ? `+৳${variances.netVariance}` : `৳${variances.netVariance}`}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: Inventory Assets Valuation */}
          {activeTab === 'inventory' && inventoryData && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated">
                  <span className="text-xs text-zinc-400 font-bold block">{lang === 'bn' ? 'মোট ইনভেন্টরি সম্পদ মূল্য' : 'Total FIFO Stock Valuation'}</span>
                  <span className="text-2xl font-black text-brand-primary-400 mt-1 block">৳ {inventoryData.totalValuation.toLocaleString()}</span>
                  <span className="text-[10px] text-zinc-500">Based on remaining batch purchase rates</span>
                </div>
                <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated">
                  <span className="text-xs text-zinc-400 font-bold block">{lang === 'bn' ? 'সক্রিয় পারচেজ ব্যাচ' : 'Active Purchase Batches'}</span>
                  <span className="text-2xl font-black text-white mt-1 block">{inventoryData.activeBatchesCount}</span>
                </div>
                <div className="bg-surface-card p-4 rounded-2xl border border-surface-elevated">
                  <span className="text-xs text-zinc-400 font-bold block">{lang === 'bn' ? 'নিবন্ধিত উপাদান' : 'Catalog Ingredients'}</span>
                  <span className="text-2xl font-black text-white mt-1 block">{inventoryData.ingredientsCount}</span>
                </div>
              </div>

              {/* Ingredients Valuation Breakdown Table */}
              <div className="bg-surface-card rounded-3xl border border-surface-elevated overflow-hidden">
                <div className="p-4 border-b border-surface-elevated flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-brand-primary-400" />
                    <span>{lang === 'bn' ? 'উপাদানভিত্তিক বর্তমান স্টক ও সম্পদ মূল্য' : 'Stock On Hand Valuation by Ingredient'}</span>
                  </h3>
                  <span className="text-xs text-zinc-400">{inventoryData.byIngredient?.length || 0} stocked items</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-surface-elevated/50 text-zinc-400 font-bold">
                      <tr>
                        <th className="p-3.5">{lang === 'bn' ? 'উপাদান আইডি' : 'Ingredient ID'}</th>
                        <th className="p-3.5 text-center">{lang === 'bn' ? 'সক্রিয় ব্যাচ' : 'Batches'}</th>
                        <th className="p-3.5 text-right">{lang === 'bn' ? 'মওজুদ পরিমাণ' : 'Quantity On Hand'}</th>
                        <th className="p-3.5 text-right">{lang === 'bn' ? 'সম্পদ মূল্য (৳)' : 'Asset Valuation (৳)'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-elevated/40">
                      {inventoryData.byIngredient?.map((ing, idx) => (
                        <tr key={idx} className="hover:bg-surface-elevated/20 transition-colors">
                          <td className="p-3.5 font-bold font-mono text-brand-primary-400">{ing.ingredientId}</td>
                          <td className="p-3.5 text-center text-zinc-300">{ing.batchesCount}</td>
                          <td className="p-3.5 text-right font-black text-white">{ing.totalQty.toFixed(2)}</td>
                          <td className="p-3.5 text-right font-black text-emerald-400">৳ {ing.totalValue.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
