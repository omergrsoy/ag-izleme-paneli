import React, { useRef } from 'react';
import { Network, Wifi, Activity, Router, Shield, Server, CheckCircle2, CheckCircle, XCircle, ArrowRightLeft, Layers, ShieldAlert, AlertTriangle, TrendingUp } from 'lucide-react';
import MetrikGrafigi from '../components/MetrikGrafigi';
import './css/Dashboard.css';

const CihazIkonu = ({ tip, className }) => {
    if (tip === 'Firewall') return <Shield className={className} />;
    if (tip === 'Router') return <Router className={className} />;
    if (tip === 'Switch') return <Activity className={className} />;
    if (tip === 'AP' || tip === 'Access Point') return <Wifi className={className} />;
    return <Server className={className} />;
};

export default function Dashboard({
    cihazlar = [],
    baglantilar = [],
    portlar = [],
    alarmlar = [],
    loglar = [],
    genelOrtalamaSkor = 85,
    zamanCizelgesi = ['10:00', '10:05', '10:10', '10:15', '10:20', '10:25', '10:30'],
    cihazSkorlari = {},
    ayarFormu = { cpuEsigi: 90, ramEsigi: 85 },
    koyuTema,
    handleSekmeDegistir,
    setAktifSekme,
    setFiltreTip,
    setFiltreDurum,
    setSiralama,
    setPortTipFiltre,
    setTopolojiFiltre,
    setSeciliCihazModal,
    setSeciliAlarmModal
}) {

    const formatTarih = (tarihMetni) => {
        if (!tarihMetni) return '-';
        const d = new Date(tarihMetni);
        if (isNaN(d.getTime())) return tarihMetni;
        return d.toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    };

    const matrisRef = useRef(null);

    const istatistikler = {
        apCount: cihazlar.filter(c => c.tip === 'AP' || c.tip === 'Access Point').length,
        switchCount: cihazlar.filter(c => c.tip === 'Switch').length,
        routerCount: cihazlar.filter(c => c.tip === 'Router').length,
        firewallCount: cihazlar.filter(c => c.tip === 'Firewall').length,
        sunucuCount: cihazlar.filter(c => c.tip === 'Sunucu').length,
        toplamCihaz: cihazlar.length,
        aktifCihaz: cihazlar.filter(c => c.durum === 'Online' || c.durum === 'Aktif').length,
        pasifCihaz: cihazlar.filter(c => c.durum !== 'Online' && c.durum !== 'Aktif').length,
    };

    const portOzeti = (tip) => {
        const tipPortlari = portlar.filter((port) => port.tip === tip);
        const aktifPortSayisi = tipPortlari.filter((port) => port.durum === 'Aktif' || port.durum === 'Online').length;
        const toplamPortSayisi = tipPortlari.length;
        return {
            aktifPortSayisi,
            toplamPortSayisi,
            upOrani: toplamPortSayisi > 0 ? Math.round((aktifPortSayisi / toplamPortSayisi) * 100) : 0
        };
    };

    const fiberPortOzeti = portOzeti('Fiber');
    const poePortOzeti = portOzeti('PoE');
    const bakirPortOzeti = portOzeti('Bakır');

    const aktifCihazlar = cihazlar.filter(c => c.durum === 'Aktif' || c.durum === 'Online');
    const aktifSayi = aktifCihazlar.length || 1;

    const anlikCpu = Math.round(aktifCihazlar.reduce((acc, c) => acc + (c.cpu || 0), 0) / aktifSayi);
    const anlikRam = Math.round(aktifCihazlar.reduce((acc, c) => acc + (c.ram || 0), 0) / aktifSayi);
    const anlikSicaklik = Math.round(aktifCihazlar.reduce((acc, c) => acc + (c.sicaklik || 0), 0) / aktifSayi);
    const anlikGecikme = Math.round(aktifCihazlar.reduce((acc, c) => acc + (c.gecikme || 0), 0) / aktifSayi);

    const performans = {
        cpu: [35, 42, 38, 45, 50, 48, anlikCpu],
        ram: [60, 62, 61, 65, 68, 64, anlikRam],
        disk: [45, 45, 46, 46, 47, 47, 48],
        sicaklik: [40, 42, 43, 45, 46, 44, anlikSicaklik],
        gecikme: [10, 12, 11, 15, 14, 12, anlikGecikme]
    };

    return (
        // DÜZELTME 1: "y-6" yerine "space-y-6 w-full min-w-0" kullanıldı
        <div className="space-y-6 w-full min-w-0">

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

                {/* 1. Cihaz Envanteri */}
                <div onClick={() => handleSekmeDegistir('topoloji')} className={`p-6 rounded-3xl border shadow-sm flex flex-col justify-between cursor-pointer transition-transform hover:scale-105 min-w-0 ${koyuTema ? 'bg-[#0f172a] border-slate-800' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center space-x-4 mb-4">
                        <div className="p-3.5 rounded-2xl border bg-blue-500/10 text-blue-500 border-blue-500/20"><Network size={24} /></div>
                        <div><span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-1">Ağ Envanteri</span><span className="text-2xl font-black tracking-tight">{istatistikler.toplamCihaz} Cihaz</span></div>
                    </div>
                    <div className={`grid grid-cols-3 gap-2 text-[10px] font-bold pt-4 border-t ${koyuTema ? 'border-slate-800 text-slate-300' : 'border-slate-100 text-slate-600'}`}>
                        <div onClick={(e) => { e.stopPropagation(); handleSekmeDegistir('cihazlar'); setTimeout(() => setFiltreTip('Access Point'), 10); }} className="cursor-pointer hover:bg-slate-500/10 flex flex-col items-center p-1.5 rounded-xl bg-slate-500/5 transition-colors"><Wifi size={14} className="text-indigo-500 mb-1" />{istatistikler.apCount} AP</div>
                        <div onClick={(e) => { e.stopPropagation(); handleSekmeDegistir('cihazlar'); setTimeout(() => setFiltreTip('Switch'), 10); }} className="cursor-pointer hover:bg-slate-500/10 flex flex-col items-center p-1.5 rounded-xl bg-slate-500/5 transition-colors"><Activity size={14} className="text-indigo-500 mb-1" />{istatistikler.switchCount} Switch</div>
                        <div onClick={(e) => { e.stopPropagation(); handleSekmeDegistir('cihazlar'); setTimeout(() => setFiltreTip('Router'), 10); }} className="cursor-pointer hover:bg-slate-500/10 flex flex-col items-center p-1.5 rounded-xl bg-slate-500/5 transition-colors"><Router size={14} className="text-indigo-500 mb-1" />{istatistikler.routerCount} Router</div>
                        <div onClick={(e) => { e.stopPropagation(); handleSekmeDegistir('cihazlar'); setTimeout(() => setFiltreTip('Firewall'), 10); }} className="cursor-pointer hover:bg-slate-500/10 flex flex-col items-center p-1.5 rounded-xl bg-slate-500/5 transition-colors"><Shield size={14} className="text-indigo-500 mb-1" />{istatistikler.firewallCount} Firewall</div>
                        <div onClick={(e) => { e.stopPropagation(); handleSekmeDegistir('cihazlar'); setTimeout(() => setFiltreTip('Sunucu'), 10); }} className="cursor-pointer hover:bg-slate-500/10 flex flex-col items-center p-1.5 rounded-xl bg-slate-500/5 col-span-2 transition-colors"><Server size={14} className="text-indigo-500 mb-1" />{istatistikler.sunucuCount} Sunucu</div>
                    </div>
                </div>

                {/* 2. Ağ Erişilebilirlik */}
                <div onClick={() => { handleSekmeDegistir('cihazlar'); setTimeout(() => { setSiralama('durum'); setFiltreDurum('Tümü'); }, 10); }} className={`p-6 rounded-3xl border shadow-sm flex flex-col justify-between cursor-pointer transition-transform hover:scale-105 min-w-0 ${koyuTema ? 'bg-[#0f172a] border-slate-800' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center space-x-4 mb-4">
                        <div className="p-3.5 rounded-2xl border bg-emerald-500/10 text-emerald-500 border-emerald-500/20"><CheckCircle2 size={24} /></div>
                        <div><span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-1">Erişilebilirlik</span><span className="text-2xl font-black tracking-tight">%{(istatistikler.toplamCihaz > 0 ? ((istatistikler.aktifCihaz / istatistikler.toplamCihaz) * 100).toFixed(1) : 0)}</span></div>
                    </div>
                    <div className={`flex items-center justify-between pt-4 border-t ${koyuTema ? 'border-slate-800' : 'border-slate-100'}`}>
                        <div onClick={(e) => { e.stopPropagation(); handleSekmeDegistir('cihazlar'); setTimeout(() => setFiltreDurum('Aktif'), 10); }} className={`flex-1 flex flex-col p-2.5 rounded-xl mr-2 cursor-pointer hover:opacity-80 ${koyuTema ? 'bg-emerald-500/5 border border-emerald-500/10' : 'bg-emerald-50'}`}><span className="text-emerald-500 flex items-center text-xs font-black"><CheckCircle size={14} className="mr-1.5" />{istatistikler.aktifCihaz} UP</span></div>
                        <div onClick={(e) => { e.stopPropagation(); handleSekmeDegistir('cihazlar'); setTimeout(() => setFiltreDurum('Pasif'), 10); }} className={`flex-1 flex flex-col p-2.5 rounded-xl ml-2 cursor-pointer hover:opacity-80 ${koyuTema ? 'bg-rose-500/5 border border-rose-500/10' : 'bg-rose-50'}`}><span className="text-rose-500 flex items-center text-xs font-black"><XCircle size={14} className="mr-1.5" />{istatistikler.pasifCihaz} DOWN</span></div>
                    </div>
                </div>

                {/* 3. Sistem Genel Skoru */}
                <div onClick={() => matrisRef.current?.scrollIntoView({ behavior: 'smooth' })} className={`p-6 rounded-3xl border shadow-sm flex flex-col justify-between cursor-pointer transition-transform hover:scale-105 min-w-0 ${koyuTema ? 'bg-[#0f172a] border-slate-800' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center space-x-4 mb-4">
                        <div className={`p-3.5 rounded-2xl border transition-colors ${genelOrtalamaSkor > 80 ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : genelOrtalamaSkor > 50 ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-rose-500/10 text-rose-500 border-rose-500/20'}`}><Activity size={24} /></div>
                        <div><span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-1">Ağ Sağlık Skoru</span><span className="text-2xl font-black tracking-tight">{genelOrtalamaSkor} / 100</span></div>
                    </div>
                    <div className="mt-auto pt-4">
                        <div className="w-full h-2.5 rounded-full bg-slate-500/20"><div className={`h-2.5 rounded-full transition-all duration-500 ${genelOrtalamaSkor > 80 ? 'bg-emerald-500' : genelOrtalamaSkor > 50 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${genelOrtalamaSkor}%` }}></div></div>
                    </div>
                </div>

                {/* 4. Port Yonetimi */}
                <div onClick={() => handleSekmeDegistir('port-yonetimi')} className={`p-6 rounded-3xl border shadow-sm flex flex-col justify-between cursor-pointer transition-transform hover:scale-105 min-w-0 ${koyuTema ? 'bg-[#0f172a] border-slate-800' : 'bg-white border-slate-200'}`}>

                    <div className="flex items-center space-x-4 mb-4">
                        <div className="p-3.5 rounded-2xl border bg-indigo-500/10 text-indigo-500 border-indigo-500/20">
                            <ArrowRightLeft size={24} />
                        </div>
                        <div>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-1">Port Yönetimi</span>
                            <span className="text-2xl font-black tracking-tight">{portlar?.length || 0} Port</span>
                        </div>
                    </div>

                    <div className={`flex-1 flex flex-col justify-center space-y-2.5 pt-3 border-t ${koyuTema ? 'border-slate-800' : 'border-slate-100'}`}>
                        {/* Fiber Portlar */}
                        <div onClick={(e) => { e.stopPropagation(); handleSekmeDegistir('port-yonetimi'); setTimeout(() => setPortTipFiltre('Fiber'), 10); }} className="group">
                            <div className="flex justify-between text-[11px] font-bold mb-1">
                                <span className="text-slate-400 group-hover:text-emerald-400 transition-colors">Fiber</span>
                                <span className="text-emerald-500">{fiberPortOzeti.aktifPortSayisi}/{fiberPortOzeti.toplamPortSayisi} UP</span>
                            </div>
                            <div className="w-full bg-slate-500/20 rounded-full h-1.5 overflow-hidden">
                                <div className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${fiberPortOzeti.upOrani}%` }}></div>
                            </div>
                        </div>

                        {/* Bakır Portlar */}
                        <div onClick={(e) => { e.stopPropagation(); handleSekmeDegistir('port-yonetimi'); setTimeout(() => setPortTipFiltre('Bakır'), 10); }} className="group">
                            <div className="flex justify-between text-[11px] font-bold mb-1">
                                <span className="text-slate-400 group-hover:text-blue-400 transition-colors">Bakır</span>
                                <span className="text-blue-500">{bakirPortOzeti.aktifPortSayisi}/{bakirPortOzeti.toplamPortSayisi} UP</span>
                            </div>
                            <div className="w-full bg-slate-500/20 rounded-full h-1.5 overflow-hidden">
                                <div className="bg-blue-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${bakirPortOzeti.upOrani}%` }}></div>
                            </div>
                        </div>

                        {/* PoE Portlar */}
                        <div onClick={(e) => { e.stopPropagation(); handleSekmeDegistir('port-yonetimi'); setTimeout(() => setPortTipFiltre('PoE'), 10); }} className="group">
                            <div className="flex justify-between text-[11px] font-bold mb-1">
                                <span className="text-slate-400 group-hover:text-amber-400 transition-colors">PoE (AP)</span>
                                <span className="text-amber-500">{poePortOzeti.aktifPortSayisi}/{poePortOzeti.toplamPortSayisi} UP</span>
                            </div>
                            <div className="w-full bg-slate-500/20 rounded-full h-1.5 overflow-hidden">
                                <div className="bg-amber-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${poePortOzeti.upOrani}%` }}></div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            {/* Dörtlü Grafik */}
            <div className={`p-6 rounded-3xl border shadow-sm min-w-0 overflow-hidden ${koyuTema ? 'bg-[#0f172a] border-slate-800' : 'bg-white border-slate-200'}`}>
                <h3 className="font-bold text-base mb-6 flex items-center"><Activity className={`${koyuTema ? 'text-indigo-400' : 'text-indigo-500'} mr-2`} size={20} />Anlık Sistem Metrikleri</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    <MetrikGrafigi baslik="Ortalama İşlemci (CPU)" deger={performans.cpu} max={100} birim="%" ekBirim="GHz" maksEkDeger={4.0} renk="#6366f1" zamanlar={zamanCizelgesi} koyuTema={koyuTema} />
                    <MetrikGrafigi baslik="Ortalama Bellek (RAM)" deger={performans.ram} max={100} birim="%" ekBirim="GB" maksEkDeger={64} renk="#a855f7" zamanlar={zamanCizelgesi} koyuTema={koyuTema} />
                    <MetrikGrafigi baslik="Ortalama Sıcaklık" deger={performans.sicaklik} max={100} birim="°C" renk="#f59e0b" zamanlar={zamanCizelgesi} koyuTema={koyuTema} />
                    <MetrikGrafigi baslik="Ortalama Gecikme (Ping)" deger={performans.gecikme} max={50} birim="ms" renk="#10b981" zamanlar={zamanCizelgesi} koyuTema={koyuTema} />
                </div>
            </div>

            {/* Bloklara Göre Cihazlar */}
            <div ref={matrisRef} className="scroll-mt-8 w-full min-w-0">
                <h3 className="font-bold text-base mb-4 flex items-center"><Layers className={`${koyuTema ? 'text-indigo-400' : 'text-indigo-500'} mr-2`} size={20} />Bloklara Göre Cihazlar</h3>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {['A Blok', 'B Blok', 'C Blok']?.map(blokArama => {
                        const blokCihazlari = cihazlar.filter(c => c.blok && c.blok.startsWith(blokArama));
                        const aktifCihazSayisi = blokCihazlari.filter(c => c.durum === 'Aktif' || c.durum === 'Online').length;
                        const avgGecikme = Math.round(blokCihazlari.filter(c => c.durum === 'Aktif' || c.durum === 'Online').reduce((acc, c) => acc + (c.gecikme || 0), 0) / (aktifCihazSayisi || 1));

                        return (
                            <div key={blokArama} className={`rounded-3xl border flex flex-col shadow-sm min-w-0 overflow-hidden ${koyuTema ? 'bg-[#0f172a] border-slate-800' : 'bg-white border-slate-200'}`}>
                                <div onClick={() => { handleSekmeDegistir('topoloji'); setTopolojiFiltre && setTimeout(() => setTopolojiFiltre(blokArama), 10); }} className={`px-5 py-4 border-b font-black text-sm tracking-wider flex items-center justify-between cursor-pointer hover:opacity-80 transition-opacity ${koyuTema ? 'border-slate-800 bg-slate-800/30 text-indigo-400' : 'border-slate-100 bg-slate-50 text-indigo-700'}`}>
                                    <div className="flex items-center space-x-2">
                                        <span>{blokArama}</span>
                                        <span className="text-[10px] font-medium opacity-75">(Ort: {avgGecikme}ms)</span>
                                    </div>
                                    <span className="text-[10px] bg-indigo-500/20 px-2.5 py-1 rounded-md">{blokCihazlari.length} Cihaz</span>
                                </div>
                                <div className={`divide-y flex-1 overflow-x-auto ${koyuTema ? 'divide-slate-800' : 'divide-slate-100'}`}>
                                    {blokCihazlari?.map(c => {
                                        const skor = cihazSkorlari?.[c.id] || 0;
                                        const cihazAktif = c.durum === 'Aktif' || c.durum === 'Online';
                                        return (
                                            <div key={c.id} className="p-5 hover:bg-slate-500/5 transition-colors cursor-pointer group min-w-0" onClick={() => setSeciliCihazModal && setSeciliCihazModal(c)}>
                                                <div className="flex justify-between items-center mb-4">
                                                    <div className="flex items-center space-x-3 truncate mr-2">
                                                        <CihazIkonu tip={c.tip} className="w-5 h-5 flex-shrink-0" />
                                                        <span className="font-bold text-[13px] truncate group-hover:text-indigo-400 transition-colors">{c.isim}</span>
                                                    </div>
                                                    <span className={`flex-shrink-0 text-[10px] font-black px-2 py-0.5 rounded-lg border transition-colors ${skor > 80 ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : skor > 50 ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' : 'bg-rose-500/10 border-rose-500/20 text-rose-500'}`}>
                                                        SKOR: {skor}
                                                    </span>
                                                </div>
                                                <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                                                    <div className={`p-2 rounded-xl border transition-all truncate ${koyuTema ? 'bg-slate-800/50 border-slate-700/50' : 'bg-slate-50 border-slate-100'}`}><span className="text-slate-400 block mb-1 font-bold">CPU</span><span className={`font-black text-sm ${cihazAktif && (c.cpu || 0) > ayarFormu.cpuEsigi ? 'text-rose-500' : ''}`}>{cihazAktif ? `%${c.cpu || 0}` : '-'}</span></div>
                                                    <div className={`p-2 rounded-xl border transition-all truncate ${koyuTema ? 'bg-slate-800/50 border-slate-700/50' : 'bg-slate-50 border-slate-100'}`}><span className="text-slate-400 block mb-1 font-bold">RAM</span><span className={`font-black text-sm ${cihazAktif && (c.ram || 0) > ayarFormu.ramEsigi ? 'text-rose-500' : ''}`}>{cihazAktif ? `%${c.ram || 0}` : '-'}</span></div>
                                                    <div className={`p-2 rounded-xl border transition-all truncate ${koyuTema ? 'bg-slate-800/50 border-slate-700/50' : 'bg-slate-50 border-slate-100'}`}><span className="text-slate-400 block mb-1 font-bold">ISI</span><span className="font-black text-sm">{cihazAktif && (c.sicaklik || 0) > 0 ? `${c.sicaklik}°C` : '-'}</span></div>
                                                    <div className={`p-2 rounded-xl border transition-all truncate ${koyuTema ? 'bg-slate-800/50 border-slate-700/50' : 'bg-slate-50 border-slate-100'}`}><span className="text-slate-400 block mb-1 font-bold">PING</span><span className="font-black text-sm">{cihazAktif && Number(c.gecikme) >= 0 ? `${c.gecikme}ms` : '-'}</span></div>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 5. Alt Satır: En Son Alarmlar & En Yüksek Gecikme */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0">

                {/* En Son Alarmlar */}
                <div className={`p-6 rounded-3xl border shadow-sm min-w-0 ${koyuTema ? 'bg-[#0f172a] border-slate-800' : 'bg-white border-slate-200'}`}>
                    <h3 onClick={() => handleSekmeDegistir('alarmlar')} className="font-bold text-base mb-4 flex items-center cursor-pointer hover:opacity-80 transition-opacity"><ShieldAlert className={`${koyuTema ? 'text-rose-400' : 'text-rose-500'} mr-2`} size={20} /> En Son Alarmlar ve Uyarılar</h3>
                    <div className="space-y-4">
                        {alarmlar?.slice(0, 3)?.map(a => (
                            <div key={a.id} onClick={(e) => { e.stopPropagation(); setSeciliAlarmModal && setSeciliAlarmModal(a); }} className={`p-4 rounded-2xl border-l-4 flex flex-col justify-between cursor-pointer transition-all hover:scale-[1.01] ${koyuTema ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'} ${a.aktif ? 'border-l-rose-500' : 'border-l-slate-500'}`}>
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-bold text-sm flex items-center">
                                        <AlertTriangle size={14} className={`mr-1.5 ${a.seviye === 'Kritik' ? 'text-rose-500' : 'text-amber-500'}`} />
                                        {a.cihaz_adi}</h4>
                                    <span className="text-[10px] font-bold text-slate-400 bg-slate-500/10 px-2 py-0.5 rounded-full flex-shrink-0 ml-2">{formatTarih(a.zaman)}</span>
                                </div>
                                <p className={`text-xs font-medium line-clamp-2 ${koyuTema ? 'text-slate-300' : 'text-slate-600'}`}>{a.mesaj}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* En Yüksek Gecikmeye Sahip Cihazlar */}
                <div className={`p-6 rounded-3xl border shadow-sm min-w-0 ${koyuTema ? 'bg-[#0f172a] border-slate-800' : 'bg-white border-slate-200'}`}>
                    <h3 className="font-bold text-base mb-4 flex items-center"><TrendingUp className={`${koyuTema ? 'text-emerald-400' : 'text-emerald-500'} mr-2`} size={20} /> En Yüksek Gecikmeye Sahip Cihazlar (Top 5)</h3>
                    <div className={`rounded-xl border overflow-x-auto ${koyuTema ? 'border-slate-800' : 'border-slate-200'}`}>
                        <table className="w-full text-left border-collapse min-w-[300px]">
                            <tbody className={`divide-y text-sm ${koyuTema ? 'divide-slate-800 bg-slate-800/30' : 'divide-slate-200 bg-slate-50/50'}`}>
                                {cihazlar?.filter(c => (c.durum === 'Aktif' || c.durum === 'Online') && (c.gecikme || 0) >= 0)?.sort((a, b) => (b.gecikme || 0) - (a.gecikme || 0))?.slice(0, 5)?.map((c, index) => (
                                    <tr key={c.id} className={`transition-colors cursor-pointer ${koyuTema ? 'hover:bg-slate-700' : 'hover:bg-slate-100'}`} onClick={() => setSeciliCihazModal && setSeciliCihazModal(c)}>
                                        <td className="p-3 w-10 text-center font-black text-slate-400">{index + 1}</td>
                                        <td className="p-3">
                                            <div className="font-bold truncate">{c.isim}</div>
                                            <div className="text-[10px] text-slate-500 font-mono mt-0.5">{c.ip}</div>
                                        </td>
                                        <td className="p-3 text-right">
                                            <span className={`px-2.5 py-1 rounded-lg text-xs font-black whitespace-nowrap ${(c.gecikme || 0) > 20 ? 'bg-rose-500/10 text-rose-500' : (c.gecikme || 0) > 5 ? 'bg-amber-500/10 text-amber-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                                                {c.gecikme || 0} ms
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    )
}