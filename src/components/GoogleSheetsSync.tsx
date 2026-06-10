import React, { useState, useEffect } from 'react';
import { 
  googleSignIn, 
  googleSignOut, 
  initAuth, 
  getAccessToken 
} from '../lib/googleAuth';
import { 
  createAndPopulateGoogleSheet, 
  syncToExistingGoogleSheet 
} from '../lib/googleSheets';
import { Transaction } from '../types';
import { 
  FileSpreadsheet, 
  CloudSun, 
  RefreshCw, 
  ExternalLink, 
  LogOut, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';

interface GoogleSheetsSyncProps {
  transactions: Transaction[];
}

const STORAGE_SHEET_ID_KEY = 'connected_google_sheet_id';
const STORAGE_SHEET_URL_KEY = 'connected_google_sheet_url';
const STORAGE_LAST_SYNC_KEY = 'connected_google_sheet_last_sync';

export default function GoogleSheetsSync({ transactions }: GoogleSheetsSyncProps) {
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [statusType, setStatusType] = useState<'info' | 'success' | 'error'>('info');

  // Load spreadsheet info from localStorage
  const [sheetId, setSheetId] = useState<string | null>(() => localStorage.getItem(STORAGE_SHEET_ID_KEY));
  const [sheetUrl, setSheetUrl] = useState<string | null>(() => localStorage.getItem(STORAGE_SHEET_URL_KEY));
  const [lastSync, setLastSync] = useState<string | null>(() => localStorage.getItem(STORAGE_LAST_SYNC_KEY));

  // Initialize Firebase Auth listener
  useEffect(() => {
    initAuth(
      (currentUser, accessToken) => {
        setUser(currentUser);
        setToken(accessToken);
      },
      () => {
        setUser(null);
        setToken(null);
      }
    );
  }, []);

  const handleSignIn = async () => {
    setIsLoading(true);
    setStatusMessage('កំពុងភ្ជាប់ទៅកាន់ Google Cloud...');
    setStatusType('info');
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        setStatusMessage('បានភ្ជាប់ជាមួយ Google Account ជោគជ័យ!');
        setStatusType('success');
      }
    } catch (err: any) {
      console.error(err);
      setStatusMessage('ការភ្ជាប់ Google Accounts មិនបានសម្រេចឡើយ។');
      setStatusType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    setIsLoading(true);
    try {
      await googleSignOut();
      setUser(null);
      setToken(null);
      setStatusMessage('បានចាកចេញពីគណនី Google!');
      setStatusType('info');
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateNewSheet = async () => {
    if (!token) {
      // If token expired in-memory, sign in again
      setStatusMessage('Token ហួសសុពលភាព សូមចុចភ្ជាប់គណនីម្តងទៀត។');
      setStatusType('error');
      return;
    }

    setIsLoading(true);
    setStatusMessage('កំពុងបង្កើត Google Sheet ថ្មី និងផ្ទុកទិន្នន័យ...');
    setStatusType('info');

    try {
      const result = await createAndPopulateGoogleSheet(token, transactions);
      
      setSheetId(result.spreadsheetId);
      setSheetUrl(result.spreadsheetUrl);
      const currentTimeString = new Date().toLocaleString('kh-KH', { hour12: true });
      setLastSync(currentTimeString);

      // Save to localStorage
      localStorage.setItem(STORAGE_SHEET_ID_KEY, result.spreadsheetId);
      localStorage.setItem(STORAGE_SHEET_URL_KEY, result.spreadsheetUrl);
      localStorage.setItem(STORAGE_LAST_SYNC_KEY, currentTimeString);

      setStatusMessage('បានបង្កើត និងបញ្ចូលទិន្នន័យដំបូងក្នុង Google Sheet រួចរាល់!');
      setStatusType('success');
    } catch (err: any) {
      console.error(err);
      setStatusMessage(err.message || 'បរាជ័យក្នុងការបង្កើត Google Spreadsheet។');
      setStatusType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSyncData = async () => {
    if (!token || !sheetId) {
      setStatusMessage('សូមភ្ជាប់គណនី និងបង្កើត Sheet ជាមុនសិន។');
      setStatusType('error');
      return;
    }

    setIsLoading(true);
    setStatusMessage('កំពុងធ្វើសមកាលកម្ម (Sync) ទៅកាន់ Google Sheet...');
    setStatusType('info');

    try {
      await syncToExistingGoogleSheet(token, sheetId, transactions);
      
      const currentTimeString = new Date().toLocaleString('kh-KH', { hour12: true });
      setLastSync(currentTimeString);
      localStorage.setItem(STORAGE_LAST_SYNC_KEY, currentTimeString);

      setStatusMessage('ធ្វើសមកាលកម្មទិន្នន័យ (Sync) ជោគជ័យទាំងស្រុង!');
      setStatusType('success');
    } catch (err: any) {
      console.error(err);
      setStatusMessage(err.message || 'បរាជ័យក្នុងការធ្វើសមកាលកម្ម។');
      setStatusType('error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="google-sheets-sync-widget" className="bg-slate-900 border border-slate-800 text-slate-100 p-6 rounded-2xl shadow-xl space-y-5 relative overflow-hidden">
      {/* Decorative ambient background */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600/20 text-indigo-400 p-2.5 rounded-xl border border-indigo-500/20 shadow-sm">
            <FileSpreadsheet className="w-5.5 h-5.5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-100 font-sans tracking-tight">
              ធ្វើសមកាលកម្មជាមួយ Google Sheets
            </h4>
            <p className="text-[11px] text-slate-400 font-sans">
              ភ្ជាប់ជាមួយ Google Drive ដើម្បីរក្សាទិន្នន័យស្វ័យប្រវត្តិ
            </p>
          </div>
        </div>
        
        {user && (
          <span className="text-[9px] bg-indigo-600/35 text-indigo-300 font-medium px-2 py-0.5 rounded-full border border-indigo-500/20 font-sans flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5" /> ភ្ជាប់រួចរាល់
          </span>
        )}
      </div>

      {/* Connection Info State */}
      {!user ? (
        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 flex flex-col items-center justify-center text-center py-6 space-y-3">
          <p className="text-xs text-slate-400 font-sans max-w-[280px]">
            សូមចុចភ្ជាប់គណនី Google របស់អ្នក ដើម្បីអនុញ្ញាតឱ្យប្រព័ន្ធនាំចេញទិន្នន័យទៅកាន់ Google Sheets ។
          </p>
          <button
            onClick={handleSignIn}
            disabled={isLoading}
            className="w-full max-w-[200px] flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-50/90 hover:bg-blue-100 text-blue-600 border border-blue-200 font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <FileSpreadsheet className="w-4 h-4" />
            )}
            <span>ភ្ជាប់ជាមួយ Google</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-slate-950 p-3.5 rounded-xl border border-slate-800">
            <div className="flex items-center gap-2.5">
              {user.photoURL ? (
                <img 
                  src={user.photoURL} 
                  alt={user.displayName} 
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full border border-slate-700" 
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-indigo-650 text-white flex items-center justify-center font-bold text-xs">
                  {user.displayName?.charAt(0) || 'U'}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-200 truncate font-sans">{user.displayName}</p>
                <p className="text-[10px] text-slate-400 truncate font-sans">{user.email}</p>
              </div>
            </div>
            
            <button
              onClick={handleSignOut}
              className="p-1.5 hover:bg-slate-900 border border-blue-900 hover:border-blue-700 rounded-lg text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
              title="ចាកចេញពីគណនី"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Connected Sheet Information */}
          {sheetUrl ? (
            <div className="bg-emerald-950/20 border border-emerald-900/45 p-4 rounded-xl space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[9px] uppercase tracking-wider font-bold text-emerald-450 font-sans">តំណភ្ជាប់សន្លឹកកិច្ចការ</span>
                  <h5 className="text-xs font-bold text-slate-200 mt-0.5 line-clamp-1 font-sans">
                    សៀវភៅកត់ត្រាសហគមន៍សន្សំប្រាក់
                  </h5>
                </div>
                <a 
                  href={sheetUrl} 
                  target="_blank" 
                  rel="noreferrer"
                  className="flex items-center gap-1 text-[10px] text-blue-400 hover:text-blue-300 font-bold font-sans cursor-pointer bg-blue-900/10 p-1 px-2.5 rounded-lg border border-blue-500/20"
                >
                  <span>បើកមើល</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {lastSync && (
                <div className="flex items-center justify-between text-[10px] border-t border-emerald-900/30 pt-2 text-slate-400 font-sans">
                  <span>សមកាលកម្មចុងក្រោយ៖</span>
                  <span className="font-mono text-emerald-400 font-bold">{lastSync}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={handleSyncData}
                  disabled={isLoading}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 bg-blue-950 hover:bg-blue-900 text-blue-400 border border-blue-900 font-bold text-[11px] rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-50 font-sans"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  <span>Sync ទិន្នន័យ</span>
                </button>

                <button
                  onClick={handleCreateNewSheet}
                  disabled={isLoading}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-blue-900 text-blue-400 hover:text-blue-300 font-bold text-[11px] rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-50 font-sans"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-blue-450" />
                  <span>បង្កើត Sheet ថ្មី</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-center py-5 space-y-3">
              <p className="text-xs text-slate-400 font-sans">
                អ្នកមិនទាន់បានបភ្ជាប់ឬបង្កើតឯកសារ Google Sheet នៅឡើយទេ។
              </p>
              <button
                onClick={handleCreateNewSheet}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-600 font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50 font-sans"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <FileSpreadsheet className="w-4 h-4" />
                )}
                <span>បង្កើត Google Sheet ថ្មី</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Toast status alert inline */}
      {statusMessage && (
        <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 font-sans ${
          statusType === 'success' ? 'bg-emerald-950/40 border-emerald-900/50 text-emerald-300' :
          statusType === 'error' ? 'bg-rose-950/40 border-rose-900/50 text-rose-350' :
          'bg-slate-950/65 border-slate-800 text-indigo-300'
        }`}>
          {statusType === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> :
           statusType === 'error' ? <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" /> :
           <RefreshCw className="w-4 h-4 text-indigo-400 animate-spin shrink-0" />}
          <p className="font-medium shrink">{statusMessage}</p>
        </div>
      )}
    </div>
  );
}
