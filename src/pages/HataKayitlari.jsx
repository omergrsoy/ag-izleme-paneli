import React from 'react';
import { Search, ShieldAlert, AlertTriangle, Clock } from 'lucide-react';

// TÜM TARİH VE SAAT FORMATLARINI SORUNSUZ İŞLEYEN AKILLI FONKSİYON
export const formatTarihZaman = (tarihInput, zamanInput) => {
    if (!tarihInput && !zamanInput) return '-';

    const tStr = String(tarihInput || '').trim();
    const zStr = String(zamanInput || '').trim();

    // 1. İhtimal: ISO 8601 Formatı (Örn: 2026-08-22T07:22:20.000Z)
    if (tStr.includes('T')) {
        const d = new Date(tStr);
        if (!isNaN(d.getTime())) {
            const tarihKismi = d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
            const saatKismi = d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            return `${tarihKismi} ${saatKismi}`;
        }
    }

    // 2. İhtimal: Tarih içinde hem tarih hem saat var (Örn: "22.08.2026 16:40:02")
    if (tStr.includes(' ') && tStr.includes(':')) {
        return tStr;
    }

    // 3. İhtimal: Tarih YYYY-MM-DD formatında (Örn: "2026-08-22")
    if (tStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
        const [yil, ay, gun] = tStr.split('-');
        const duzgunTarih = `${gun}.${ay}.${yil}`;
        const duzgunZaman = (zStr && zStr !== 'undefined' && zStr !== 'null') ? zStr : '';
        return duzgunZaman ? `${duzgunTarih} ${duzgunZaman}` : duzgunTarih;
    }

    // 4. İhtimal: Tarih zaten DD.MM.YYYY formatında (Örn: "22.08.2026")
    const duzgunZaman = (zStr && zStr !== 'undefined' && zStr !== 'null') ? zStr : '';
    return duzgunZaman ? `${tStr} ${duzgunZaman}` : tStr;
};

export default function HataKayitlari({ filtreliAlarmlar, alarmArama, setAlarmArama, alarmSeviyeFiltre, setAlarmSeviyeFiltre,
    alarmDurumFiltre, setAlarmDurumFiltre, alarmSiralama, setAlarmSiralama, kullaniciRol, setAlarmEkleModalAcik, setSeciliAlarmModal,
    koyuTema }) {

    return (
        <div className="space-y-6">
            <div className={`p-4 rounded-3xl border shadow-sm flex flex-col md:flex-row gap-4 ${koyuTema ? 'bg-[#0f172a] border-slate-800' : 'bg-white border-slate-200'}`}>
                <div className="flex-1 relative">
                    <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input type="text" placeholder="Cihaz İsmi veya Mesaj Ara..." value={alarmArama} onChange={e => setAlarmArama(e.target.value)} className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500 ${koyuTema ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`} />
                </div>
                <div className="flex flex-wrap gap-2">
                    <select value={alarmSeviyeFiltre} onChange={e => setAlarmSeviyeFiltre(e.target.value)} className={`p-3 rounded-xl border text-sm font-bold outline-none ${koyuTema ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}><option value="Tümü">Tüm Seviyeler</option><option value="Kritik">Kritik</option><option value="Uyarı">Uyarı</option><option value="Bilgi">Bilgi</option></select>
                    <select value={alarmDurumFiltre} onChange={e => setAlarmDurumFiltre(e.target.value)} className={`p-3 rounded-xl border text-sm font-bold outline-none ${koyuTema ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}><option value="Tümü">Tüm Durumlar</option><option value="Devam Ediyor">Devam Edenler</option><option value="Çözüldü">Çözülmüş Olanlar</option></select>
                    <select value={alarmSiralama} onChange={e => setAlarmSiralama(e.target.value)} className={`p-3 rounded-xl border text-sm font-bold outline-none border-indigo-500 text-indigo-500 ${koyuTema ? 'bg-indigo-500/10' : 'bg-indigo-50'}`}><option value="tarihZamanDesc">En Yeni Kayıtlar</option><option value="tarihZamanAsc">En Eski Kayıtlar</option><option value="cihaz">Cihaza Göre</option><option value="seviye">Önem Seviyesine Göre</option></select>
                    <button disabled={kullaniciRol === 'intern'} onClick={() => setAlarmEkleModalAcik(true)} className={`flex items-center px-4 py-3 rounded-xl text-sm font-bold text-white shadow-md transition-all ${kullaniciRol === 'intern' ? 'opacity-30 cursor-not-allowed bg-slate-600' : 'bg-indigo-600 hover:bg-indigo-700'}`}>+ Yeni Hata Kaydı</button>
                </div>
            </div>

            <div className="space-y-4">
                {filtreliAlarmlar?.map(a => {
                    const isAktif = a.aktif === true || a.aktif === 1 || String(a.aktif) === '1' || String(a.aktif) === 'true';

                    return (
                        <div key={a.id || a.AlarmID} onClick={(e) => { e.stopPropagation(); setSeciliAlarmModal(a); }} className={`p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between shadow-sm cursor-pointer transition-all hover:scale-[1.01] ${koyuTema ? 'bg-[#0f172a] border-slate-800' : 'bg-white border-slate-200'} ${isAktif ? 'border-l-4 border-l-rose-500' : `border-l-4 ${koyuTema ? 'border-l-slate-700 opacity-75' : 'border-l-emerald-500 opacity-80'}`}`}>
                            <div className="flex items-start space-x-5">
                                <div className={`p-3 rounded-xl mt-0.5 ${a.seviye === 'Kritik' ? 'bg-rose-500/10 text-rose-500' : a.seviye === 'Uyarı' ? 'bg-amber-500/10 text-amber-500' : 'bg-blue-500/10 text-blue-500'}`}>{a.seviye === 'Kritik' ? <ShieldAlert size={24} /> : <AlertTriangle size={24} />}</div>
                                <div>
                                    <div className="flex items-center space-x-3 mb-1.5"><h4 className="font-black text-base">{a.cihaz_adi || a.cihaz}</h4><span className={`text-[10px] px-2.5 py-0.5 rounded-md font-black uppercase tracking-wider ${a.seviye === 'Kritik' ? 'bg-rose-500 text-white' : a.seviye === 'Uyarı' ? 'bg-amber-500 text-slate-900' : 'bg-blue-500 text-white'}`}>{a.seviye}</span></div>
                                    <p className={`text-sm font-medium ${koyuTema ? 'text-slate-400' : 'text-slate-600'}`}>{a.mesaj}</p>
                                </div>
                            </div>
                            <div className="mt-4 md:mt-0 flex flex-col items-end space-y-1.5">
                                {/* TARİH VE SAAT ARTIK STANDART VE KUSURSUZ GÖSTERİLİYOR */}
                                <span className="text-slate-400 text-xs font-bold flex items-center">
                                    <Clock size={12} className="mr-1.5" />
                                    {formatTarihZaman(a.tarih || a.tarih_saat, a.zaman)}
                                </span>
                                <span className={`text-xs font-black uppercase tracking-wider ${isAktif ? 'text-rose-500' : 'text-emerald-500'}`}>{isAktif ? 'DEVAM EDİYOR' : 'ÇÖZÜLDÜ'}</span>
                            </div>
                        </div>
                    );
                })}
                {filtreliAlarmlar?.length === 0 && <div className="p-8 text-center text-slate-500 font-bold bg-[#0f172a] rounded-3xl border border-slate-800">Aradığınız kriterlere uygun kayıt bulunamadı.</div>}
            </div>
        </div>
    );
}