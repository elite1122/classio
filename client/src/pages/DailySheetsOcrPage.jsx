import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import AdminHeader from '../components/common/AdminHeader';
import { dailySheetService } from '../services/dailySheetService';
import {
  runOcrOnImage,
  detectSheetType,
  parseKitchenOcrResult,
  parseBazarOcrResult,
  getSampleKitchenData,
  getSampleBazarData,
  STANDARD_KITCHEN_ITEMS,
  STANDARD_BAZAR_ITEMS
} from '../utils/sheetOcrParser';
import {
  ScanLine,
  FileSpreadsheet,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Printer,
  Download,
  Plus,
  Trash2,
  RefreshCw,
  Flame,
  Sparkles,
  Clock,
  Coins,
  DollarSign,
  Calendar,
  User,
  Eye,
  EyeOff,
  ChevronRight,
  ArrowRight,
  Search,
  FileText,
  Layers,
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  Save,
  History,
  X,
  Image as ImageIcon,
  HelpCircle,
  Check
} from 'lucide-react';

export default function DailySheetsOcrPage() {
  const { lang } = useLanguage();
  const { user } = useAuth();

  // Active sheet mode: 'kitchen_output' or 'bazar_inventory'
  const [activeSheet, setActiveSheet] = useState('kitchen_output');

  // Sheet data states
  const [kitchenData, setKitchenData] = useState(() => getBlankKitchenState());
  const [bazarData, setBazarData] = useState(() => getBlankBazarState());

  // OCR Processing state
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStatusText, setScanStatusText] = useState('');
  const [uploadedImagePreview, setUploadedImagePreview] = useState(null);
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [ocrConfidence, setOcrConfidence] = useState(null);
  const [detectedTypeBanner, setDetectedTypeBanner] = useState(null);

  // History & persistence states
  const [savedSheets, setSavedSheets] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const fileInputRef = useRef(null);

  // Toast auto-clear
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // Load history on mount
  useEffect(() => {
    loadSavedSheetsHistory();
  }, []);

  async function loadSavedSheetsHistory() {
    try {
      setIsLoadingHistory(true);
      const res = await dailySheetService.listSheets();
      if (res.success && Array.isArray(res.data)) {
        setSavedSheets(res.data);
      }
    } catch (err) {
      console.warn('Could not load daily sheets history:', err);
    } finally {
      setIsLoadingHistory(false);
    }
  }

  function showToast(text, type = 'success') {
    setToastMessage({ text, type });
  }

  // Blank state initializers
  function getBlankKitchenState() {
    return {
      sheetType: 'kitchen_output',
      title: 'Daily Kitchen Output & Leftovers',
      date: new Date().toISOString().split('T')[0],
      shift: 'Full Day',
      recordedBy: '',
      rows: STANDARD_KITCHEN_ITEMS.map((dishName) => ({
        id: `dish_${dishName.toLowerCase().replace(/\s+/g, '_')}`,
        item: dishName,
        quantity: '',
        leftover: '',
        notes: '',
      })),
      hallOfFame: {
        mathaNosto: '',
        ghumonto: '',
      },
      rawOcrText: '',
    };
  }

  function getBlankBazarState() {
    return {
      sheetType: 'bazar_inventory',
      title: 'Classio Bazar Inventory & Sell Sheet',
      date: new Date().toISOString().split('T')[0],
      branch: 'Daffodil Smart City Branch',
      rows: STANDARD_BAZAR_ITEMS.map((item) => ({
        id: `bazar_${item.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
        market: item,
        qty: '',
        todayBill: '',
        prevDue: '',
        total: '',
        bill: '',
        paid: '',
        remainingDue: '',
        notes: '',
      })),
      cashDetails: {
        previousDayCash: '',
        pettyCash: '',
      },
      sellInventory: {
        card: '',
        bkash: '',
        cash: '',
      },
      rawOcrText: '',
    };
  }

  // ─────────────────────────────────────────────────────────────
  // OCR HANDLING
  // ─────────────────────────────────────────────────────────────
  async function handleImageFile(file) {
    if (!file) return;

    try {
      setIsScanning(true);
      setScanProgress(0.05);
      setScanStatusText(lang === 'bn' ? 'ছবি প্রসেস করা হচ্ছে...' : 'Preprocessing image resolution & contrast...');

      // Generate preview
      const previewUrl = URL.createObjectURL(file);
      setUploadedImagePreview(previewUrl);
      setShowImagePreview(true);

      // Run OCR
      setScanStatusText(lang === 'bn' ? 'OCR অপটিক্যাল স্ক্যান চলছে...' : 'Running OCR neural recognition...');
      const ocrResult = await runOcrOnImage(file, (progress) => {
        if (progress.progress) {
          setScanProgress(Math.round(progress.progress * 100));
        }
      });

      setScanProgress(90);
      setScanStatusText(lang === 'bn' ? 'টেবিল স্ট্রাকচার ডিটেক্ট করা হচ্ছে...' : 'Extracting tabular fields & formulas...');

      const detected = detectSheetType(ocrResult.text || '');
      setOcrConfidence(Math.round(ocrResult.confidence || 85));

      if (detected === 'kitchen_output') {
        const parsed = parseKitchenOcrResult(ocrResult);
        setKitchenData((prev) => ({
          ...prev,
          ...parsed,
          rows: parsed.rows.length ? parsed.rows : prev.rows,
        }));
        setActiveSheet('kitchen_output');
        setDetectedTypeBanner({
          type: 'kitchen_output',
          name: lang === 'bn' ? 'Daily Kitchen Output & Leftovers শিট শনাক্ত হয়েছে' : 'Daily Kitchen Output & Leftovers Sheet Detected'
        });
        showToast(lang === 'bn' ? 'কিচেন শিট স্ক্যান সফল হয়েছে!' : 'Kitchen output sheet successfully recognized & populated!');
      } else {
        const parsed = parseBazarOcrResult(ocrResult);
        setBazarData((prev) => ({
          ...prev,
          ...parsed,
          rows: parsed.rows.length ? parsed.rows : prev.rows,
        }));
        setActiveSheet('bazar_inventory');
        setDetectedTypeBanner({
          type: 'bazar_inventory',
          name: lang === 'bn' ? 'Classio Bazar Inventory & Sell শিট শনাক্ত হয়েছে' : 'Classio Bazar Inventory & Sell Sheet Detected'
        });
        showToast(lang === 'bn' ? 'বাজার ও সেলস শিট স্ক্যান সফল হয়েছে!' : 'Bazar & sell sheet successfully recognized & populated!');
      }
    } catch (err) {
      console.error('OCR scanning error:', err);
      showToast(lang === 'bn' ? 'OCR স্ক্যানে সমস্যা হয়েছে। দয়া করে স্পষ্ট ছবি দিন।' : 'OCR processing error. Please provide a clear image.', 'error');
    } finally {
      setIsScanning(false);
      setScanProgress(100);
      setScanStatusText('');
    }
  }

  // Load predefined template image
  async function loadTemplateImage(templatePath, targetType) {
    try {
      setIsScanning(true);
      setScanProgress(0.1);
      setScanStatusText(lang === 'bn' ? 'টেমপ্লেট ছবি লোড হচ্ছে...' : 'Loading template image from documents...');

      setUploadedImagePreview(templatePath);
      setShowImagePreview(true);

      const response = await fetch(templatePath);
      const blob = await response.blob();
      const file = new File([blob], targetType === 'kitchen_output' ? 'kitchen_template.png' : 'bazar_template.png', { type: 'image/png' });

      await handleImageFile(file);
    } catch (err) {
      console.error('Template load error:', err);
      // Fallback: load structured template data directly
      if (targetType === 'kitchen_output') {
        setActiveSheet('kitchen_output');
        setKitchenData(getBlankKitchenState());
      } else {
        setActiveSheet('bazar_inventory');
        setBazarData(getBlankBazarState());
      }
      showToast(lang === 'bn' ? 'টেমপ্লেট টেবিল তৈরি হয়েছে।' : 'Template initialized.', 'info');
    } finally {
      setIsScanning(false);
    }
  }

  // Quick fill sample data for fast testing
  function handleLoadSampleData() {
    if (activeSheet === 'kitchen_output') {
      const sample = getSampleKitchenData();
      setKitchenData(sample);
      showToast(lang === 'bn' ? 'কিচেন আউটপুট ডেমো ডেটা লোড হয়েছে!' : 'Kitchen output demo data loaded!');
    } else {
      const sample = getSampleBazarData();
      setBazarData(sample);
      showToast(lang === 'bn' ? 'বাজার ইনভেন্টরি ডেমো ডেটা লোড হয়েছে!' : 'Bazar inventory demo data loaded!');
    }
  }

  // Reset current sheet
  function handleResetSheet() {
    if (window.confirm(lang === 'bn' ? 'বর্তমান শিটের তথ্য রিসেট করতে চান?' : 'Reset current sheet data to blank template?')) {
      if (activeSheet === 'kitchen_output') {
        setKitchenData(getBlankKitchenState());
      } else {
        setBazarData(getBlankBazarState());
      }
      setUploadedImagePreview(null);
      setDetectedTypeBanner(null);
      showToast(lang === 'bn' ? 'শিট রিসেট করা হয়েছে।' : 'Sheet reset to blank.');
    }
  }

  // ─────────────────────────────────────────────────────────────
  // CALCULATIONS
  // ─────────────────────────────────────────────────────────────

  // Kitchen Calculations
  const kitchenStats = useMemo(() => {
    let totalOutput = 0;
    let totalLeftover = 0;
    let totalSold = 0;

    let highestSoldItem = null;
    let highestSoldQty = -1;

    let lowestSoldItem = null;
    let lowestSoldQty = Infinity;

    kitchenData.rows.forEach((row) => {
      const q = Number(row.quantity) || 0;
      const l = Number(row.leftover) || 0;
      const s = Math.max(0, q - l);

      totalOutput += q;
      totalLeftover += l;
      totalSold += s;

      if (q > 0) {
        if (s > highestSoldQty) {
          highestSoldQty = s;
          highestSoldItem = row.item;
        }
        if (s < lowestSoldQty) {
          lowestSoldQty = s;
          lowestSoldItem = row.item;
        }
      }
    });

    const leftoverRate = totalOutput > 0 ? ((totalLeftover / totalOutput) * 100).toFixed(1) : 0;

    return {
      totalOutput,
      totalLeftover,
      totalSold,
      leftoverRate,
      suggestedMathaNosto: highestSoldItem || '—',
      suggestedGhumonto: lowestSoldItem || '—',
    };
  }, [kitchenData.rows]);

  // Bazar Calculations
  const bazarStats = useMemo(() => {
    let sumTodayBill = 0;
    let sumPrevDue = 0;
    let sumTotal = 0;
    let sumPaid = 0;
    let sumRemainingDue = 0;

    bazarData.rows.forEach((row) => {
      const todayBill = Number(row.todayBill) || 0;
      const prevDue = Number(row.prevDue) || 0;
      const total = todayBill + prevDue;
      const paid = Number(row.paid) || 0;
      const remDue = Math.max(0, total - paid);

      sumTodayBill += todayBill;
      sumPrevDue += prevDue;
      sumTotal += total;
      sumPaid += paid;
      sumRemainingDue += remDue;
    });

    // Cash details
    const prevCash = Number(bazarData.cashDetails?.previousDayCash) || 0;
    const pettyCash = Number(bazarData.cashDetails?.pettyCash) || 0;

    // Sell inventory
    const card = Number(bazarData.sellInventory?.card) || 0;
    const bkash = Number(bazarData.sellInventory?.bkash) || 0;
    const cashSales = Number(bazarData.sellInventory?.cash) || 0;
    const salesVolume = card + bkash + cashSales;

    // Specific cash received row in bazar if any
    const cashRecRow = bazarData.rows.find((r) => r.market?.toLowerCase().includes('cash received'));
    const cashReceivedAmount = Number(cashRecRow?.paid) || Number(cashRecRow?.todayBill) || 0;

    // Total Cash Inflow & Outflow formula
    const totalCashInflow = prevCash + pettyCash + cashSales + cashReceivedAmount;
    const totalCashOutflow = sumPaid;
    const cashAfterExpense = totalCashInflow - totalCashOutflow;

    return {
      sumTodayBill,
      sumPrevDue,
      sumTotal,
      sumPaid,
      sumRemainingDue,
      prevCash,
      pettyCash,
      salesVolume,
      card,
      bkash,
      cashSales,
      totalCashInflow,
      totalCashOutflow,
      cashAfterExpense,
    };
  }, [bazarData.rows, bazarData.cashDetails, bazarData.sellInventory]);

  // ─────────────────────────────────────────────────────────────
  // ROW EDITING HANDLERS
  // ─────────────────────────────────────────────────────────────

  // Kitchen Row edits
  function updateKitchenRow(id, field, value) {
    setKitchenData((prev) => ({
      ...prev,
      rows: prev.rows.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    }));
  }

  function addKitchenRow() {
    const newId = `dish_custom_${Date.now()}`;
    setKitchenData((prev) => ({
      ...prev,
      rows: [
        ...prev.rows,
        {
          id: newId,
          item: '',
          quantity: '',
          leftover: '',
          notes: '',
        },
      ],
    }));
  }

  function deleteKitchenRow(id) {
    setKitchenData((prev) => ({
      ...prev,
      rows: prev.rows.filter((row) => row.id !== id),
    }));
  }

  // Bazar Row edits
  function updateBazarRow(id, field, value) {
    setBazarData((prev) => ({
      ...prev,
      rows: prev.rows.map((row) => {
        if (row.id !== id) return row;
        const updated = { ...row, [field]: value };
        // Auto compute total and remaining due
        if (field === 'todayBill' || field === 'prevDue' || field === 'paid') {
          const t = (Number(field === 'todayBill' ? value : updated.todayBill) || 0) +
                    (Number(field === 'prevDue' ? value : updated.prevDue) || 0);
          const p = Number(field === 'paid' ? value : updated.paid) || 0;
          updated.total = t > 0 ? t : '';
          updated.remainingDue = Math.max(0, t - p);
          if (field === 'todayBill') updated.bill = value;
        }
        return updated;
      }),
    }));
  }

  function addBazarRow() {
    const newId = `bazar_custom_${Date.now()}`;
    setBazarData((prev) => ({
      ...prev,
      rows: [
        ...prev.rows,
        {
          id: newId,
          market: '',
          qty: '',
          todayBill: '',
          prevDue: '',
          total: '',
          bill: '',
          paid: '',
          remainingDue: '',
          notes: '',
        },
      ],
    }));
  }

  function deleteBazarRow(id) {
    setBazarData((prev) => ({
      ...prev,
      rows: prev.rows.filter((row) => row.id !== id),
    }));
  }

  // ─────────────────────────────────────────────────────────────
  // SAVE / EXPORT / PRINT
  // ─────────────────────────────────────────────────────────────

  async function handleSaveSheet() {
    try {
      setIsSaving(true);
      const isKitchen = activeSheet === 'kitchen_output';
      const sheetPayload = {
        sheetType: activeSheet,
        date: isKitchen ? kitchenData.date : bazarData.date,
        title: isKitchen ? kitchenData.title : bazarData.title,
        rows: isKitchen ? kitchenData.rows : bazarData.rows,
        summary: isKitchen ? kitchenStats : bazarStats,
        meta: {
          shift: isKitchen ? kitchenData.shift : null,
          recordedBy: isKitchen ? kitchenData.recordedBy : user?.name || user?.username,
          hallOfFame: isKitchen ? kitchenData.hallOfFame : null,
          cashDetails: !isKitchen ? bazarData.cashDetails : null,
          sellInventory: !isKitchen ? bazarData.sellInventory : null,
        },
      };

      const res = await dailySheetService.saveSheet(sheetPayload);
      if (res.success) {
        showToast(lang === 'bn' ? 'দৈনিক শিট সিস্টেমে সংরক্ষিত হয়েছে!' : 'Daily sheet saved successfully to system!');
        loadSavedSheetsHistory();
      }
    } catch (err) {
      console.error('Save daily sheet error:', err);
      showToast(lang === 'bn' ? 'সংরক্ষণে ব্যর্থ হয়েছে।' : 'Failed to save daily sheet.', 'error');
    } finally {
      setIsSaving(false);
    }
  }

  function handlePrintSheet() {
    window.print();
  }

  function handleExportCsv() {
    const isKitchen = activeSheet === 'kitchen_output';
    let csvContent = 'data:text/csv;charset=utf-8,';

    if (isKitchen) {
      csvContent += 'CLASSIO - Daily Kitchen Output & Leftovers\r\n';
      csvContent += `Date: ${kitchenData.date}, Shift: ${kitchenData.shift}, Recorded By: ${kitchenData.recordedBy || 'N/A'}\r\n\r\n`;
      csvContent += 'Item,Prepared Quantity,Leftover Quantity,Net Sold,Notes\r\n';
      kitchenData.rows.forEach((r) => {
        const q = Number(r.quantity) || 0;
        const l = Number(r.leftover) || 0;
        const s = Math.max(0, q - l);
        csvContent += `"${r.item}",${q},${l},${s},"${r.notes || ''}"\r\n`;
      });
      csvContent += `\r\nTOTAL OUTPUT,${kitchenStats.totalOutput},TOTAL LEFTOVER,${kitchenStats.totalLeftover},TOTAL SOLD,${kitchenStats.totalSold}\r\n`;
      csvContent += `Matha Nosto Product,"${kitchenData.hallOfFame?.mathaNosto || kitchenStats.suggestedMathaNosto}"\r\n`;
      csvContent += `Ghumonto Product,"${kitchenData.hallOfFame?.ghumonto || kitchenStats.suggestedGhumonto}"\r\n`;
    } else {
      csvContent += 'CLASSIO - BAZAR INVENTORY & SELL SHEET\r\n';
      csvContent += `Date: ${bazarData.date}, Branch: ${bazarData.branch}\r\n\r\n`;
      csvContent += 'Market/Item,Quantity,Today Bill,Previous Due,Total,Paid,Remaining Due,Notes\r\n';
      bazarData.rows.forEach((r) => {
        const tb = Number(r.todayBill) || 0;
        const pd = Number(r.prevDue) || 0;
        const tot = tb + pd;
        const p = Number(r.paid) || 0;
        const rem = Math.max(0, tot - p);
        csvContent += `"${r.market}","${r.qty || ''}",${tb},${pd},${tot},${p},${rem},"${r.notes || ''}"\r\n`;
      });
      csvContent += `TOTALS,,${bazarStats.sumTodayBill},${bazarStats.sumPrevDue},${bazarStats.sumTotal},${bazarStats.sumPaid},${bazarStats.sumRemainingDue}\r\n\r\n`;
      csvContent += 'CASH & SALES SUMMARY\r\n';
      csvContent += `Previous Day Cash,${bazarStats.prevCash}\r\n`;
      csvContent += `Petty Cash,${bazarStats.pettyCash}\r\n`;
      csvContent += `Card Sales,${bazarStats.card}\r\n`;
      csvContent += `bKash Sales,${bazarStats.bkash}\r\n`;
      csvContent += `Cash Sales,${bazarStats.cashSales}\r\n`;
      csvContent += `Total Sales Volume,${bazarStats.salesVolume}\r\n`;
      csvContent += `Total Cash Inflow,${bazarStats.totalCashInflow}\r\n`;
      csvContent += `Total Cash Outflow (Paid),${bazarStats.totalCashOutflow}\r\n`;
      csvContent += `Cash After Expense,${bazarStats.cashAfterExpense}\r\n`;
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `classio_${activeSheet}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(lang === 'bn' ? 'CSV ফাইল ডাউনলোড সম্পন্ন!' : 'CSV file exported successfully!');
  }

  return (
    <div className="min-h-screen bg-surface-pitch text-zinc-100 flex flex-col font-sans selection:bg-brand-primary-500 selection:text-black">
      {/* Top Admin Header */}
      <AdminHeader
        title={lang === 'bn' ? 'দৈনিক শিট OCR ও ক্যালকুলেশন' : 'Daily Sheet OCR & Calculator'}
        subtitle={
          lang === 'bn'
            ? 'কাগজের শিটের ছবি আপলোড দিয়ে OCR স্ক্যান ও স্বয়ংক্রিয় টেবিল হিসাব সম্পন্ন করুন'
            : 'Upload physical paperwork photos, run OCR recognition, and compute daily balances.'
        }
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        {/* ──── TOP BANNER & SHEET SWITCHER ──── */}
        <div className="bg-surface-card border border-surface-elevated rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-brand-primary-500/15 border border-brand-primary-500/30 text-brand-primary-400 flex items-center justify-center shrink-0 shadow-inner">
              <ScanLine className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black text-white tracking-tight">
                  {lang === 'bn' ? 'ক্লাসিও স্মার্ট শিট OCR হাব' : 'Classio Smart Sheet OCR Hub'}
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-brand-primary-500/10 text-brand-primary-400 border border-brand-primary-500/20 text-[10px] font-bold">
                  OCR Engine Active
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                {lang === 'bn'
                  ? 'দৈনিক কিচেন আউটপুট ও বাজার ইনভেন্টরি পেপারের ছবি থেকে অটোমেটিক টেবিল তৈরি'
                  : 'Automated table extraction & calculations for daily physical restaurant sheets'}
              </p>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex items-center gap-2 bg-surface-pitch p-1.5 rounded-xl border border-surface-elevated">
            <button
              onClick={() => setActiveSheet('kitchen_output')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeSheet === 'kitchen_output'
                  ? 'bg-brand-primary-500 text-black shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>{lang === 'bn' ? '১. কিচেন আউটপুট ও অবশিষ্ট' : '1. Kitchen Output & Leftovers'}</span>
            </button>
            <button
              onClick={() => setActiveSheet('bazar_inventory')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeSheet === 'bazar_inventory'
                  ? 'bg-brand-primary-500 text-black shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Coins className="w-4 h-4" />
              <span>{lang === 'bn' ? '২. বাজার ও সেলস ইনভেন্টরি' : '2. Bazar & Sell Inventory'}</span>
            </button>
          </div>
        </div>

        {/* ──── OCR UPLOAD & SCAN CONTROL HUB ──── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

          {/* Upload Dropzone Card */}
          <div className="lg:col-span-8 bg-gradient-to-br from-surface-card via-surface-card to-surface-pitch border border-surface-elevated rounded-2xl p-5 shadow-lg relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <UploadCloud className="w-4 h-4 text-brand-primary-400" />
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  {lang === 'bn' ? 'ছবি আপলোড ও OCR স্ক্যান' : 'Upload Sheet Image & Run OCR'}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {uploadedImagePreview && (
                  <button
                    onClick={() => setShowImagePreview(!showImagePreview)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-elevated text-zinc-300 hover:text-white text-xs font-semibold border border-surface-card transition-all"
                  >
                    {showImagePreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showImagePreview ? (lang === 'bn' ? 'ছবি লুকান' : 'Hide Image') : (lang === 'bn' ? 'মূল ছবি দেখুন' : 'View Image')}</span>
                  </button>
                )}
                <button
                  onClick={handleLoadSampleData}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-brand-primary-500/15 text-brand-primary-400 hover:bg-brand-primary-500/25 text-xs font-bold border border-brand-primary-500/30 transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{lang === 'bn' ? 'ডেমো ডেটা ফিল' : 'Fill Sample Data'}</span>
                </button>
              </div>
            </div>

            {/* Dropzone container */}
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files?.[0]) handleImageFile(e.dataTransfer.files[0]);
              }}
              className={`border-2 border-dashed rounded-xl p-6 sm:p-8 text-center cursor-pointer transition-all ${
                isScanning
                  ? 'border-brand-primary-500 bg-brand-primary-500/5'
                  : 'border-surface-elevated hover:border-brand-primary-500/60 bg-surface-pitch/60 hover:bg-surface-pitch'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) handleImageFile(e.target.files[0]);
                }}
              />

              {isScanning ? (
                <div className="space-y-3 py-2">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-brand-primary-500/20 text-brand-primary-400 flex items-center justify-center animate-spin">
                    <RefreshCw className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-white">{scanStatusText || 'Scanning image document...'}</p>
                    <p className="text-xs text-zinc-400">Tesseract OCR neural character extraction ({scanProgress}%)</p>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full max-w-md mx-auto bg-surface-card rounded-full h-2 overflow-hidden border border-surface-elevated">
                    <div
                      className="bg-brand-primary-500 h-full transition-all duration-300"
                      style={{ width: `${scanProgress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-surface-elevated text-zinc-400 flex items-center justify-center">
                    <UploadCloud className="w-6 h-6 text-brand-primary-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">
                      {lang === 'bn' ? 'ছবি এখানে ড্র্যাগ করুন অথবা ক্লিক করে সিলেক্ট করুন' : 'Click to upload or drag & drop sheet photo'}
                    </p>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {lang === 'bn'
                        ? 'স্মার্টফোন ক্যামেরা দিয়ে তোলা ছবি অথবা স্ক্যান কপি সাপোর্ট করে (PNG, JPG)'
                        : 'Supports mobile camera snapshots or scanner images (PNG, JPG)'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Template Fast Loaders */}
            <div className="mt-4 pt-3 border-t border-surface-elevated flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-zinc-400 font-medium">
                {lang === 'bn' ? 'নির্দিষ্ট টেমপ্লেট দিয়ে দ্রুত টেস্ট করুন:' : 'Quick test with source templates:'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => loadTemplateImage('/images/templates/daily_kitchen_output.png', 'kitchen_output')}
                  className="px-2.5 py-1 rounded-lg bg-surface-elevated hover:bg-surface-card text-zinc-300 hover:text-white border border-surface-card text-[11px] font-semibold transition-all inline-flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-400" />
                  <span>Kitchen Output Sheet</span>
                </button>
                <button
                  onClick={() => loadTemplateImage('/images/templates/classio_bazar_inventory.png', 'bazar_inventory')}
                  className="px-2.5 py-1 rounded-lg bg-surface-elevated hover:bg-surface-card text-zinc-300 hover:text-white border border-surface-card text-[11px] font-semibold transition-all inline-flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Bazar Inventory Sheet</span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Actions & Status Card */}
          <div className="lg:col-span-4 bg-surface-card border border-surface-elevated rounded-2xl p-5 shadow-lg flex flex-col justify-between space-y-4">
            <div>
              <h3 className="text-xs font-black text-zinc-400 uppercase tracking-wider mb-3">
                {lang === 'bn' ? 'শিট অ্যাকশন ও কন্ট্রোল' : 'Sheet Actions & Tools'}
              </h3>
              <div className="space-y-2">
                <button
                  onClick={handleSaveSheet}
                  disabled={isSaving}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-brand-primary-500 hover:bg-brand-primary-400 text-black font-extrabold text-xs transition-all shadow-md disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Saving...' : (lang === 'bn' ? 'সিস্টেমে সেভ করুন' : 'Save Sheet to Database')}</span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleExportCsv}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-surface-elevated hover:bg-surface-pitch text-zinc-200 hover:text-white text-xs font-bold border border-surface-card transition-all"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    <span>CSV Export</span>
                  </button>
                  <button
                    onClick={handlePrintSheet}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-surface-elevated hover:bg-surface-pitch text-zinc-200 hover:text-white text-xs font-bold border border-surface-card transition-all"
                  >
                    <Printer className="w-3.5 h-3.5 text-blue-400" />
                    <span>Print Sheet</span>
                  </button>
                </div>
                <button
                  onClick={handleResetSheet}
                  className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-surface-elevated hover:bg-rose-500/10 text-zinc-400 hover:text-rose-400 text-xs font-semibold border border-surface-card transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{lang === 'bn' ? 'ফাঁকা টেমপ্লেট রিসেট' : 'Reset to Blank Form'}</span>
                </button>
              </div>
            </div>

            {/* Confidence & Detection Status */}
            <div className="pt-3 border-t border-surface-elevated space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">{lang === 'bn' ? 'OCR শনাক্তকরণ রেটিং:' : 'OCR Recognition:'}</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {ocrConfidence ? `${ocrConfidence}% Accurate` : 'Ready to Scan'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">{lang === 'bn' ? 'সংরক্ষিত হিস্ট্রি:' : 'Saved Records:'}</span>
                <button
                  onClick={() => setShowHistoryModal(true)}
                  className="text-brand-primary-400 hover:underline font-bold inline-flex items-center gap-1"
                >
                  <History className="w-3.5 h-3.5" />
                  <span>{savedSheets.length} {lang === 'bn' ? 'টি শিট' : 'Sheets'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ──── OPTIONAL SIDE-BY-SIDE IMAGE PREVIEW MODAL / PANEL ──── */}
        {showImagePreview && uploadedImagePreview && (
          <div className="bg-surface-card border border-brand-primary-500/30 rounded-2xl p-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-surface-elevated mb-3">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-brand-primary-400" />
                <h4 className="text-xs font-black text-white uppercase tracking-wider">
                  {lang === 'bn' ? 'আপলোডকৃত মূল কাগজের শিটের রেফারেন্স ছবি' : 'Uploaded Source Paperwork Reference'}
                </h4>
              </div>
              <button
                onClick={() => setShowImagePreview(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-surface-elevated"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-96 overflow-auto rounded-xl bg-surface-pitch p-2 flex justify-center border border-surface-elevated">
              <img
                src={uploadedImagePreview}
                alt="Source Paperwork"
                className="max-h-88 object-contain rounded-lg shadow-md"
              />
            </div>
          </div>
        )}

        {/* ──── ACTIVE SHEET 1: DAILY KITCHEN OUTPUT & LEFTOVERS ──── */}
        {activeSheet === 'kitchen_output' && (
          <div className="space-y-6">

            {/* Sheet Metadata & Summary KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-2xl bg-surface-card border border-surface-elevated shadow-sm">
                <span className="text-[11px] font-bold text-zinc-400 block mb-1 uppercase tracking-wider">
                  {lang === 'bn' ? 'মোট তৈরি (Output)' : 'Total Prepared'}
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-white tracking-tight">{kitchenStats.totalOutput}</span>
                  <span className="text-xs text-zinc-400">{lang === 'bn' ? 'প্লেট/পিস' : 'portions'}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-surface-card border border-surface-elevated shadow-sm">
                <span className="text-[11px] font-bold text-amber-400 block mb-1 uppercase tracking-wider">
                  {lang === 'bn' ? 'অবশিষ্ট খাবার (Leftover)' : 'Total Leftovers'}
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-amber-300 tracking-tight">{kitchenStats.totalLeftover}</span>
                  <span className="text-xs text-zinc-400">({kitchenStats.leftoverRate}%)</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-surface-card border border-surface-elevated shadow-sm">
                <span className="text-[11px] font-bold text-emerald-400 block mb-1 uppercase tracking-wider">
                  {lang === 'bn' ? 'মোট বিক্রিত / পরিবেশিত' : 'Net Sold / Served'}
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-emerald-400 tracking-tight">{kitchenStats.totalSold}</span>
                  <span className="text-xs text-zinc-400">{lang === 'bn' ? 'অংশ' : 'portions'}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-surface-card border border-surface-elevated shadow-sm">
                <span className="text-[11px] font-bold text-zinc-400 block mb-1 uppercase tracking-wider">
                  {lang === 'bn' ? 'শিফট ও তারিখ' : 'Date & Shift'}
                </span>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-brand-primary-400" />
                  <input
                    type="date"
                    value={kitchenData.date}
                    onChange={(e) => setKitchenData({ ...kitchenData, date: e.target.value })}
                    className="bg-transparent text-white border-0 text-xs font-bold focus:ring-0 p-0"
                  />
                </div>
                <div className="text-[10px] text-zinc-400 mt-1 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{kitchenData.shift || 'Full Day Shift'}</span>
                </div>
              </div>
            </div>

            {/* Main Kitchen Output Table */}
            <div className="bg-surface-card border border-surface-elevated rounded-2xl shadow-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-surface-elevated flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-card/60">
                <div className="flex items-center gap-2.5">
                  <FileSpreadsheet className="w-5 h-5 text-brand-primary-400" />
                  <div>
                    <h2 className="text-sm font-black text-white uppercase tracking-wider">
                      CLASSIO — Daily Kitchen Output & Leftovers
                    </h2>
                    <p className="text-[11px] text-zinc-400">
                      {lang === 'bn'
                        ? 'প্রতিটি আইটেমের তৈরি পরিমাণ ও অবশিষ্ট লিখে নেট বিক্রয় স্বয়ংক্রিয়ভাবে বের করুন'
                        : 'Input prepared and leftover quantities to automatically track daily consumption.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 bg-surface-pitch px-2.5 py-1.5 rounded-xl border border-surface-elevated text-xs">
                    <User className="w-3.5 h-3.5 text-zinc-400" />
                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'শেফের নাম / রেকর্ডকারী' : 'Chef / Recorded By'}
                      value={kitchenData.recordedBy}
                      onChange={(e) => setKitchenData({ ...kitchenData, recordedBy: e.target.value })}
                      className="bg-transparent border-0 text-xs text-white placeholder:text-zinc-600 focus:ring-0 p-0 w-36"
                    />
                  </div>
                  <button
                    onClick={addKitchenRow}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-surface-elevated hover:bg-surface-pitch text-brand-primary-400 text-xs font-bold border border-surface-card transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{lang === 'bn' ? 'আইটেম যোগ' : 'Add Item'}</span>
                  </button>
                </div>
              </div>

              {/* Table Container */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface-pitch/90 text-zinc-400 font-bold border-b border-surface-elevated uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-3 px-4 w-12 text-center">#</th>
                      <th className="py-3 px-4 min-w-[200px]">{lang === 'bn' ? 'খাবারের নাম (Item)' : 'Item'}</th>
                      <th className="py-3 px-4 w-32 text-right">{lang === 'bn' ? 'তৈরি (Quantity)' : 'Prepared Qty'}</th>
                      <th className="py-3 px-4 w-32 text-right">{lang === 'bn' ? 'অবশিষ্ট (Leftovers)' : 'Leftover Qty'}</th>
                      <th className="py-3 px-4 w-28 text-right">{lang === 'bn' ? 'বিক্রিত (Net Sold)' : 'Net Sold'}</th>
                      <th className="py-3 px-4 min-w-[220px]">{lang === 'bn' ? 'মন্তব্য (Notes / Details)' : 'Notes / Details'}</th>
                      <th className="py-3 px-3 w-10 text-center"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-elevated/60 font-medium">
                    {kitchenData.rows.map((row, idx) => {
                      const q = Number(row.quantity) || 0;
                      const l = Number(row.leftover) || 0;
                      const s = Math.max(0, q - l);
                      const isMathaNosto = (kitchenData.hallOfFame?.mathaNosto || kitchenStats.suggestedMathaNosto) === row.item;
                      const isGhumonto = (kitchenData.hallOfFame?.ghumonto || kitchenStats.suggestedGhumonto) === row.item;

                      return (
                        <tr
                          key={row.id}
                          className={`hover:bg-surface-elevated/40 transition-colors ${
                            isMathaNosto ? 'bg-brand-primary-500/5' : isGhumonto ? 'bg-amber-500/5' : ''
                          }`}
                        >
                          <td className="py-2.5 px-4 text-center text-zinc-500 font-mono text-[11px]">{idx + 1}</td>
                          <td className="py-2.5 px-4">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={row.item}
                                onChange={(e) => updateKitchenRow(row.id, 'item', e.target.value)}
                                className="bg-transparent border-0 text-white font-bold text-xs focus:ring-0 p-0 w-full"
                                placeholder="Item name"
                              />
                              {isMathaNosto && (
                                <span className="px-1.5 py-0.5 rounded bg-brand-primary-500/20 text-brand-primary-400 text-[10px] font-black shrink-0 flex items-center gap-0.5">
                                  <Flame className="w-3 h-3 text-brand-primary-400" />
                                  <span>মাথা নষ্ট</span>
                                </span>
                              )}
                              {isGhumonto && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-black shrink-0 flex items-center gap-0.5">
                                  <Sparkles className="w-3 h-3 text-amber-400" />
                                  <span>ঘুমন্ত</span>
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            <input
                              type="number"
                              min="0"
                              placeholder="0"
                              value={row.quantity}
                              onChange={(e) => updateKitchenRow(row.id, 'quantity', e.target.value)}
                              className="w-24 bg-surface-pitch border border-surface-elevated rounded-lg px-2.5 py-1 text-right text-xs text-white font-bold focus:border-brand-primary-500"
                            />
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            <input
                              type="number"
                              min="0"
                              placeholder="0"
                              value={row.leftover}
                              onChange={(e) => updateKitchenRow(row.id, 'leftover', e.target.value)}
                              className="w-24 bg-surface-pitch border border-surface-elevated rounded-lg px-2.5 py-1 text-right text-xs text-amber-300 font-bold focus:border-amber-400"
                            />
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            <span className="font-extrabold text-emerald-400 font-mono text-xs">
                              {q > 0 ? s : '—'}
                            </span>
                          </td>
                          <td className="py-2.5 px-4">
                            <input
                              type="text"
                              value={row.notes}
                              onChange={(e) => updateKitchenRow(row.id, 'notes', e.target.value)}
                              placeholder={lang === 'bn' ? 'নোট লিখুন...' : 'Notes / shift details...'}
                              className="w-full bg-surface-pitch/60 border border-surface-elevated/60 rounded-lg px-2.5 py-1 text-xs text-zinc-300 placeholder:text-zinc-600 focus:border-brand-primary-500"
                            />
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <button
                              onClick={() => deleteKitchenRow(row.id)}
                              className="p-1 rounded text-zinc-500 hover:text-rose-400 transition-colors"
                              title="Delete row"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  {/* Totals Row */}
                  <tfoot className="bg-surface-pitch font-extrabold text-white border-t-2 border-surface-elevated">
                    <tr>
                      <td colSpan={2} className="py-3 px-4 text-right uppercase tracking-wider text-xs">
                        {lang === 'bn' ? 'সর্বমোট যোগফল (TOTALS):' : 'TOTAL QUANTITIES:'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-sm text-brand-primary-400">
                        {kitchenStats.totalOutput}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-sm text-amber-400">
                        {kitchenStats.totalLeftover}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-sm text-emerald-400">
                        {kitchenStats.totalSold}
                      </td>
                      <td colSpan={2} className="py-3 px-4 text-zinc-400 text-[11px] font-normal">
                        {lang === 'bn' ? 'স্বয়ংক্রিয় মোট হিসাব সম্পন্ন' : 'Auto-calculated totals'}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Hall of Fame: Weird & Sleepy Products Section */}
            <div className="bg-gradient-to-r from-surface-card via-surface-card to-surface-pitch border-2 border-brand-primary-500/30 rounded-2xl p-5 shadow-xl">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-brand-primary-400" />
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  Hall of Fame: Weird & Sleepy Products
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Matha Nosto Card */}
                <div className="p-4 rounded-xl bg-surface-pitch border border-brand-primary-500/40 relative overflow-hidden">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5 text-brand-primary-400 font-black text-xs uppercase tracking-wider">
                      <Flame className="w-4 h-4 text-brand-primary-500" />
                      <span>{lang === 'bn' ? 'মাথা নষ্ট প্রোডাক্ট (Matha Nosto)' : 'Matha Nosto Product (Top Seller)'}</span>
                    </div>
                    <span className="text-[10px] text-zinc-400">
                      {lang === 'bn' ? 'সবচেয়ে বেশি বিক্রিত' : 'Highest demand item'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={kitchenData.hallOfFame?.mathaNosto || kitchenStats.suggestedMathaNosto}
                      onChange={(e) =>
                        setKitchenData({
                          ...kitchenData,
                          hallOfFame: { ...kitchenData.hallOfFame, mathaNosto: e.target.value },
                        })
                      }
                      placeholder="e.g. Burger / Chicken Tehari"
                      className="w-full bg-surface-card border border-brand-primary-500/50 rounded-xl px-3 py-2 text-sm text-white font-extrabold focus:ring-1 focus:ring-brand-primary-500"
                    />
                  </div>
                  <p className="text-[10px] text-zinc-400 mt-1.5">
                    {lang === 'bn' ? 'সিস্টেমের পরামর্শ:' : 'Auto suggestion based on net sales:'}{' '}
                    <strong className="text-brand-primary-400 font-bold">{kitchenStats.suggestedMathaNosto}</strong>
                  </p>
                </div>

                {/* Ghumonto Product Card */}
                <div className="p-4 rounded-xl bg-surface-pitch border border-amber-500/40 relative overflow-hidden">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5 text-amber-400 font-black text-xs uppercase tracking-wider">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>{lang === 'bn' ? 'ঘুমন্ত প্রোডাক্ট (Ghumonto Product)' : 'Ghumonto Product (Sleepy)'}</span>
                    </div>
                    <span className="text-[10px] text-zinc-400">
                      {lang === 'bn' ? 'সবচেয়ে কম বিক্রিত / বেশি অবশিষ্ট' : 'Slow moving / high leftover'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={kitchenData.hallOfFame?.ghumonto || kitchenStats.suggestedGhumonto}
                      onChange={(e) =>
                        setKitchenData({
                          ...kitchenData,
                          hallOfFame: { ...kitchenData.hallOfFame, ghumonto: e.target.value },
                        })
                      }
                      placeholder="e.g. Mexican Chicken"
                      className="w-full bg-surface-card border border-amber-500/50 rounded-xl px-3 py-2 text-sm text-white font-extrabold focus:ring-1 focus:ring-amber-500"
                    />
                  </div>
                  <p className="text-[10px] text-zinc-400 mt-1.5">
                    {lang === 'bn' ? 'সিস্টেমের পরামর্শ:' : 'Auto suggestion based on low movement:'}{' '}
                    <strong className="text-amber-400 font-bold">{kitchenStats.suggestedGhumonto}</strong>
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ──── ACTIVE SHEET 2: CLASSIO BAZAR INVENTORY & SELL SHEET ──── */}
        {activeSheet === 'bazar_inventory' && (
          <div className="space-y-6">

            {/* Bazar Top Financial KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-2xl bg-surface-card border border-surface-elevated shadow-sm">
                <span className="text-[11px] font-bold text-zinc-400 block mb-1 uppercase tracking-wider">
                  {lang === 'bn' ? 'মোট বিক্রয় ভলিউম (Sales Volume)' : 'Total Sales Volume'}
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-brand-primary-400 tracking-tight">
                    ৳ {bazarStats.salesVolume.toLocaleString()}
                  </span>
                </div>
                <span className="text-[10px] text-zinc-400 mt-1 block">
                  Card: ৳{bazarStats.card} • bKash: ৳{bazarStats.bkash} • Cash: ৳{bazarStats.cashSales}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-surface-card border border-surface-elevated shadow-sm">
                <span className="text-[11px] font-bold text-rose-400 block mb-1 uppercase tracking-wider">
                  {lang === 'bn' ? 'বাজার ও খরচ পরিশোধ (Paid Out)' : 'Total Bazar Paid'}
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-rose-400 tracking-tight">
                    ৳ {bazarStats.sumPaid.toLocaleString()}
                  </span>
                </div>
                <span className="text-[10px] text-zinc-400 mt-1 block">
                  {lang === 'bn' ? 'আজকের বিল:' : 'Today Bill:'} ৳{bazarStats.sumTodayBill.toLocaleString()}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-surface-card border border-surface-elevated shadow-sm">
                <span className="text-[11px] font-bold text-amber-400 block mb-1 uppercase tracking-wider">
                  {lang === 'bn' ? 'অবশিষ্ট বকেয়া (Remaining Due)' : 'Remaining Dues'}
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-amber-300 tracking-tight">
                    ৳ {bazarStats.sumRemainingDue.toLocaleString()}
                  </span>
                </div>
                <span className="text-[10px] text-zinc-400 mt-1 block">
                  {lang === 'bn' ? 'পূর্বের বকেয়া সহ মোট দেনা' : 'Unsettled supplier balance'}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/15 via-surface-card to-surface-card border-2 border-emerald-500/40 shadow-sm">
                <span className="text-[11px] font-bold text-emerald-400 block mb-1 uppercase tracking-wider">
                  {lang === 'bn' ? 'ক্লোজিং ক্যাশ (Cash After Expense)' : 'Cash After Expense'}
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-emerald-300 tracking-tight">
                    ৳ {bazarStats.cashAfterExpense.toLocaleString()}
                  </span>
                </div>
                <span className="text-[10px] text-zinc-400 mt-1 block">
                  {lang === 'bn' ? 'ক্যাশ ইন হ্যান্ড অবশিষ্ট ব্যালেন্স' : 'Net cash closing in hand'}
                </span>
              </div>
            </div>

            {/* Bazar Inventory Table */}
            <div className="bg-surface-card border border-surface-elevated rounded-2xl shadow-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-surface-elevated flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-card/60">
                <div className="flex items-center gap-2.5">
                  <Coins className="w-5 h-5 text-brand-primary-400" />
                  <div>
                    <h2 className="text-sm font-black text-white uppercase tracking-wider">
                      CLASSIO — BAZAR INVENTORY
                    </h2>
                    <p className="text-[11px] text-zinc-400">
                      {lang === 'bn'
                        ? 'প্রতিদিনের বাজার, সরবরাহকারী খরচ ও বকেয়া হিসাব শিট (Daffodil Smart City Branch)'
                        : 'Daily market purchases, vendor dues, and expense ledger.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-surface-pitch px-3 py-1.5 rounded-xl border border-surface-elevated text-xs font-bold text-white">
                    <Calendar className="w-3.5 h-3.5 text-brand-primary-400" />
                    <input
                      type="date"
                      value={bazarData.date}
                      onChange={(e) => setBazarData({ ...bazarData, date: e.target.value })}
                      className="bg-transparent border-0 text-white text-xs font-bold p-0 focus:ring-0"
                    />
                  </div>
                  <button
                    onClick={addBazarRow}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-surface-elevated hover:bg-surface-pitch text-brand-primary-400 text-xs font-bold border border-surface-card transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{lang === 'bn' ? 'খরচের লাইন যোগ' : 'Add Bazar Item'}</span>
                  </button>
                </div>
              </div>

              {/* Bazar Data Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface-pitch/90 text-zinc-400 font-bold border-b border-surface-elevated uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-3 px-3 w-10 text-center">#</th>
                      <th className="py-3 px-4 min-w-[170px]">{lang === 'bn' ? 'মার্কেট / আইটেম (Market)' : 'Market / Item'}</th>
                      <th className="py-3 px-3 w-24">{lang === 'bn' ? 'পরিমাণ (Qty)' : 'Quantity'}</th>
                      <th className="py-3 px-3 w-28 text-right">{lang === 'bn' ? 'আজকের বিল (Today\'s Bill)' : 'Today\'s Bill'}</th>
                      <th className="py-3 px-3 w-28 text-right">{lang === 'bn' ? 'পূর্বের বকেয়া (Prev Due)' : 'Previous Due'}</th>
                      <th className="py-3 px-3 w-24 text-right">{lang === 'bn' ? 'মোট (Total)' : 'Total'}</th>
                      <th className="py-3 px-3 w-28 text-right">{lang === 'bn' ? 'পরিশোধ (Paid)' : 'Paid (Cash)'}</th>
                      <th className="py-3 px-3 w-28 text-right">{lang === 'bn' ? 'বাকি (Remaining Due)' : 'Remaining Due'}</th>
                      <th className="py-3 px-3 w-10 text-center"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-elevated/60 font-medium">
                    {bazarData.rows.map((row, idx) => {
                      const tb = Number(row.todayBill) || 0;
                      const pd = Number(row.prevDue) || 0;
                      const tot = tb + pd;
                      const p = Number(row.paid) || 0;
                      const rem = Math.max(0, tot - p);

                      return (
                        <tr key={row.id} className="hover:bg-surface-elevated/40 transition-colors">
                          <td className="py-2.5 px-3 text-center text-zinc-500 font-mono text-[11px]">{idx + 1}</td>
                          <td className="py-2.5 px-4">
                            <input
                              type="text"
                              value={row.market}
                              onChange={(e) => updateBazarRow(row.id, 'market', e.target.value)}
                              className="bg-transparent border-0 text-white font-bold text-xs focus:ring-0 p-0 w-full"
                              placeholder="Market/Item name"
                            />
                          </td>
                          <td className="py-2.5 px-3">
                            <input
                              type="text"
                              value={row.qty}
                              onChange={(e) => updateBazarRow(row.id, 'qty', e.target.value)}
                              placeholder="e.g. 10 kg"
                              className="w-full bg-surface-pitch border border-surface-elevated rounded-lg px-2 py-1 text-xs text-zinc-300 focus:border-brand-primary-500"
                            />
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <input
                              type="number"
                              min="0"
                              placeholder="0"
                              value={row.todayBill}
                              onChange={(e) => updateBazarRow(row.id, 'todayBill', e.target.value)}
                              className="w-24 bg-surface-pitch border border-surface-elevated rounded-lg px-2 py-1 text-right text-xs text-white font-bold focus:border-brand-primary-500"
                            />
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <input
                              type="number"
                              min="0"
                              placeholder="0"
                              value={row.prevDue}
                              onChange={(e) => updateBazarRow(row.id, 'prevDue', e.target.value)}
                              className="w-24 bg-surface-pitch border border-surface-elevated rounded-lg px-2 py-1 text-right text-xs text-amber-300 font-bold focus:border-amber-400"
                            />
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <span className="font-extrabold text-zinc-200 font-mono text-xs">
                              {tot > 0 ? `৳ ${tot.toLocaleString()}` : '—'}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <input
                              type="number"
                              min="0"
                              placeholder="0"
                              value={row.paid}
                              onChange={(e) => updateBazarRow(row.id, 'paid', e.target.value)}
                              className="w-24 bg-surface-pitch border border-surface-elevated rounded-lg px-2 py-1 text-right text-xs text-rose-300 font-bold focus:border-rose-400"
                            />
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <span className={`font-extrabold font-mono text-xs ${rem > 0 ? 'text-amber-400' : 'text-zinc-500'}`}>
                              {rem > 0 ? `৳ ${rem.toLocaleString()}` : '৳ 0'}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <button
                              onClick={() => deleteBazarRow(row.id)}
                              className="p-1 rounded text-zinc-500 hover:text-rose-400 transition-colors"
                              title="Delete row"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  {/* Totals Row */}
                  <tfoot className="bg-surface-pitch font-extrabold text-white border-t-2 border-surface-elevated">
                    <tr>
                      <td colSpan={3} className="py-3 px-4 text-right uppercase tracking-wider text-xs">
                        {lang === 'bn' ? 'মোট যোগফল (TOTALS):' : 'TOTALS:'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-sm text-white">
                        ৳ {bazarStats.sumTodayBill.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-sm text-amber-400">
                        ৳ {bazarStats.sumPrevDue.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-sm text-zinc-300">
                        ৳ {bazarStats.sumTotal.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-sm text-rose-400">
                        ৳ {bazarStats.sumPaid.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-sm text-amber-300">
                        ৳ {bazarStats.sumRemainingDue.toLocaleString()}
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Bottom Dual Grid: Cash Details & Sell Inventory */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {/* Table 2: Cash Details */}
              <div className="bg-surface-card border border-surface-elevated rounded-2xl p-5 shadow-lg space-y-4">
                <div className="flex items-center gap-2 border-b border-surface-elevated pb-3">
                  <Coins className="w-4 h-4 text-brand-primary-400" />
                  <h3 className="text-xs font-black text-white uppercase tracking-wider">
                    {lang === 'bn' ? 'ক্যাশ বিবরণী (Opening & Petty Cash)' : 'Cash In Hand Details'}
                  </h3>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-surface-pitch border border-surface-elevated">
                    <span className="text-xs font-semibold text-zinc-300">
                      {lang === 'bn' ? 'গতকালকের ক্যাশ (Previous Day Cash):' : 'Previous Day Cash:'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-zinc-500">৳</span>
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={bazarData.cashDetails?.previousDayCash}
                        onChange={(e) =>
                          setBazarData({
                            ...bazarData,
                            cashDetails: { ...bazarData.cashDetails, previousDayCash: e.target.value },
                          })
                        }
                        className="w-32 bg-surface-card border border-surface-elevated rounded-lg px-2.5 py-1 text-right text-xs text-white font-bold"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-surface-pitch border border-surface-elevated">
                    <span className="text-xs font-semibold text-zinc-300">
                      {lang === 'bn' ? 'পেটি ক্যাশ (Petty Cash Reserve):' : 'Petty Cash:'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-zinc-500">৳</span>
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={bazarData.cashDetails?.pettyCash}
                        onChange={(e) =>
                          setBazarData({
                            ...bazarData,
                            cashDetails: { ...bazarData.cashDetails, pettyCash: e.target.value },
                          })
                        }
                        className="w-32 bg-surface-card border border-surface-elevated rounded-lg px-2.5 py-1 text-right text-xs text-white font-bold"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Table 3: SELL INVENTORY */}
              <div className="bg-surface-card border border-surface-elevated rounded-2xl p-5 shadow-lg space-y-4">
                <div className="flex items-center gap-2 border-b border-surface-elevated pb-3">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-xs font-black text-white uppercase tracking-wider">
                    SELL INVENTORY (Daily Sales Collection)
                  </h3>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface-pitch border border-surface-elevated">
                    <span className="text-xs font-semibold text-zinc-300">1. Card Sales:</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-zinc-500">৳</span>
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={bazarData.sellInventory?.card}
                        onChange={(e) =>
                          setBazarData({
                            ...bazarData,
                            sellInventory: { ...bazarData.sellInventory, card: e.target.value },
                          })
                        }
                        className="w-32 bg-surface-card border border-surface-elevated rounded-lg px-2.5 py-1 text-right text-xs text-blue-300 font-bold"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface-pitch border border-surface-elevated">
                    <span className="text-xs font-semibold text-zinc-300">2. bKash Sales:</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-zinc-500">৳</span>
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={bazarData.sellInventory?.bkash}
                        onChange={(e) =>
                          setBazarData({
                            ...bazarData,
                            sellInventory: { ...bazarData.sellInventory, bkash: e.target.value },
                          })
                        }
                        className="w-32 bg-surface-card border border-surface-elevated rounded-lg px-2.5 py-1 text-right text-xs text-pink-300 font-bold"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface-pitch border border-surface-elevated">
                    <span className="text-xs font-semibold text-zinc-300">3. Cash Sales:</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-zinc-500">৳</span>
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={bazarData.sellInventory?.cash}
                        onChange={(e) =>
                          setBazarData({
                            ...bazarData,
                            sellInventory: { ...bazarData.sellInventory, cash: e.target.value },
                          })
                        }
                        className="w-32 bg-surface-card border border-surface-elevated rounded-lg px-2.5 py-1 text-right text-xs text-emerald-300 font-bold"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Financial Reconciliation Bar */}
            <div className="bg-surface-pitch border-2 border-surface-elevated rounded-2xl p-5 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">
                  {lang === 'bn' ? 'দৈনিক ক্যাশ হিসাবের ফর্মুলা:' : 'Daily Cash Closing Formula:'}
                </span>
                <p className="text-xs text-zinc-300">
                  <strong className="text-white">Cash After Expense</strong> = (Previous Day Cash + Petty Cash + Cash Sales + Cash Received) − Total Paid Out
                </p>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-right">
                  <span className="text-[10px] text-zinc-400 block uppercase font-bold">{lang === 'bn' ? 'মোট বিক্রয়' : 'Sales Volume'}</span>
                  <span className="text-base font-black text-brand-primary-400 font-mono">৳ {bazarStats.salesVolume.toLocaleString()}</span>
                </div>
                <div className="w-px h-8 bg-surface-elevated"></div>
                <div className="text-right">
                  <span className="text-[10px] text-zinc-400 block uppercase font-bold">{lang === 'bn' ? 'ক্লোজিং ক্যাশ' : 'Cash After Expense'}</span>
                  <span className="text-lg font-black text-emerald-400 font-mono">৳ {bazarStats.cashAfterExpense.toLocaleString()}</span>
                </div>
              </div>
            </div>

          </div>
        )}

      </main>

      {/* ──── HISTORY MODAL ──── */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-card border border-surface-elevated rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
            <div className="p-4 border-b border-surface-elevated flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-brand-primary-400" />
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  {lang === 'bn' ? 'সংরক্ষিত দৈনিক শিটের তালিকা' : 'Saved Daily Sheets History'}
                </h3>
              </div>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-surface-elevated"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1 divide-y divide-surface-elevated">
              {isLoadingHistory ? (
                <div className="py-8 text-center text-xs text-zinc-400">Loading sheets history...</div>
              ) : savedSheets.length === 0 ? (
                <div className="py-8 text-center text-xs text-zinc-500">
                  {lang === 'bn' ? 'এখনও কোনো শিট সংরক্ষণ করা হয়নি।' : 'No saved daily sheets yet.'}
                </div>
              ) : (
                savedSheets.map((sheet) => (
                  <div key={sheet.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{sheet.title}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-surface-elevated text-zinc-300">
                          {sheet.sheetType === 'kitchen_output' ? 'Kitchen' : 'Bazar'}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        Date: {sheet.date} • Created by: {sheet.meta?.createdBy || 'Staff'} • {sheet.rows?.length || 0} rows
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          if (sheet.sheetType === 'kitchen_output') {
                            setKitchenData(sheet);
                            setActiveSheet('kitchen_output');
                          } else {
                            setBazarData(sheet);
                            setActiveSheet('bazar_inventory');
                          }
                          setShowHistoryModal(false);
                          showToast(lang === 'bn' ? 'শিট লোড করা হয়েছে।' : 'Sheet loaded from history.');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-brand-primary-500/15 hover:bg-brand-primary-500/25 text-brand-primary-400 text-xs font-bold border border-brand-primary-500/30"
                      >
                        {lang === 'bn' ? 'লোড করুন' : 'Load'}
                      </button>
                      <button
                        onClick={async () => {
                          if (window.confirm('Delete this sheet record?')) {
                            await dailySheetService.deleteSheet(sheet.id);
                            loadSavedSheetsHistory();
                            showToast(lang === 'bn' ? 'শিট মোছা হয়েছে।' : 'Sheet deleted.');
                          }
                        }}
                        className="p-1 rounded-lg text-zinc-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ──── TOAST NOTIFICATION ──── */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-card border border-brand-primary-500 text-white shadow-2xl text-xs font-bold animate-bounce">
          {toastMessage.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-400" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-brand-primary-400" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

    </div>
  );
}
