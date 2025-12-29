import React, { useRef, useState } from 'react';
import { X, Download, Upload, Trash2, Copy, Check, Shield } from 'lucide-react';
import { BingoalCard } from '../types';
import { APP_PASSWORD } from '../constants';

interface SettingsModalProps {
  onClose: () => void;
  onImport: (data: BingoalCard[]) => void;
  onReset: () => void;
  cardData: BingoalCard[];
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ onClose, onImport, onReset, cardData }) => {
  const [activeTab, setActiveTab] = useState<'data' | 'security'>('data');
  const [copied, setCopied] = useState(false);
  const [pwCurrent, setPwCurrent] = useState('');
  const [pwNew, setPwNew] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const dataStr = JSON.stringify(cardData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `family-bingoal-backup-2026.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleCopyState = () => {
    const dataStr = JSON.stringify(cardData);
    const base64 = btoa(unescape(encodeURIComponent(dataStr)));
    navigator.clipboard.writeText(base64);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        if (Array.isArray(json)) {
          onImport(json);
          onClose();
        }
      } catch (err) {
        alert("Error parsing the file.");
      }
    };
    reader.readAsText(file);
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess(false);
    const customPassword = localStorage.getItem('bingoal_v1_access_key');
    const storedPw = customPassword || APP_PASSWORD;
    if (pwCurrent !== storedPw) {
      setPwError('Current password is incorrect.');
      return;
    }
    localStorage.setItem('bingoal_v1_access_key', pwNew);
    setPwSuccess(true);
    setPwCurrent('');
    setPwNew('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex border-b border-gray-100 overflow-x-auto no-scrollbar">
          <button 
            onClick={() => setActiveTab('data')}
            className={`flex-1 min-w-[100px] py-4 text-[10px] font-black uppercase tracking-widest transition-colors ${activeTab === 'data' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-400'}`}
          >
            Data
          </button>
          <button 
            onClick={() => setActiveTab('security')}
            className={`flex-1 min-w-[100px] py-4 text-[10px] font-black uppercase tracking-widest transition-colors ${activeTab === 'security' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-400'}`}
          >
            Security
          </button>
          <button onClick={onClose} className="p-4 hover:bg-gray-50 transition-colors shrink-0">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="p-6 max-h-[70vh] overflow-y-auto">
          {activeTab === 'data' && (
            <div className="space-y-6">
              <section>
                <h4 className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] mb-4">Local Operations</h4>
                <div className="grid grid-cols-1 gap-3">
                  <button onClick={handleExport} className="flex items-center gap-3 w-full p-4 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-2xl transition-colors font-bold text-sm">
                    <Download className="w-5 h-5" />
                    <div className="text-left"><p>Export Backup</p><p className="text-[10px] font-medium opacity-60">Download JSON file</p></div>
                  </button>
                  <button onClick={handleCopyState} className="flex items-center gap-3 w-full p-4 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-2xl transition-colors font-bold text-sm">
                    {copied ? <Check className="w-5 h-5 text-emerald-500" /> : <Copy className="w-5 h-5" />}
                    <div className="text-left"><p>{copied ? 'Copied!' : 'Copy to Clipboard'}</p><p className="text-[10px] font-medium opacity-60">Copy encoded text</p></div>
                  </button>
                  <button onClick={handleImportClick} className="flex items-center gap-3 w-full p-4 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-2xl transition-colors font-bold text-sm">
                    <Upload className="w-5 h-5" />
                    <div className="text-left"><p>Import File</p><p className="text-[10px] font-medium opacity-60">Upload JSON backup</p></div>
                  </button>
                  <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={handleFileChange} />
                </div>
              </section>

              <section className="pt-6 border-t border-gray-100">
                <h4 className="text-[10px] font-black uppercase text-rose-400 tracking-[0.2em] mb-4">Danger Zone</h4>
                <button onClick={() => { if(confirm("Wipe all 6 family boards? This cannot be undone.")) onReset(); }} className="flex items-center gap-3 w-full p-4 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-2xl transition-colors font-bold text-sm">
                  <Trash2 className="w-5 h-5" />
                  <div className="text-left"><p>Reset All Boards</p><p className="text-[10px] font-medium opacity-60">Start fresh for everyone</p></div>
                </button>
              </section>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6">
              <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex gap-3">
                <Shield className="w-6 h-6 text-amber-600 shrink-0" />
                <p className="text-xs text-amber-800 leading-relaxed font-medium">
                  <strong>Access Code:</strong> This password protects your boards on this device.
                </p>
              </div>

              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase ml-1 tracking-widest">Current Password</label>
                  <input 
                    type="password"
                    value={pwCurrent}
                    onChange={(e) => setPwCurrent(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase ml-1 tracking-widest">New Password</label>
                  <input 
                    type="password"
                    value={pwNew}
                    onChange={(e) => setPwNew(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none"
                  />
                </div>
                {pwError && <p className="text-xs font-black text-rose-500 uppercase tracking-tighter">{pwError}</p>}
                {pwSuccess && <p className="text-xs font-black text-emerald-600 uppercase tracking-tighter">Updated!</p>}
                <button type="submit" className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase hover:bg-black shadow-xl shadow-gray-100">
                  Update Password
                </button>
              </form>
            </div>
          )}
        </div>

        <div className="p-6 bg-gray-50/50 border-t border-gray-100">
          <button onClick={onClose} className="w-full py-4 rounded-2xl bg-white border border-gray-200 text-gray-900 font-black text-xs uppercase hover:bg-gray-50 transition-colors">
            Close Panel
          </button>
        </div>
      </div>
    </div>
  );
};