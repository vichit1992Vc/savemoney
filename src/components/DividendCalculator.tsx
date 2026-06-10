import React, { useState, useMemo } from 'react';
import { Member } from '../types';
import { DollarSign, Copy, Check, Users, Sparkles, TrendingUp, Info } from 'lucide-react';

interface DividendCalculatorProps {
  members: Member[];
  totalInterestCollected: number;
}

export default function DividendCalculator({ members, totalInterestCollected }: DividendCalculatorProps) {
  const [profitPool, setProfitPool] = useState<number>(0);
  const [distributeMode, setDistributeMode] = useState<'savings' | 'interest'>('savings');
  const [hasCopied, setHasCopied] = useState(false);
  const [search, setSearch] = useState('');

  // Automatically initialize profit pool to total interest collected if it's 0
  React.useEffect(() => {
    if (profitPool === 0 && totalInterestCollected > 0) {
      setProfitPool(totalInterestCollected);
    }
  }, [totalInterestCollected]);

  // Aggregate values
  const totalCombinedSavings = useMemo(() => {
    return members.reduce((sum, m) => sum + m.totalSavings, 0);
  }, [members]);

  const totalCombinedInterestContributed = useMemo(() => {
    return members.reduce((sum, m) => sum + m.totalInterestPaid, 0);
  }, [members]);

  // Distribution calculations
  const distributions = useMemo(() => {
    const divisor = distributeMode === 'savings' ? totalCombinedSavings : totalCombinedInterestContributed;
    if (divisor === 0) return [];

    return members.map(m => {
      const weight = distributeMode === 'savings' ? m.totalSavings : m.totalInterestPaid;
      const ratio = weight / divisor;
      const dividendVal = ratio * profitPool;

      return {
        name: m.name,
        netSavings: m.totalSavings,
        interestPaid: m.totalInterestPaid,
        ratio: ratio * 100,
        dividend: Math.round(dividendVal)
      };
    }).sort((a, b) => b.dividend - a.dividend);
  }, [members, profitPool, distributeMode, totalCombinedSavings, totalCombinedInterestContributed]);

  const filteredDistributions = useMemo(() => {
    if (!search.trim()) return distributions;
    return distributions.filter(item => item.name.toLowerCase().includes(search.toLowerCase()));
  }, [distributions, search]);

  // Generate copyable text for Telegram announcement
  const handleCopyBreakdown = () => {
    let text = `📢 សេចក្តីរាយការណ៍ស្តីពី៖ ការបែងចែកភាគលាភប្រចាំឆ្នាំ ៛\n`;
    text += `📅 កាលបរិច្ឆេទគណនា៖ ${new Date().toLocaleDateString('kh-KH')}\n`;
    text += `💰 ប្រាក់ចំណេញបែងចែកសរុប៖ ${profitPool.toLocaleString()} ៛\n`;
    text += `📊 របៀបបែងចែក៖ ផ្អែកលើ ${distributeMode === 'savings' ? 'សមតុល្យទឹកប្រាក់សន្សំសរុប' : 'សមតុល្យការប្រាក់បានបង់'}\n`;
    text += `=========================\n\n`;

    distributions.forEach((d, index) => {
      if (d.dividend > 0) {
        text += `${index + 1}. លោក/លោកស្រី៖ ${d.name}\n`;
        text += `   • ប្រាក់សន្សំ៖ ${d.netSavings.toLocaleString()} ៛\n`;
        text += `   • ភាគហ៊ុន៖ ${d.ratio.toFixed(2)}%\n`;
        text += `   • ភាគលាភទទួលបាន៖ 🎉 ${d.dividend.toLocaleString()} ៛\n`;
        text += `-------------------------\n`;
      }
    });

    text += `\nសូមសមាជិកទាំងអស់ពិនិត្យសមតុល្យឡើងវិញ។ បើមានចម្ងល់សូមទាក់ទងមកកាន់គណៈកម្មការសន្សំ។ សូមអរគុណ! 🙏`;

    navigator.clipboard.writeText(text);
    setHasCopied(true);
    setTimeout(() => setHasCopied(false), 2500);
  };

  return (
    <div className="space-y-6" id="dividend-calculator-section">
      {/* Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Parameters input */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-emerald-500" />
            <h3 className="font-bold text-slate-800 dark:text-slate-100 font-sans text-sm">
              ការកំណត់បែងចែកភាគលាភ
            </h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 font-sans">
                ចំនួនប្រាក់ចំណេញសរុបត្រូវចែក (៛)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={profitPool === 0 ? '' : profitPool}
                  onChange={(e) => setProfitPool(Number(e.target.value) || 0)}
                  placeholder="ឧ. 1,000,000"
                  className="w-full pl-3 pr-10 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 font-mono outline-none transition-all dark:text-slate-100"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">៛</span>
              </div>
              <button
                onClick={() => setProfitPool(totalInterestCollected)}
                className="text-[10px] text-blue-600 dark:text-blue-400 font-sans font-bold hover:underline mt-1.5 flex items-center gap-1 cursor-pointer"
              >
                <TrendingUp className="w-3 h-3" />
                ប្រើប្រាស់ការប្រាក់សរុប ({totalInterestCollected.toLocaleString()} ៛)
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 font-sans">
                វិធីសាស្ត្របែងចែកភាគហ៊ុន
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDistributeMode('savings')}
                  className={`px-3 py-2 text-xs rounded-xl border font-bold transition-all font-sans text-center cursor-pointer ${
                    distributeMode === 'savings'
                      ? 'bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-950/30 dark:border-blue-900/50 dark:text-blue-400'
                      : 'border-slate-200 dark:border-slate-800 text-blue-450 hover:bg-slate-50 dark:hover:bg-slate-920 hover:text-blue-600'
                  }`}
                >
                  សមតុល្យប្រាក់សន្សំ
                </button>
                <button
                  type="button"
                  onClick={() => setDistributeMode('interest')}
                  className={`px-3 py-2 text-xs rounded-xl border font-bold transition-all font-sans text-center cursor-pointer ${
                    distributeMode === 'interest'
                      ? 'bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-950/30 dark:border-blue-900/50 dark:text-blue-400'
                      : 'border-slate-200 dark:border-slate-800 text-blue-450 hover:bg-slate-50 dark:hover:bg-slate-920 hover:text-blue-600'
                  }`}
                >
                  ការប្រាក់ដែលបានបង់
                </button>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40 p-3.5 rounded-xl text-[11px] text-blue-700 dark:text-blue-300 space-y-1.5 font-sans leading-relaxed">
            <div className="flex items-center gap-1.5 font-semibold">
              <Info className="w-3.5 h-3.5 text-blue-500" />
              <span>រូបមន្តគណនាភាគលាភ៖</span>
            </div>
            <p>
              ភាគលាភសមាជិក = (ចំនួនប្រាក់សន្សំ / ប្រាក់សន្សំសរុបសហគមន៍) * ប្រាក់ចំណេញសរុប
            </p>
            <p className="text-[10px] text-blue-500 block">
              * ប្រព័ន្ធចែករំលែកភាគទុនិកដោយស្វ័យប្រវត្តិតាមសមាមាត្រ % ភាគហ៊ុនពិតប្រាកដ។
            </p>
          </div>
        </div>

        {/* Global Summary Info Card */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100 font-sans text-sm">
                លទ្ធផលសង្ខេបនៃការបែងចែកចំណេញ
              </h3>
              <p className="text-xs text-slate-400 font-sans">សង្ខេបចំណែកដើម្បីចែករំលែកដល់សមាជិកទាំងអស់</p>
            </div>
            <button
              onClick={handleCopyBreakdown}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950 border border-blue-200 dark:border-blue-900 text-blue-600 dark:text-blue-400 font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
            >
              {hasCopied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-500 font-bold" />
                  <span>បានចម្លងរួច!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-blue-500 font-bold" />
                  <span>ចម្លងរបាយការណ៍បែងចែក</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 my-6">
            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 block mb-1 font-sans">ប្រាក់សន្សំសរុប (Combined)</span>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100 font-mono">
                {totalCombinedSavings.toLocaleString()} ៛
              </span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 block mb-1 font-sans">ការប្រាក់ប្រមូលបាន (Collected Interest)</span>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100 font-mono">
                {totalCombinedInterestContributed.toLocaleString()} ៛
              </span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 col-span-2 sm:col-span-1">
              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 block mb-1 font-sans">ចំនួនប្រាក់ត្រូវចែក (to Distribute)</span>
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                {profitPool.toLocaleString()} ៛
              </span>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 dark:text-slate-500 font-sans border-t border-slate-100 dark:border-slate-900 pt-3.5 flex items-center justify-between">
            <span>ចំនួនសមាជិក៖ {members.length} នាក់</span>
            <span>ចំណែកខ្ពស់បំផុត៖ {distributions.length > 0 ? `${distributions[0].dividend.toLocaleString()} ៛` : '0 ៛'}</span>
          </div>
        </div>

      </div>

      {/* Result Grid Table Sheet */}
      <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h4 className="font-bold text-slate-800 dark:text-slate-100 font-sans text-sm">
            តារាងលទ្ធផលភាគលាភជាក់ស្តែង (Individual Dividend Metrics)
          </h4>
          <input
            type="text"
            placeholder="ស្វែងរកសមាជិក..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-lg outline-none font-sans max-w-xs w-full"
          />
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-100 dark:border-slate-900">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 uppercase text-[9px] font-bold tracking-wider font-sans border-b border-slate-100 dark:border-slate-900">
                <th className="py-2.5 px-4">ឈ្មោះសមាជិក</th>
                <th className="py-2.5 px-4 text-right">ប្រាក់សន្សំបច្ចុប្បន្ន</th>
                <th className="py-2.5 px-4 text-right">ការប្រាក់បានបង់</th>
                <th className="py-2.5 px-4 text-right">អត្រាភាគហ៊ុន (%)</th>
                <th className="py-2.5 px-4 text-right text-emerald-600 dark:text-emerald-400">ភាគលាភដែលទទួលបាន (៛)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-900 text-xs text-slate-700 dark:text-slate-300">
              {filteredDistributions.map((row, index) => (
                <tr key={index} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/20 transition-colors">
                  <td className="py-2.5 px-4 font-sans font-bold text-slate-800 dark:text-slate-100">
                    {row.name}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono text-slate-600 dark:text-slate-400">
                    {row.netSavings.toLocaleString()} ៛
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono text-slate-600 dark:text-slate-400">
                    {row.interestPaid.toLocaleString()} ៛
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono text-slate-500 dark:text-slate-400 font-semibold">
                    {row.ratio.toFixed(2)} %
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {row.dividend.toLocaleString()} ៛
                  </td>
                </tr>
              ))}
              {filteredDistributions.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-400 font-sans">
                    មិនមានទិន្នន័យដើម្បីបង្ហាញឡើយ
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
