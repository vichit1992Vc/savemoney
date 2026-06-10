import React, { useState, useMemo } from 'react';
import { Transaction } from '../types';
import { Search, Edit2, Trash2, ArrowUpDown, ChevronLeft, ChevronRight, Download, Upload, PlusCircle, Filter } from 'lucide-react';

interface TransactionTableProps {
  transactions: Transaction[];
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
  onAddNew: () => void;
  onImportCSV: (rawCSV: string) => void;
}

type SortField = 'date' | 'memberName' | 'savings' | 'loanIssued' | 'interestPaid' | 'loanRepaid';
type SortOrder = 'asc' | 'desc';

export default function TransactionTable({ transactions, onEdit, onDelete, onAddNew, onImportCSV }: TransactionTableProps) {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'savings' | 'loans' | 'interest' | 'repayments'>('all');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [csvInput, setCsvInput] = useState('');
  const [showImportArea, setShowImportArea] = useState(false);

  // Filter & Search Logic
  const processedTransactions = useMemo(() => {
    let result = [...transactions];

    // Filter by type
    if (filterType === 'savings') {
      result = result.filter(tx => tx.savings > 0);
    } else if (filterType === 'loans') {
      result = result.filter(tx => tx.loanIssued > 0);
    } else if (filterType === 'interest') {
      result = result.filter(tx => tx.interestPaid > 0);
    } else if (filterType === 'repayments') {
      result = result.filter(tx => tx.loanRepaid > 0);
    }

    // Search query
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(tx => 
        tx.memberName.toLowerCase().includes(q) || 
        tx.date.includes(q) ||
        (tx.note && tx.note.toLowerCase().includes(q))
      );
    }

    // Sorting
    result.sort((a, b) => {
      let aVal: any = a[sortField];
      let bVal: any = b[sortField];

      if (sortField === 'date') {
        const parseMyDate = (dStr: string) => {
          const parts = dStr.split('/');
          if (parts.length === 3) {
            return new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0])).getTime();
          }
          return 0;
        };
        aVal = parseMyDate(a.date);
        bVal = parseMyDate(b.date);
      }

      if (typeof aVal === 'string') {
        return sortOrder === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      } else {
        return sortOrder === 'asc' ? (aVal - bVal) : (bVal - aVal);
      }
    });

    return result;
  }, [transactions, search, filterType, sortField, sortOrder]);

  // Pagination bounds
  const totalPages = Math.ceil(processedTransactions.length / pageSize) || 1;
  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return processedTransactions.slice(start, start + pageSize);
  }, [processedTransactions, currentPage, pageSize]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
    setCurrentPage(1);
  };

  // Export custom CSV
  const handleExportCSV = () => {
    const headers = 'Timestamp,កាលបរិច្ឆេទ,ថ្ងៃទី,ខែ,ឆ្នាំ,គោត្តនាមនិងនាម,ចំនួនប្រាក់សន្សំ,ចំនួនប្រាក់កម្ចី,ចំនួនការប្រាក់,ចំនួនប្រាក់សងត្រឡប់,បញ្ជីកម្ជី\n';
    const rows = transactions.map(tx => 
      `${tx.timestamp || ''},${tx.date},${tx.day},${tx.month},${tx.year},${tx.memberName},${tx.savings || ''},${tx.loanIssued || ''},${tx.interestPaid || ''},${tx.loanRepaid || ''},${tx.note || ''}`
    ).join('\n');
    
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `community_savings_data_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Import raw pasted CSV
  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvInput.trim()) return;
    onImportCSV(csvInput);
    setCsvInput('');
    setShowImportArea(false);
  };

  return (
    <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden p-6 space-y-6">
      {/* Search and Action Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative max-w-sm w-full min-w-[260px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="ស្វែងរកឈ្មោះ ឬ កាលបរិច្ឆេទ..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all dark:text-slate-100 font-sans"
            />
          </div>

          <div className="flex rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5">
            {[
              { id: 'all', label: 'ទាំងអស់' },
              { id: 'savings', label: 'សន្សំ' },
              { id: 'loans', label: 'ខ្ចីប្រាក់' },
              { id: 'interest', label: 'ការប្រាក់' },
              { id: 'repayments', label: 'សងត្រឡប់' }
            ].map(type => (
              <button
                key={type.id}
                onClick={() => {
                  setFilterType(type.id as any);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 text-[10px] sm:text-xs font-bold rounded-md transition-all font-sans cursor-pointer ${
                  filterType === type.id
                    ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs border-slate-200'
                    : 'text-slate-500 hover:text-blue-600 dark:hover:text-blue-400'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 justify-end">
          <button
            onClick={() => setShowImportArea(!showImportArea)}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-blue-200 dark:border-blue-900 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/25 font-bold text-xs rounded-xl transition-all cursor-pointer"
          >
            <Upload className="w-4 h-4 text-blue-550" />
            <span>បញ្ចូល CSV</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-blue-200 dark:border-blue-900 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/25 font-bold text-xs rounded-xl transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 text-blue-550" />
            <span>ទាញយក CSV</span>
          </button>
          <button
            onClick={onAddNew}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950 border border-blue-200 dark:border-blue-900 text-blue-600 dark:text-blue-400 font-bold text-xs rounded-xl shadow-xs cursor-pointer transition-all"
          >
            <PlusCircle className="w-4.5 h-4.5" />
            <span>កត់ត្រាប្រតិបត្តិការ</span>
          </button>
        </div>
      </div>

      {/* CSV Import text area helper */}
      {showImportArea && (
        <form onSubmit={handleImportSubmit} className="bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 space-y-3 animate-slide-up">
          <div>
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 font-sans mb-1">
              នាំចូលទិន្នន័យពី CSV ឬ Google Sheets
            </h4>
            <p className="text-[10px] text-slate-400 font-sans">
              ចម្លងក្បាលជួរ និងទិន្នន័យ (Copy Paste) ពី spreadsheet របស់អ្នក ឬ ឯកសារ CSV រួចបិទភ្ជាប់ក្នុងប្រអប់ខាងក្រោម។
            </p>
          </div>
          <textarea
            value={csvInput}
            onChange={(e) => setCsvInput(e.target.value)}
            placeholder="Timestamp,កាលបរិច្ឆេទ,ថ្ងៃទី,ខែ,ឆ្នាំ,គោត្តនាមនិងនាម,ចំនួនប្រាក់សន្សំ,..."
            rows={5}
            className="w-full p-3 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none font-mono focus:ring-2 focus:ring-indigo-500"
          />
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setShowImportArea(false)}
              className="px-3 py-1 text-[11px] border border-blue-200 dark:border-blue-900 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/25 rounded-lg cursor-pointer font-bold"
            >
              បោះបង់
            </button>
            <button
              type="submit"
              className="px-4 py-1 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950 border border-blue-200 dark:border-blue-900 text-blue-600 dark:text-blue-400 text-[11px] font-bold rounded-lg shadow-xs cursor-pointer"
            >
              បញ្ចូលទិន្នន័យ
            </button>
          </div>
        </form>
      )}

      {/* Desktop Responsive Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-100 dark:border-slate-900">
        <table className="w-full text-left border-collapse" id="main-tx-table">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 uppercase text-[9px] font-bold tracking-wider font-sans border-b border-slate-100 dark:border-slate-900">
              <th className="py-3 px-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-900/80 transition-colors" onClick={() => handleSort('date')}>
                <div className="flex items-center gap-1.5">
                  <span>កាលបរិច្ឆេទ</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3 px-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-900/80 transition-colors" onClick={() => handleSort('memberName')}>
                <div className="flex items-center gap-1.5">
                  <span>សមាជិក</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3 px-4 text-right cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-900/80 transition-colors" onClick={() => handleSort('savings')}>
                <div className="flex items-center justify-end gap-1.5">
                  <span>ប្រាក់សន្សំ (៛)</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3 px-4 text-right cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-900/80 transition-colors" onClick={() => handleSort('loanIssued')}>
                <div className="flex items-center justify-end gap-1.5">
                  <span>ប្រាក់ខ្ចី (៛)</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3 px-4 text-right cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-900/80 transition-colors" onClick={() => handleSort('interestPaid')}>
                <div className="flex items-center justify-end gap-1.5">
                  <span>ការប្រាក់បង់ (៛)</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3 px-4 text-right cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-900/80 transition-colors" onClick={() => handleSort('loanRepaid')}>
                <div className="flex items-center justify-end gap-1.5">
                  <span>សងត្រឡប់ (៛)</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3 px-4 text-center">ជម្រើស</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-900 text-xs text-slate-700 dark:text-slate-300">
            {paginatedTransactions.map((tx) => (
              <tr key={tx.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/20 transition-colors">
                <td className="py-3 px-4 font-mono font-medium">{tx.date}</td>
                <td className="py-3 px-4 font-sans font-bold text-slate-800 dark:text-slate-100">{tx.memberName}</td>
                <td className="py-3 px-4 text-right font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                  {tx.savings > 0 ? `${tx.savings.toLocaleString()} ៛` : '-'}
                </td>
                <td className="py-3 px-4 text-right font-mono text-amber-600 dark:text-amber-500 font-semibold">
                  {tx.loanIssued > 0 ? `${tx.loanIssued.toLocaleString()} ៛` : '-'}
                </td>
                <td className="py-3 px-4 text-right font-mono text-blue-600 dark:text-blue-400 font-semibold">
                  {tx.interestPaid > 0 ? `${tx.interestPaid.toLocaleString()} ៛` : '-'}
                </td>
                <td className="py-3 px-4 text-right font-mono text-purple-600 dark:text-purple-400 font-semibold">
                  {tx.loanRepaid > 0 ? `${tx.loanRepaid.toLocaleString()} ៛` : '-'}
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center justify-center gap-1.5">
                    <button
                      onClick={() => onEdit(tx)}
                      className="p-1 px-2 text-[10px] flex items-center gap-1 bg-blue-50/50 hover:bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 rounded-md transition-colors cursor-pointer font-bold border border-blue-100/50 dark:border-blue-900/30"
                      title="Edit"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>កែ</span>
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`តើអ្នកពិតជាចង់លុបប្រតិបត្តិការរបស់ឈ្មោះ "${tx.memberName}" មែនទេ?`)) {
                          onDelete(tx.id);
                        }
                      }}
                      className="p-1 px-2 text-[10px] flex items-center gap-1 bg-rose-50/55 dark:bg-rose-950/15 border border-rose-200/50 text-blue-600 dark:text-blue-400 hover:bg-rose-105 rounded-md transition-colors font-bold cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3 h-3 text-rose-500" />
                      <span>លុប</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {paginatedTransactions.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-8 text-slate-400 font-sans">
                  មិនមានទិន្នន័យត្រូវស្វែងរកឡើយ
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-50 dark:border-slate-900 pt-4">
        <span className="text-[11px] text-slate-400 font-sans">
          បង្ហាញ {processedTransactions.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} ដល់ {Math.min(currentPage * pageSize, processedTransactions.length)} នៃប្រតិបត្តិការសរុប {processedTransactions.length}
        </span>

        <div className="flex items-center gap-4 self-end sm:self-auto">
          {/* Page size dropdown */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-slate-400 font-sans">បង្ហាញជួរ:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="text-[11px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1 outline-none font-sans"
            >
              {[10, 15, 30, 50, 100].map(size => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-blue-200 dark:border-blue-900 hover:bg-blue-50 dark:hover:bg-blue-950/25 text-blue-600 dark:text-blue-400 disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 px-2 font-mono">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-blue-200 dark:border-blue-900 hover:bg-blue-50 dark:hover:bg-blue-950/25 text-blue-600 dark:text-blue-400 disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
