import React, { useState, useEffect } from 'react';
import { Transaction } from '../types';
import { X, Calendar, User, DollarSign, FileText, Sparkles } from 'lucide-react';

interface TransactionFormProps {
  onClose: () => void;
  onSave: (tx: Partial<Transaction>) => void;
  existingMembers: string[];
  editingTransaction?: Transaction | null;
}

export default function TransactionForm({ onClose, onSave, existingMembers, editingTransaction }: TransactionFormProps) {
  const [date, setDate] = useState('');
  const [memberName, setMemberName] = useState('');
  const [savings, setSavings] = useState('');
  const [loanIssued, setLoanIssued] = useState('');
  const [interestPaid, setInterestPaid] = useState('');
  const [loanRepaid, setLoanRepaid] = useState('');
  const [note, setNote] = useState('');

  const [filteredMembers, setFilteredMembers] = useState<string[]>([]);
  const [showMemberSuggestions, setShowMemberSuggestions] = useState(false);

  useEffect(() => {
    if (editingTransaction) {
      // Pre-fill the form if editing
      setDate(editingTransaction.date);
      setMemberName(editingTransaction.memberName);
      setSavings(editingTransaction.savings === 0 ? '' : editingTransaction.savings.toString());
      setLoanIssued(editingTransaction.loanIssued === 0 ? '' : editingTransaction.loanIssued.toString());
      setInterestPaid(editingTransaction.interestPaid === 0 ? '' : editingTransaction.interestPaid.toString());
      setLoanRepaid(editingTransaction.loanRepaid === 0 ? '' : editingTransaction.loanRepaid.toString());
      setNote(editingTransaction.note || '');
    } else {
      // Default to "today" formatted as DD/MM/YYYY
      const today = new Date();
      const dd = String(today.getDate()).padStart(2, '0');
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const yyyy = today.getFullYear();
      setDate(`${dd}/${mm}/${yyyy}`);
    }
  }, [editingTransaction]);

  // Handle member autocomplete suggestions
  useEffect(() => {
    if (memberName.trim()) {
      const matched = existingMembers.filter(m => 
        m.toLowerCase().includes(memberName.toLowerCase()) && m !== memberName
      );
      setFilteredMembers(matched);
    } else {
      setFilteredMembers(existingMembers);
    }
  }, [memberName, existingMembers]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName.trim()) return;

    // Parse date parts e.g. "18/10/2022"
    let day = 1;
    let month = 10;
    let year = 2022;

    const parts = date.split('/');
    if (parts.length === 3) {
      day = Number(parts[0]) || 1;
      month = Number(parts[1]) || 10;
      year = Number(parts[2]) || 2022;
    } else {
      // Try YYYY-MM-DD
      const dashParts = date.split('-');
      if (dashParts.length === 3) {
        day = Number(dashParts[2]) || 1;
        month = Number(dashParts[1]) || 10;
        year = Number(dashParts[0]) || 2022;
        // transform to DD/MM/YYYY for consistency
        setDate(`${String(day).padStart(2,'0')}/${String(month).padStart(2,'0')}/${year}`);
      }
    }

    onSave({
      id: editingTransaction?.id,
      date,
      day,
      month,
      year,
      memberName: memberName.trim(),
      savings: Number(savings) || 0,
      loanIssued: Number(loanIssued) || 0,
      interestPaid: Number(interestPaid) || 0,
      loanRepaid: Number(loanRepaid) || 0,
      note,
      timestamp: editingTransaction?.timestamp || new Date().toLocaleString('en-GB')
    });
    
    onClose();
  };

  const fillQuickAmount = (type: 'savings' | 'interest', amount: number) => {
    if (type === 'savings') setSavings(amount.toString());
    if (type === 'interest') setInterestPaid(amount.toString());
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto animate-fade-in">
      <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xl w-full max-w-lg overflow-hidden my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-50 dark:border-slate-900">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-500" />
            <h3 className="font-bold text-slate-800 dark:text-slate-100 font-sans text-base">
              {editingTransaction ? 'កែសម្រួលប្រតិបត្តិការ' : 'កត់ត្រាប្រតិបត្តិការថ្មី'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1 rounded-full hover:bg-slate-50 dark:hover:bg-slate-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Member Name */}
          <div className="relative">
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 font-sans">
              ឈ្មោះសមាជិក *
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
              <input
                type="text"
                required
                value={memberName}
                onChange={(e) => {
                  setMemberName(e.target.value);
                  setShowMemberSuggestions(true);
                }}
                onFocus={() => setShowMemberSuggestions(true)}
                placeholder="ឧ. សន វិចិត្រ"
                className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 hover:border-slate-300 focus:bg-white outline-none transition-all dark:text-slate-100"
              />
            </div>

            {/* Member name autocompletion helper */}
            {showMemberSuggestions && filteredMembers.length > 0 && (
              <div className="absolute left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl shadow-lg z-25 py-1">
                {filteredMembers.map((member, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setMemberName(member);
                      setShowMemberSuggestions(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-blue-650 dark:text-blue-400 font-bold hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors font-sans cursor-pointer"
                  >
                    {member}
                  </button>
                ))}
              </div>
            )}
            {showMemberSuggestions && (
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setTimeout(() => setShowMemberSuggestions(false), 150)}
              />
            )}
          </div>

          {/* Transaction Date */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 font-sans">
              កាលបរិច្ឆេទ (ថ្ងៃ/ខែ/ឆ្នាំ) *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
              <input
                type="text"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="DD/MM/YYYY e.g. 18/10/2022"
                className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 hover:border-slate-300 focus:bg-white outline-none transition-all dark:text-slate-100 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-dashed border-slate-100 dark:border-slate-900 pt-4">
            {/* Savings Amount */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 font-sans">
                ប្រាក់សន្សំ (៛)
              </label>
              <input
                type="number"
                value={savings}
                onChange={(e) => setSavings(e.target.value)}
                placeholder="0"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all dark:text-slate-100 font-mono"
              />
              <div className="flex gap-1.5 mt-1">
                <button
                  type="button"
                  onClick={() => fillQuickAmount('savings', 50000)}
                  className="text-[10px] bg-blue-50/30 hover:bg-blue-50 dark:bg-blue-950/20 border border-blue-100/40 dark:border-blue-900/40 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-md font-mono font-bold cursor-pointer"
                >
                  50K
                </button>
                <button
                  type="button"
                  onClick={() => fillQuickAmount('savings', 100000)}
                  className="text-[10px] bg-blue-50/30 hover:bg-blue-50 dark:bg-blue-950/20 border border-blue-100/40 dark:border-blue-900/40 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-md font-mono font-bold cursor-pointer"
                >
                  100K
                </button>
              </div>
            </div>

            {/* Interest Amount Paid */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 font-sans">
                ការប្រាក់បង់ (៛)
              </label>
              <input
                type="number"
                value={interestPaid}
                onChange={(e) => setInterestPaid(e.target.value)}
                placeholder="0"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all dark:text-slate-100 font-mono"
              />
              <div className="flex gap-1.5 mt-1">
                <button
                  type="button"
                  onClick={() => fillQuickAmount('interest', 9000)}
                  className="text-[10px] bg-blue-50/30 hover:bg-blue-50 dark:bg-blue-950/20 border border-blue-100/40 dark:border-blue-900/40 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-md font-mono font-bold cursor-pointer"
                >
                  9K
                </button>
                <button
                  type="button"
                  onClick={() => fillQuickAmount('interest', 15000)}
                  className="text-[10px] bg-blue-50/30 hover:bg-blue-50 dark:bg-blue-950/20 border border-blue-100/40 dark:border-blue-900/40 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-md font-mono font-bold cursor-pointer"
                >
                  15K
                </button>
                <button
                  type="button"
                  onClick={() => fillQuickAmount('interest', 48000)}
                  className="text-[10px] bg-blue-50/30 hover:bg-blue-50 dark:bg-blue-950/20 border border-blue-100/40 dark:border-blue-900/40 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-md font-mono font-bold cursor-pointer"
                >
                  48K
                </button>
              </div>
            </div>

            {/* Loan Issued */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 font-sans">
                ខ្ចីប្រាក់បន្ថែម (៛)
              </label>
              <input
                type="number"
                value={loanIssued}
                onChange={(e) => setLoanIssued(e.target.value)}
                placeholder="0"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all dark:text-slate-100 font-mono"
              />
            </div>

            {/* Loan Repaid */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 font-sans">
                ប្រាក់សងត្រឡប់ (៛)
              </label>
              <input
                type="number"
                value={loanRepaid}
                onChange={(e) => setLoanRepaid(e.target.value)}
                placeholder="0"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all dark:text-slate-100 font-mono"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 font-sans">
              សម្គាល់ ឬតំណភ្ជាប់ (Notes)
            </label>
            <div className="relative">
              <FileText className="absolute left-3.5 top-3 w-4.5 h-4.5 text-slate-400" />
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="កំណត់សម្គាល់បន្ថែម ឬលីងឯកសារ..."
                rows={2}
                className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 hover:border-slate-300 focus:bg-white outline-none transition-all dark:text-slate-100 font-sans"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-4 border-t border-slate-50 dark:border-slate-900">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-blue-200 dark:border-blue-900 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/35 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              បោះបង់
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950 border border-blue-200 dark:border-blue-900 text-blue-600 dark:text-blue-400 font-bold text-xs rounded-xl shadow-xs cursor-pointer transition-all"
            >
              រក្សាទុកប្រតិបត្តិការ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
