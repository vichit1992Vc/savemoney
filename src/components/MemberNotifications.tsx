import React, { useState } from 'react';
import { Member } from '../types';
import { MessageSquare, Bell, Clipboard, Check, Send, AlertTriangle, HelpCircle } from 'lucide-react';

interface MemberNotificationsProps {
  members: Member[];
}

export default function MemberNotifications({ members }: MemberNotificationsProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notificationType, setNotificationType] = useState<'balance' | 'interest' | 'savings'>('balance');
  const [customHeader, setCustomHeader] = useState('🔔 សេចក្តីជូនដំណឹងពី៖ សហគមន៍សន្សំប្រាក់');
  const [customFooter, setCustomFooter] = useState('សូមអរគុណសម្រាប់ការសហការគាំទ្រវិភាគទានសហគមន៍! 🙏');

  // Find users who have outstanding loan balances
  const lenders = members.filter(m => m.currentLoanBalance > 0);

  const getNotificationText = (member: Member, type: 'balance' | 'interest' | 'savings') => {
    let msg = `${customHeader}\n`;
    msg += `-------------------------\n`;
    msg += `ជំរាបសួរ លោក/លោកស្រី៖ *${member.name}*\n\n`;

    if (type === 'balance') {
      msg += `សូមជូនដំណឹងអំពីសមតុល្យឥណទានរបស់លោកអ្នក៖\n`;
      msg += `• ប្រាក់កម្ចីសរុប៖ ${member.totalLoanIssued.toLocaleString()} ៛\n`;
      msg += `• ប្រាក់បានសងរួច៖ ${member.totalLoanRepaid.toLocaleString()} ៛\n`;
      msg += `• *សមតុល្យប្រាក់កម្ចីនៅសល់៖ ${member.currentLoanBalance.toLocaleString()} ៛*\n\n`;
      msg += `សូមលោកអ្នករៀបចំសងត្រឡប់ទៅតាមកាលកំណត់សហគមន៍។\n`;
    } else if (type === 'interest') {
      // Estimate monthly interest based on balance (common local group rate is 1% to 1.5% per month)
      const estimatedInterest = Math.round(member.currentLoanBalance * 0.015);
      msg += `សូមរំលឹកអំពីការបង់ការប្រាក់ប្រចាំខែ៖\n`;
      msg += `• ប្រាក់កម្ចីបច្ចុប្បន្ន៖ ${member.currentLoanBalance.toLocaleString()} ៛\n`;
      msg += `• អត្រាការប្រាក់គំរូ៖ 1.5% / ខែ\n`;
      msg += `• *ការប្រាក់ប្រចាំខែដែលត្រូវបង់៖ ${estimatedInterest.toLocaleString()} ៛*\n\n`;
      msg += `សូមលោកអ្នកមេត្តាវេរមកគណនីសហគមន៍មុនថ្ងៃកំណត់។\n`;
    } else {
      msg += `នេះជាសមតុល្យគណនីសន្សំសរុបរបស់លោកអ្នក៖\n`;
      msg += `• ប្រាក់សន្សំសរុប៖ *${member.totalSavings.toLocaleString()} ៛*\n`;
      msg += `• ចំនួនដងប្រតិបត្តិការ៖ ${member.transactionCount} ដង\n`;
      msg += `• សកម្មភាពចុងក្រោយ៖ ${member.lastActive}\n\n`;
      msg += `អរគុណដែលលោកអ្នកតែងតែជឿជាក់ទម្លាក់កាក់សន្សំជាប្រចាំសហគមន៍យើងខ្ញុំ! 🎉\n`;
    }

    msg += `-------------------------\n`;
    msg += `${customFooter}`;
    return msg;
  };

  const copyToClipboard = (text: string, memberName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(memberName);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="member-notifications-space">
      
      {/* Settings Template Panel */}
      <div className="lg:col-span-1 bg-white dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Bell className="w-5 h-5 text-emerald-500" />
          <h3 className="font-bold text-slate-800 dark:text-slate-100 font-sans text-sm">
            ប្រព័ន្ធគ្រប់គ្រងគំរូជូនដំណឹង
          </h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 font-sans">
              ប្រភេទលិខិតផ្ញើទៅសមាជិក
            </label>
            <div className="flex flex-col gap-1.5">
              {[
                { id: 'balance', label: 'រំលឹកសមតុល្យប្រាក់កម្ចី outstanding balance' },
                { id: 'interest', label: 'រំលឹកបង់ការប្រាក់ប្រចាំខែ (1.5%/month rate)' },
                { id: 'savings', label: 'សេចក្តីថ្លែងការណ៍ប្រាក់សន្សំសរុប (Savings)' }
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setNotificationType(item.id as any)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all font-sans cursor-pointer ${
                    notificationType === item.id
                      ? 'bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-950/20 dark:border-blue-900/40 dark:text-blue-400'
                      : 'border-slate-200 dark:border-slate-800 text-blue-450 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-blue-600'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-50 dark:border-slate-900 pt-4 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 font-sans">
                ក្បាលសេចក្តីជូនដំណឹង (Header Prefix)
              </label>
              <input
                type="text"
                value={customHeader}
                onChange={(e) => setCustomHeader(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all dark:text-slate-100 font-sans"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 font-sans">
                កន្ទុយសេចក្តីជូនដំណឹង (Footer Suffix)
              </label>
              <textarea
                value={customFooter}
                onChange={(e) => setCustomFooter(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all dark:text-slate-100 font-sans"
              />
            </div>
          </div>

          <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 p-4 rounded-xl text-[11px] text-amber-700 dark:text-amber-300 space-y-1 font-sans">
            <div className="flex items-center gap-1.5 font-semibold text-amber-800 dark:text-amber-400 mb-1">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>ការណែនាំចែករំលែក (Sharing Tip)៖</span>
            </div>
            <p>
              ចុចប៊ូតុង <strong>"ចម្លងសារ"</strong> លើសមាជិកដែលចង់ផ្ញើ រួចបើកកម្មវិធី <strong>Telegram, Messenger, WhatsApp, ឬ SMS</strong> ដើម្បីបិទភ្ជាប់ ផ្ញើផ្ទាល់ជូនសមាជិកម្នាក់ៗបានយ៉ាងលឿនងាយស្រួល!
            </p>
          </div>
        </div>
      </div>

      {/* Directory and Notification Generator list */}
      <div className="lg:col-span-2 bg-white dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6 space-y-4">
        <div>
          <h3 className="font-bold text-slate-800 dark:text-slate-100 font-sans text-sm">
            បញ្ជីផ្ញើលិខិតជូនដំណឹងតាមសមាជិក
          </h3>
          <p className="text-xs text-slate-400 font-sans">
            {notificationType === 'balance' || notificationType === 'interest' 
              ? `បង្ហាញតែសមាជិកដែលមានជំពាក់ប្រាក់កម្ចីសហគមន៍ (${lenders.length} នាក់)` 
              : `បង្ហាញសមាជិកសរុបទាំងអស់ (${members.length} នាក់)`}
          </p>
        </div>

        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
          {(notificationType === 'balance' || notificationType === 'interest' ? lenders : members).map((m, i) => {
            const msgBody = getNotificationText(m, notificationType);
            const isCopied = copiedId === m.name;

            return (
              <div 
                key={i} 
                className="p-4 rounded-xl border border-slate-100 dark:border-slate-900 hover:border-emerald-100 dark:hover:border-emerald-950 bg-slate-50/40 dark:bg-slate-900/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-840 dark:text-slate-100 text-sm font-sans">{m.name}</span>
                    <span className="text-[10px] bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded-md text-slate-500 font-mono">
                      {m.transactionCount} Tx
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-slate-400 font-mono">
                    <span>សន្សំ: {m.totalSavings.toLocaleString()} ៛</span>
                    <span>ខ្ចី: {m.totalLoanIssued.toLocaleString()} ៛</span>
                    {m.currentLoanBalance > 0 && (
                      <span className="text-amber-500 font-semibold">ជំពាក់: {m.currentLoanBalance.toLocaleString()} ៛</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    onClick={() => copyToClipboard(msgBody, m.name)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isCopied
                        ? 'bg-emerald-500 text-white shadow-sm'
                        : 'bg-blue-50 hover:bg-blue-105 border border-blue-200 text-blue-600 dark:bg-blue-950 dark:border-blue-900 dark:text-blue-400'
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>បានចម្លង!</span>
                      </>
                    ) : (
                      <>
                        <Clipboard className="w-3.5 h-3.5" />
                        <span>ចម្លងសារ</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}

          {(notificationType === 'balance' || notificationType === 'interest' ? lenders : members).length === 0 && (
            <div className="text-center py-12 text-slate-400 font-sans">
              មិនមានសមាជិកត្រូវជូនដំណឹងឡើយ
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
