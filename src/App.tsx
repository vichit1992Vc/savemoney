import React, { useState, useEffect, useMemo } from 'react';
import { Transaction, Member, MonthSummary } from './types';
import { parseInitialCSV } from './data/initialData';
import MetricCard from './components/MetricCard';
import MonthlyCharts from './components/MonthlyCharts';
import TransactionForm from './components/TransactionForm';
import TransactionTable from './components/TransactionTable';
import DividendCalculator from './components/DividendCalculator';
import MemberNotifications from './components/MemberNotifications';
import GoogleSheetsSync from './components/GoogleSheetsSync';
import { 
  PiggyBank, 
  HandCoins, 
  Coins, 
  Users, 
  Calendar, 
  LayoutDashboard, 
  FileSpreadsheet, 
  Award, 
  BellRing, 
  Layers, 
  X,
  PlusCircle,
  HelpCircle,
  Undo2,
  Moon,
  Sun,
  Sparkles
} from 'lucide-react';

const LOCAL_STORAGE_KEY = 'community_savings_transactions_v2';

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'transactions' | 'dividends' | 'notifications'>('dashboard');
  
  // Date filter states
  const [selectedMonth, setSelectedMonth] = useState<string>('all'); // format: 'MM/YYYY' or 'all'
  
  // Form states
  const [showForm, setShowForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // App Theme state (respecting user device or toggleable)
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Load transactions on mount
  useEffect(() => {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (stored) {
      try {
        setTransactions(JSON.parse(stored));
      } catch (err) {
        console.error("Error parsing localstorage data, falling back to original CSV", err);
        setTransactions(parseInitialCSV());
      }
    } else {
      setTransactions(parseInitialCSV());
    }
  }, []);

  // Sync to localstorage
  const saveTransactions = (newTxList: Transaction[]) => {
    setTransactions(newTxList);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newTxList));
  };

  // Toggle Dark Theme
  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Add or edit transaction action
  const handleSaveTransaction = (formData: Partial<Transaction>) => {
    if (formData.id) {
      // Edit mode
      const updated = transactions.map(t => t.id === formData.id ? { ...t, ...formData } as Transaction : t);
      saveTransactions(updated);
    } else {
      // New mode
      const newTx: Transaction = {
        id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        timestamp: new Date().toLocaleString('en-GB'),
        date: formData.date || '',
        day: formData.day || 1,
        month: formData.month || 10,
        year: formData.year || 2022,
        memberName: formData.memberName || '',
        savings: formData.savings || 0,
        loanIssued: formData.loanIssued || 0,
        interestPaid: formData.interestPaid || 0,
        loanRepaid: formData.loanRepaid || 0,
        note: formData.note || '',
      };
      saveTransactions([newTx, ...transactions]);
    }
  };

  // Delete transaction action
  const handleDeleteTransaction = (id: string) => {
    const filtered = transactions.filter(t => t.id !== id);
    saveTransactions(filtered);
  };

  // Paste raw CSV loader action
  const handleImportCSVData = (rawCSVString: string) => {
    const lines = rawCSVString.trim().split('\n');
    if (lines.length <= 1) return;

    const list: Transaction[] = [];
    const parseNum = (val: string): number => {
      if (!val) return 0;
      const num = Number(val.replace(/[^0-9.-]/g, ''));
      return isNaN(num) ? 0 : num;
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line || line.startsWith('Timestamp') || line.startsWith('កាលបរិច្ឆេទ')) continue;
      
      const cols = line.split(',');
      const name = cols[5]?.trim() || '';
      if (!name) continue;

      const dateStr = cols[1]?.trim() || '';
      let day = parseNum(cols[2]);
      let month = parseNum(cols[3]);
      let year = parseNum(cols[4]);

      if (!day || !month || !year) {
        const parts = dateStr.split('/');
        if (parts.length === 3) {
          day = Number(parts[0]) || 0;
          month = Number(parts[1]) || 0;
          year = Number(parts[2]) || 0;
        }
      }

      list.push({
        id: `tx_imported_${Date.now() + i}_${Math.random().toString(36).substr(2, 4)}`,
        timestamp: cols[0]?.trim() || new Date().toLocaleString('en-GB'),
        date: dateStr,
        day: day || 1,
        month: month || 10,
        year: year || 2022,
        memberName: name,
        savings: parseNum(cols[6]),
        loanIssued: parseNum(cols[7]),
        interestPaid: parseNum(cols[8]),
        loanRepaid: parseNum(cols[9]),
        note: cols[10]?.trim() || '',
      });
    }

    if (list.length > 0) {
      const merged = [...list, ...transactions];
      saveTransactions(merged);
      alert(`បានបញ្ចូលប្រតិបត្តិការចំនួន ${list.length} ជោគជ័យ!`);
    } else {
      alert("ទម្រង់ទិន្នន័យមិនត្រឹមត្រូវទេ សូមពិនិត្យឡើងវិញ។");
    }
  };

  // Reset to original CSV dataset
  const handleResetToDefault = () => {
    if (confirm("តើអ្នកពិតជាចង់កំណត់ទិន្នន័យឡើងវិញទៅលំនាំដើមមែនទេ? រាល់ប្រតិបត្តិការដែលអ្នកបានបន្ថែមថ្នីនឹងត្រូវបាត់បង់។")) {
      saveTransactions(parseInitialCSV());
    }
  };

  // Compile member records (consolidating balances)
  const members: Member[] = useMemo(() => {
    const mapObj: { [key: string]: Member } = {};

    transactions.forEach(t => {
      const name = t.memberName.trim();
      if (!name) return;

      if (!mapObj[name]) {
        mapObj[name] = {
          name,
          totalSavings: 0,
          totalLoanIssued: 0,
          totalInterestPaid: 0,
          totalLoanRepaid: 0,
          currentLoanBalance: 0,
          transactionCount: 0,
          lastActive: t.date
        };
      }

      const m = mapObj[name];
      m.totalSavings += t.savings;
      m.totalLoanIssued += t.loanIssued;
      m.totalInterestPaid += t.interestPaid;
      m.totalLoanRepaid += t.loanRepaid;
      m.transactionCount += 1;
      
      // Update most recent date
      m.lastActive = t.date;
    });

    // Calculate active balance
    Object.keys(mapObj).forEach(key => {
      const m = mapObj[key];
      m.currentLoanBalance = Math.max(m.totalLoanIssued - m.totalLoanRepaid, 0);
    });

    return Object.values(mapObj).sort((a,b) => b.totalSavings - a.totalSavings);
  }, [transactions]);

  // Unique member names list for autocomplete
  const existingMemberNames = useMemo(() => {
    return members.map(m => m.name);
  }, [members]);

  // List of all active months found in transactions
  const availableMonthsList = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach(t => {
      if (t.month && t.year) {
        set.add(`${t.month.toString().padStart(2, '0')}/${t.year}`);
      }
    });

    return Array.from(set).sort((a, b) => {
      const [mA, yA] = a.split('/').map(Number);
      const [mB, yB] = b.split('/').map(Number);
      return yB !== yA ? yB - yA : mB - mA; // descending (newest first)
    });
  }, [transactions]);

  // Calculate Monthly Summary Tables
  const monthlySummaries: MonthSummary[] = useMemo(() => {
    const mapObj: { [key: string]: MonthSummary } = {};

    transactions.forEach(t => {
      const key = `${t.month.toString().padStart(2, '0')}/${t.year}`;
      if (!mapObj[key]) {
        mapObj[key] = {
          month: t.month,
          year: t.year,
          totalSavings: 0,
          totalLoansIssued: 0,
          totalInterestCollected: 0,
          totalLoanRepayments: 0,
          transactionCount: 0
        };
      }
      const s = mapObj[key];
      s.totalSavings += t.savings;
      s.totalLoansIssued += t.loanIssued;
      s.totalInterestCollected += t.interestPaid;
      s.totalLoanRepayments += t.loanRepaid;
      s.transactionCount += 1;
    });

    return Object.values(mapObj).sort((a,b) => {
      return b.year !== a.year ? b.year - a.year : b.month - a.month;
    });
  }, [transactions]);

  // Filter transactions based on date state selection for metrics card display
  const filteredTransactionsForMetrics = useMemo(() => {
    if (selectedMonth === 'all') return transactions;
    const [mStr, yStr] = selectedMonth.split('/');
    const targetMonth = Number(mStr);
    const targetYear = Number(yStr);

    return transactions.filter(t => t.month === targetMonth && t.year === targetYear);
  }, [transactions, selectedMonth]);

  // Compute calculated metrics totals
  const totals = useMemo(() => {
    let savings = 0;
    let loans = 0;
    let interest = 0;
    let repaid = 0;

    // We calculate cumulative balance logic depending on filter type
    if (selectedMonth === 'all') {
      // Grand totals
      transactions.forEach(t => {
        savings += t.savings;
        loans += t.loanIssued;
        interest += t.interestPaid;
        repaid += t.loanRepaid;
      });
    } else {
      // Month-specific stats
      filteredTransactionsForMetrics.forEach(t => {
        savings += t.savings;
        loans += t.loanIssued;
        interest += t.interestPaid;
        repaid += t.loanRepaid;
      });
    }

    return {
      savingsTotal: savings,
      loansIssuedTotal: loans,
      interestCollectedTotal: interest,
      loanRepaidTotal: repaid,
      outstandingLoans: Math.max(loans - repaid, 0)
    };
  }, [transactions, filteredTransactionsForMetrics, selectedMonth]);

  // Handle transaction editing click
  const handleEditClick = (tx: Transaction) => {
    setEditingTransaction(tx);
    setShowForm(true);
  };

  return (
    <div className={`min-h-screen transition-colors duration-200 ${isDarkMode ? 'dark bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
      
      {/* Outer Flex Container for Responsive Side-By-Side Sidebar & Main Content */}
      <div className="flex flex-col lg:flex-row min-h-screen">
        
        {/* Elegant Bento Sidebar - Visible on Desktop / lg screens */}
        <aside className="hidden lg:flex w-64 bg-slate-950 text-slate-300 flex-col shrink-0 border-r border-slate-900 h-screen sticky top-0 select-none justify-between z-30">
          <div className="p-6">
            {/* Sidebar Brand Logo and Context Header */}
            <div className="flex items-center gap-3 text-white mb-8">
              <div className="w-10 h-10 bg-indigo-650 dark:bg-indigo-600 rounded-xl flex items-center justify-center font-bold text-xl shadow-md text-white">
                <PiggyBank className="w-5.5 h-5.5" />
              </div>
              <div>
                <span className="font-bold text-base tracking-tight block text-white font-sans">សហគមន៍សន្សំប្រាក់</span>
                <span className="text-[10px] text-slate-400 font-sans">ប្រព័ន្ធគ្រប់គ្រងភាគលាភ</span>
              </div>
            </div>

            {/* Sidebar Navigation Links matching the dynamic tabs */}
            <nav className="space-y-1.5">
              {[
                { id: 'dashboard', label: 'ផ្ទាំងគ្រប់គ្រង', icon: <LayoutDashboard className="w-4.5 h-4.5" /> },
                { id: 'transactions', label: 'កត់ត្រាទិន្នន័យសៀវភៅ', icon: <FileSpreadsheet className="w-4.5 h-4.5" /> },
                { id: 'dividends', label: 'គណនាចែកភាគលាភ', icon: <Award className="w-4.5 h-4.5" /> },
                { id: 'notifications', label: 'ប្រព័ន្ធជូនដំណឹងសមាជិក', icon: <BellRing className="w-4.5 h-4.5" /> }
              ].map(tab => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer font-sans ${
                      isActive
                        ? 'bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 shadow-sm'
                        : 'text-blue-500 hover:text-blue-400 hover:bg-slate-900/40'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar bottom dynamic widget showing total collected interest as a beautiful Bento stat block */}
          <div className="p-6">
            <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-sm">
              <p className="text-[10px] text-slate-400 uppercase font-black tracking-wider mb-2 font-sans">ការប្រាក់ប្រមូលបាន (Interest)</p>
              <p className="text-xl font-bold text-indigo-400 font-mono tracking-tight">{totals.interestCollectedTotal.toLocaleString()} ៛</p>
              <p className="text-[10px] text-slate-500 mt-1 font-sans">គណនារួចរាល់ស្វ័យប្រវត្ត</p>
            </div>
          </div>
        </aside>

        {/* Responsive Content Core */}
        <div className="flex-1 flex flex-col min-w-0">
          
          {/* Mobile responsive Header Banner (Visible on smaller screens, replaced by left sidebar on desktop) */}
          <header className="border-b border-slate-150 dark:border-slate-850 bg-white/80 dark:bg-slate-950/85 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex items-center justify-between shadow-xs lg:px-8">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-600 text-white p-2.5 rounded-xl shadow-md transform hover:rotate-3 transition-transform lg:hidden">
                <PiggyBank className="w-5.5 h-5.5" />
              </div>
              <div className="lg:hidden">
                <h1 className="text-base sm:text-lg font-black tracking-tight text-slate-800 dark:text-white font-sans flex items-center gap-1.5">
                  សហគមន៍សន្សំប្រាក់ <span>៛</span>
                </h1>
                <p className="text-[10px] sm:text-xs text-slate-400 font-sans">ប្រព័ន្ធគ្រប់គ្រងសន្សំ ខ្ចីប្រាក់ និងភាគលាភ</p>
              </div>
              <div className="hidden lg:block">
                <h2 className="text-lg font-black tracking-tight text-slate-800 dark:text-white font-sans">
                  {activeTab === 'dashboard' && 'ផ្ទាំងគ្រប់គ្រងសកម្មភាពព័ត៌មាន (Metrics Overview)'}
                  {activeTab === 'transactions' && 'កត់ត្រាទិន្នន័យសៀវភៅធនាគារ (Community Ledger)'}
                  {activeTab === 'dividends' && 'គណនាចែកចំណែកភាគលាភ (Dividend Shares)'}
                  {activeTab === 'notifications' && 'ប្រព័ន្ធរំលឹក និងជូនដំណឹងសមាជិក (Member Portal Alerts)'}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {/* Dark mode controller */}
              <button
                onClick={toggleTheme}
                className="p-2 border border-blue-200 dark:border-blue-900/60 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-xl text-blue-600 dark:text-blue-400 transition-all cursor-pointer"
                title="ប្តូរពណ៌"
              >
                {isDarkMode ? <Sun className="w-4 h-4 text-blue-400" /> : <Moon className="w-4 h-4 text-blue-600" />}
              </button>

              {/* Reset loader */}
              <button
                onClick={handleResetToDefault}
                className="px-2.5 py-2 border border-blue-200 dark:border-blue-900 text-blue-600 dark:text-blue-400 text-[10px] sm:text-xs font-bold rounded-xl hover:bg-blue-50 dark:hover:bg-blue-950/35 transition-all cursor-pointer"
              >
                កំណត់ទិន្នន័យឡើងវិញ
              </button>

              {/* Quick Action */}
              <button
                onClick={() => {
                  setEditingTransaction(null);
                  setShowForm(true);
                }}
                className="hidden sm:flex items-center gap-1.5 px-4.5 py-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950 border border-blue-200 dark:border-blue-900 text-blue-600 dark:text-blue-400 text-xs font-bold rounded-xl shadow-xs hover:shadow-xs transition-all cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>កត់ត្រាថ្មី</span>
              </button>
            </div>
          </header>

          {/* Desktop/Mobile Navigation Row (Sticky tab selector bar only shown in mobile view) */}
          <section className="lg:hidden bg-white dark:bg-slate-950 py-2 border-b border-slate-100 dark:border-slate-800 px-6 overflow-x-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-1 sm:gap-2 min-w-[450px]">
              {[
                { id: 'dashboard', label: 'ផ្ទាំងគ្រប់គ្រង', icon: <LayoutDashboard className="w-4 h-4" /> },
                { id: 'transactions', label: 'កត់ត្រាទិន្នន័យសៀវភៅ', icon: <FileSpreadsheet className="w-4 h-4" /> },
                { id: 'dividends', label: 'គណនាចែកភាគលាភ', icon: <Award className="w-4 h-4" /> },
                { id: 'notifications', label: 'ប្រព័ន្ធជូនដំណឹងសមាជិក', icon: <BellRing className="w-4 h-4" /> }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer font-sans ${
                    activeTab === tab.id
                      ? 'bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 shadow-sm border border-blue-200/50'
                      : 'text-blue-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/20'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-400 font-sans">
              <span>សមាជិក៖ <strong>{members.length} នាក់</strong></span>
              <span>•</span>
              <span>ប្រតិបត្តិការលីង៖ <strong>{transactions.length} ជួរ</strong></span>
            </div>
          </section>

          {/* Main Content Area */}
          <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6 lg:p-8">
            
            {/* Dashboard Tab Flow */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6 animate-fade-in" id="dashboard-tab">
                {/* Filter Month Dropdown Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div>
                    <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 font-sans">
                      {selectedMonth === 'all' ? 'របាយការណ៍សរុបរាល់ឆ្នាំ (All-Time Dashboard Statement)' : `របាយការណ៍សង្ខេបសម្រាប់ ខែ ${selectedMonth}`}
                    </h2>
                    <p className="text-[11px] text-slate-400 font-sans">ជ្រើសរើសខែជាក់លាក់ដើម្បីមើលស្ថិតិលម្អិត</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Calendar className="w-4.5 h-4.5 text-slate-400" />
                    <select
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(e.target.value)}
                      className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 outline-none text-xs rounded-xl px-4 py-2 font-sans text-slate-700 dark:text-slate-200 font-semibold"
                    >
                      <option value="all">📊 បង្ហាញគ្រប់ខែទាំងអស់ (All Time)</option>
                      {availableMonthsList.map(monthYear => (
                        <option key={monthYear} value={monthYear}>📅 ខែ {monthYear}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* KPI Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <MetricCard
                    id="card-savings"
                    title={selectedMonth === 'all' ? "ប្រាក់សន្សំសរុបទាំងអស់ (Combined Savings)" : "ប្រាក់សន្សំបន្ថែមប្រចាំខែ"}
                    value={`${totals.savingsTotal.toLocaleString()} ៛`}
                    subValue="ប្រមូលបានពីចំណែកភាគហ៊ុនសមាជិក"
                    icon={<PiggyBank className="w-5.5 h-5.5" />}
                    color="emerald"
                  />
                  <MetricCard
                    id="card-loans"
                    title={selectedMonth === 'all' ? "ប្រាក់កម្ចីបញ្ចេញសរុប (All-Time Loans Issued)" : "ប្រាក់បញ្ចេញកម្ចីថ្មីប្រចាំខែ"}
                    value={`${totals.loansIssuedTotal.toLocaleString()} ៛`}
                    subValue="ទុនសម្រាប់ផ្តល់សមាជិកខ្ចី"
                    icon={<HandCoins className="w-5.5 h-5.5" />}
                    color="amber"
                  />
                  <MetricCard
                    id="card-interest"
                    title={selectedMonth === 'all' ? "ការប្រាក់សរុបប្រមូលបាន (Total Interest Collected)" : "ការប្រាក់ប្រមូលបានប្រចាំខែ"}
                    value={`${totals.interestCollectedTotal.toLocaleString()} ៛`}
                    subValue="ប្រភពសំខាន់នៃការបែងចែកភាគលាភ"
                    icon={<Coins className="w-5.5 h-5.5" />}
                    color="blue"
                  />
                  <MetricCard
                    id="card-outstanding"
                    title={selectedMonth === 'all' ? "សមតុល្យកម្ចីសល់ជំពាក់អ្នកខ្ចី (Outstanding Loans)" : "សងត្រឡប់មកវិញក្នុងខែនេះ"}
                    value={selectedMonth === 'all' 
                      ? `${totals.outstandingLoans.toLocaleString()} ៛` 
                      : `${totals.loanRepaidTotal.toLocaleString()} ៛`}
                    subValue={selectedMonth === 'all' ? "ឥណទានកំពុងចរន្តនៅឡើយ" : "ប្រាក់បានសងទម្លាក់វិញ"}
                    icon={<Users className="w-5.5 h-5.5" />}
                    color={selectedMonth === 'all' ? "purple" : "slate"}
                  />
                </div>

                {/* Google Sheets Sync integration row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-1">
                    <GoogleSheetsSync transactions={transactions} />
                  </div>
                  <div className="lg:col-span-2 bg-gradient-to-br from-indigo-50/70 to-blue-50/35 dark:from-slate-950/40 dark:to-indigo-950/15 p-6 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-xs flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-indigo-900 dark:text-indigo-400 font-sans text-sm mb-1.5 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
                        ការណែនាំអំពីការភ្ជាប់ និងធ្វើសមកាលកម្ម Google Sheet
                      </h3>
                      <p className="text-xs text-slate-650 dark:text-slate-400 font-sans leading-relaxed">
                        បន្ទាប់ពីភ្ជាប់ជាមួយគណនី Google រួចរាល់ លោកអ្នកអាចធ្វើសមកាលកម្មទិន្នន័យ (Sync Data) ទៅកាន់ Google Sheet ផ្ទាល់ខ្លួនបានយ៉ាងងាយស្រួលបំផុត៖
                      </p>
                      <ul className="list-disc list-inside text-xs text-slate-500 dark:text-slate-400 mt-2 space-y-1 font-sans">
                        <li><strong>បង្កើតសន្លឹកកិច្ចការថ្មី (Create Sheet)</strong>៖ បង្កើត Spreadsheet ថ្មីនៅលើ Google Drive របស់អ្នកដោយស្វ័យប្រវត្តិ។</li>
                        <li><strong>ធ្វើសមកាលកម្មទិន្នន័យ (Sync Data)</strong>៖ ផ្ទុកទិន្នន័យប្រតិបត្តិការ Ledger ទាំងអស់ជាទម្រង់តារាងស្អាត និងរៀបចំគណនារួចជាស្រេច។</li>
                        <li><strong>បើកមើលផ្ទាល់ (Open Spreadsheet)</strong>៖ ចុចលើប៊ូតុង "បើកមើល" ដើម្បីពិនិត្យក្នុង Google Sheets រួមទាំងអាចចែករំលែកសមាជិកដទៃបាន។</li>
                      </ul>
                    </div>
                    <div className="border-t border-slate-200/60 dark:border-slate-800 mt-4 pt-3 text-[11px] text-slate-400 dark:text-slate-500 font-sans">
                      *ទិន្នន័យទាំងអស់ត្រូវបានរក្សាសុវត្ថិភាពខ្ពស់ និងភ្ជាប់ដោយផ្ទាល់ជាមួយ API ផ្លូវការរបស់ Google Workspace (Sheets / Drive)។
                    </div>
                  </div>
                </div>

                {/* Graphical Trend & KPI charts */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* SVG trend chart */}
                  <div className="lg:col-span-2">
                    <MonthlyCharts transactions={transactions} />
                  </div>

                  {/* Top savers & Borrowers quick widget */}
                  <div className="lg:col-span-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-slate-800 dark:text-slate-100 font-sans text-sm mb-1.5">
                        សមាជិកសន្សំច្រើនជាងគេ (Top Savers)
                      </h3>
                      <p className="text-[11px] text-slate-400 font-sans mb-4">តារាងឈ្មោះសមាជិកមានភាគហ៊ុនសន្សំសកម្មខ្ពស់បំផុត</p>
                      
                      <div className="space-y-3.5">
                        {members.slice(0, 5).map((m, index) => (
                          <div key={index} className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-400 font-mono w-4">{index + 1}</span>
                              <span className="font-bold text-slate-700 dark:text-slate-300 font-sans">{m.name}</span>
                            </div>
                            <span className="font-semibold text-indigo-600 dark:text-indigo-400 font-mono">
                              {m.totalSavings.toLocaleString()} ៛
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-slate-100 dark:border-slate-900 mt-6 pt-4 text-center">
                      <button
                        onClick={() => setActiveTab('dividends')}
                        className="text-xs text-blue-600 dark:text-blue-400 font-bold hover:underline font-sans cursor-pointer"
                      >
                        មើលការបែងចែកភាគលាភសរុប ➜
                      </button>
                    </div>
                  </div>
                </div>

                {/* Monthly summary table requested specifically (ដោយមានមុខងារតារាងសង្ខេបប្រចាំខែ) */}
                <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 font-sans text-sm">
                      តារាងសង្ខេបប្រចាំខែសរុបពាក់ព័ន្ធ (Consolidated Monthly Ledger Reports)
                    </h3>
                    <p className="text-xs text-slate-400 font-sans">តារាងសរុបសកម្មភាពលំហូរប្រាក់កាក់តាមខែនីមួយៗ (ចុចលើជួរដើម្បីឆែកក្នុងផ្ទាំង Metric)</p>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-150 dark:border-slate-900">
                    <table className="w-full text-left border-collapse" id="monthly-summary-table">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 uppercase text-[9px] font-bold tracking-wider font-sans border-b border-slate-150 dark:border-slate-900">
                          <th className="py-2.5 px-4">ខែ - ឆ្នាំ</th>
                          <th className="py-2.5 px-4 text-right">ប្រាក់សន្សំបន្ថែម (៛)</th>
                          <th className="py-2.5 px-4 text-right">ប្រាក់បញ្ចេញខ្ចី (៛)</th>
                          <th className="py-2.5 px-4 text-right header-collected-interest">ការប្រាក់ប្រមូលបាន (៛)</th>
                          <th className="py-2.5 px-4 text-right">ប្រាក់បានសងវិញ (៛)</th>
                          <th className="py-2.5 px-4 text-center">សកម្មភាពជួរ Tx</th>
                          <th className="py-2.5 px-4 text-center">សកម្មភាព</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150 dark:divide-slate-900 text-xs text-slate-700 dark:text-slate-300">
                        {monthlySummaries.map((s, index) => {
                          const monthKey = `${s.month.toString().padStart(2, '0')}/${s.year}`;
                          const isFiltered = selectedMonth === monthKey;

                          return (
                            <tr 
                              key={index} 
                              onClick={() => setSelectedMonth(monthKey)}
                              className={`cursor-pointer transition-colors ${
                                isFiltered 
                                  ? 'bg-indigo-50/70 dark:bg-indigo-950/25 font-bold text-indigo-850 dark:text-indigo-300' 
                                  : 'hover:bg-slate-50/70 dark:hover:bg-slate-900/20'
                              }`}
                            >
                              <td className="py-2.5 px-4 font-sans font-bold">ខែ {monthKey}</td>
                              <td className="py-2.5 px-4 text-right font-mono text-slate-600 dark:text-slate-400">{s.totalSavings.toLocaleString()}</td>
                              <td className="py-2.5 px-4 text-right font-mono text-slate-600 dark:text-slate-400">{s.totalLoansIssued.toLocaleString()}</td>
                              <td className="py-2.5 px-4 text-right font-mono text-indigo-600 dark:text-indigo-400">{s.totalInterestCollected.toLocaleString()}</td>
                              <td className="py-2.5 px-4 text-right font-mono text-slate-600 dark:text-slate-400">{s.totalLoanRepayments.toLocaleString()}</td>
                              <td className="py-2.5 px-4 text-center font-mono font-semibold">{s.transactionCount}</td>
                              <td className="py-2.5 px-4 text-center">
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-sans ${
                                  isFiltered 
                                    ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-350' 
                                    : 'bg-slate-150 dark:bg-slate-900 text-slate-550'
                                }`}>
                                  {isFiltered ? 'កំពុងមើល' : 'ចុចឆែក'}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

          {/* Ledger/Transactions Tab Flow */}
          {activeTab === 'transactions' && (
            <div className="animate-fade-in" id="transactions-tab">
              <TransactionTable
                transactions={transactions}
                onEdit={handleEditClick}
                onDelete={handleDeleteTransaction}
                onAddNew={() => {
                  setEditingTransaction(null);
                  setShowForm(true);
                }}
                onImportCSV={handleImportCSVData}
              />
            </div>
          )}

          {/* Autocalculated Dividends Tab Flow */}
          {activeTab === 'dividends' && (
            <div className="animate-fade-in" id="dividends-tab">
              <DividendCalculator
                members={members}
                totalInterestCollected={totals.interestCollectedTotal}
              />
            </div>
          )}

          {/* Notifications Alerts Tab Flow */}
          {activeTab === 'notifications' && (
            <div className="animate-fade-in" id="notifications-tab">
              <MemberNotifications
                members={members}
              />
            </div>
          )}

        </main>

        {/* Footer info text */}
        <footer className="border-t border-slate-100 dark:border-slate-800 py-6 text-center text-[11px] text-slate-400 dark:text-slate-500 font-sans mt-auto">
          <p>© {new Date().getFullYear()} សិក្ខាសាលាសន្សំសហគមន៍កម្ពុជា - ប្រព័ន្ធបង្កើតនិងរចនាឡើងសម្រាប់ជួយសម្រួលការកត់ត្រាដោយស្វ័យប្រវត្តិបំផុត។</p>
        </footer>
      </div> {/* closes flex-1 min-w-0 content core */}
    </div> {/* closes outer lg:flex-row sidebar flex wrapper */}

      {/* Transaction entry Modal drawer overlay */}
      {showForm && (
        <TransactionForm
          onClose={() => setShowForm(false)}
          onSave={handleSaveTransaction}
          existingMembers={existingMemberNames}
          editingTransaction={editingTransaction}
        />
      )}

    </div>
  );
}
