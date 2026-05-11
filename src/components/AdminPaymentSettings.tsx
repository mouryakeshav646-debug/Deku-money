import React, { useState, useEffect } from 'react';
import { Camera, Save, Smartphone, QrCode } from 'lucide-react';
import { apiFetch } from '../lib/api';

export default function AdminPaymentSettings() {
  const [upiId, setUpiId] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await apiFetch('/api/payment/settings');
      if (res.ok) {
        const data = await res.json();
        setUpiId(data.upiId);
        setQrCodeUrl(data.qrCodeUrl);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await apiFetch('/api/admin/payment/settings', {
        method: 'POST',
        body: JSON.stringify({ upiId, qrCodeUrl })
      });
      if (res.ok) {
        alert('Payment settings updated successfully!');
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to update settings');
      }
    } catch (err) {
      alert('Network error');
    } finally {
      setSaving(false);
    }
  };

  const handleQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setQrCodeUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (loading) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-muted uppercase tracking-[0.2em] px-1">Receiver UPI ID</label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted">
              <Smartphone size={16} />
            </div>
            <input 
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="admin@upi"
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm font-bold text-white focus:border-gold/50 outline-none transition-all"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black text-muted uppercase tracking-[0.2em] px-1">QR Code (Image/Base64)</label>
          <div className="flex gap-4">
             <div className="w-24 h-24 bg-white rounded-xl overflow-hidden flex items-center justify-center border border-white/10">
                {qrCodeUrl ? (
                  <img src={qrCodeUrl} alt="QR Preview" className="w-full h-full object-contain" />
                ) : (
                  <QrCode size={32} className="text-muted opacity-20" />
                )}
             </div>
             <div className="flex-1 flex flex-col justify-center">
                <div className="relative">
                   <button className="bg-white/5 border border-white/10 text-white px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-white/10 transition-all cursor-pointer">
                      <Camera size={14} /> Upload QR
                   </button>
                   <input 
                     type="file"
                     accept="image/*"
                     onChange={handleQrUpload}
                     className="absolute inset-0 opacity-0 cursor-pointer"
                   />
                </div>
                <p className="text-[8px] text-muted font-bold uppercase tracking-widest mt-2 px-1">PNG, JPG or SVG Max 2MB</p>
             </div>
          </div>
        </div>
      </div>

      <button 
        onClick={handleSave}
        disabled={saving}
        className="w-full bg-gold text-black py-4 rounded-xl font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 shadow-xl shadow-gold/20 active:scale-95 transition-all disabled:opacity-50"
      >
        <Save size={16} /> {saving ? 'Saving...' : 'Save Settings'}
      </button>
    </div>
  );
}
