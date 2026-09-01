import React from 'react';
import { XCircle, Cpu, HardDrive, Thermometer, Activity, ArrowRightLeft, RefreshCw } from 'lucide-react';
import './css/CihazDetayModal.css';

export default function CihazDetayModal({ 
    seciliCihazModal, setSeciliCihazModal, cihazlar, cihazOnbellekTemizle, kullaniciRol, ayarFormu,
    baglantilar, portlar, setSeciliPortModal, alarmlar, setSeciliAlarmModal, setAktifSekme, setTopolojiFiltre, setFiltreTip,
    CihazIkonu, koyuTema 
}) {
    const aktifCihaz = cihazlar.find(c => c.id === seciliCihazModal.id) || seciliCihazModal;
    const cihazAktif = aktifCihaz.durum === 'Aktif' || aktifCihaz.durum === 'Online';
    const temaSinifi = koyuTema ? 'dark' : '';

    const formatTarih = (tarihMetni) => {
        const d = new Date(tarihMetni);
        if (isNaN(d.getTime())) return tarihMetni;

        return d.toLocaleString('tr-TR', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit', second: '2-digit'
        });
    };

    return (
        <div 
            className="modal-overlay"
            onClick={(e) => {
                if (e.target === e.currentTarget) setSeciliCihazModal(null);
            }}
        >
            <div className={`detay-modal-container ${temaSinifi}`}>

                {/* Başlık Alanı */}
                <div className={`detay-header ${temaSinifi}`}>
                    <div className="device-header-info">
                        <div className={`device-icon-wrapper ${cihazAktif ? 'active' : 'inactive'}`}>
                            <CihazIkonu tip={aktifCihaz.tip} durum={aktifCihaz.durum} className="w-8 h-8 text-white" backbone={false} />
                        </div>
                        <div>
                            <h3 className="device-title">{aktifCihaz.isim}</h3>
                            <div className="device-badges">
                                <span className="badge-ip">{aktifCihaz.ip}</span>
                                <span className="badge-system">{aktifCihaz.sistem}</span>
                            </div>
                        </div>
                    </div>
                    <div className="header-actions">
                        <button 
                            disabled={kullaniciRol === 'intern'} 
                            onClick={() => cihazOnbellekTemizle(aktifCihaz)} 
                            title="ARP/MAC Önbelleğini Temizle" 
                            className="btn-action btn-refresh"
                        >
                            <RefreshCw size={20} />
                        </button>
                        <button onClick={() => setSeciliCihazModal(null)} className="btn-action btn-close">
                            <XCircle size={20} />
                        </button>
                    </div>
                </div>

                {/* İçerik Alanı */}
                <div className="detay-body">
                    
                    {/* Metrikler (CPU, RAM, Sıcaklık, Gecikme) */}
                    <div className="metrics-grid">
                        <div className={`metric-card ${temaSinifi}`}>
                            <Cpu size={20} className="mx-auto text-indigo-500" />
                            <p className="metric-label">CPU</p>
                            <p className="metric-value">{cihazAktif ? `%${aktifCihaz.cpu || 0}` : '-'}</p>
                        </div>
                        <div className={`metric-card ${temaSinifi}`}>
                            <HardDrive size={20} className="mx-auto text-purple-500" />
                            <p className="metric-label">RAM</p>
                            <p className="metric-value">{cihazAktif ? `%${aktifCihaz.ram || 0}` : '-'}</p>
                        </div>
                        <div className={`metric-card ${temaSinifi}`}>
                            <Thermometer size={20} className="mx-auto text-amber-500" />
                            <p className="metric-label">Sıcaklık</p>
                            <p className="metric-value">{cihazAktif && (aktifCihaz.sicaklik || 0) > 0 ? `${aktifCihaz.sicaklik}°C` : '-'}</p>
                        </div>
                        <div className={`metric-card ${temaSinifi}`}>
                            <Activity size={20} className="mx-auto text-emerald-500" />
                            <p className="metric-label">Gecikme</p>
                            <p className="metric-value">{cihazAktif && Number(aktifCihaz.gecikme) >= 0 ? `${aktifCihaz.gecikme}ms` : '-'}</p>
                        </div>
                    </div>

                    {/* Detay Bilgileri Tablosu */}
                    <div className={`info-grid ${temaSinifi}`}>
                        <div>
                            <span className="info-label">Konumu</span>
                            <span className="info-value link" 
                            onClick={() => { setAktifSekme('topoloji'); setTopolojiFiltre(aktifCihaz.blok.substring(0, 6)); setSeciliCihazModal(null); }}>
                                {aktifCihaz.blok}</span>
                        </div>
                        <div>
                            <span className="info-label">Cihaz Tipi</span>
                            <span className="info-value link" 
                            onClick={() => { setAktifSekme('cihazlar'); setFiltreTip(aktifCihaz.tip); setSeciliCihazModal(null); }}>
                                {aktifCihaz.tip} {aktifCihaz.backbone && '(Backbone)'}</span>
                        </div>
                        <div>
                            <span className="info-label">SNMP Community</span>
                            <span className="info-value mono">{aktifCihaz.commmunity}</span>
                        </div>
                        <div>
                            <span className="info-label">Son Güncelleme</span>
                            <span className="info-value">{formatTarih(aktifCihaz.guncelleme)}</span>
                        </div>
                        <div>
                            <span className="info-label">Aktif Kalma</span>
                            <span className="info-value success">{formatTarih(aktifCihaz.uptime)}</span>
                        </div>
                        <div>
                            <span className="info-label">Son Pasif Olma Zamanı</span>
                            <span className="info-value danger">{formatTarih(aktifCihaz.sonPasif)}</span>
                        </div>
                        <div className="col-span-2">
                            <span className="info-label">Durum Geçmişi Özeti</span>
                            <span className="info-value">{aktifCihaz.gecmis}</span>
                        </div>
                    </div>

                    {/* Bağlantı Detayları */}
                    <div>
                        <h4 className="section-title">Bağlantı Detayları</h4>
                        <div className={`list-container ${temaSinifi}`}>
                            {baglantilar.filter(b => b.kaynak === aktifCihaz.isim || b.hedef === aktifCihaz.isim).map((b, i) => (
                                <div key={i} className={`list-row ${temaSinifi}`}>
                                    <div className="connection-path">
                                        <span className="info-value link" onClick={() => { const p = portlar.find(pt => pt.cihaz === b.kaynak && pt.port === b.kaynakPort); if (p) { setSeciliPortModal(p); setSeciliCihazModal(null); } }}>
                                            {b.kaynak === aktifCihaz.isim ? b.kaynakPort : b.hedefPort}
                                        </span>
                                        <ArrowRightLeft size={14} className="text-slate-500" />
                                        <span className="info-value link" onClick={() => {
                                            const hedefIsmi = b.kaynak === aktifCihaz.isim ? b.hedef : b.kaynak;
                                            const hedefCihaz = cihazlar.find(c => c.isim === hedefIsmi);
                                            if (hedefCihaz) setSeciliCihazModal(hedefCihaz);
                                        }}>
                                            {b.kaynak === aktifCihaz.isim ? b.hedef : b.kaynak}
                                        </span>
                                        <span className="info-value mono link" style={{color: '#64748b'}} onClick={() => { const p = portlar.find(pt => pt.cihaz === (b.kaynak === aktifCihaz.isim ? b.hedef : b.kaynak) && pt.port === (b.kaynak === aktifCihaz.isim ? b.hedefPort : b.kaynakPort)); if (p) { setSeciliPortModal(p); setSeciliCihazModal(null); } }}>
                                            ({b.kaynak === aktifCihaz.isim ? b.hedefPort : b.kaynakPort})
                                        </span>
                                    </div>
                                    <span className={`info-value ${b.durum === 'Aktif' ? 'success' : 'danger'}`}>{b.durum}</span>
                                </div>
                            ))}
                            {baglantilar.filter(b => b.kaynak === aktifCihaz.isim || b.hedef === aktifCihaz.isim).length === 0 && (
                                <div className="p-3 text-xs text-slate-500">Bağlantı kaydı bulunamadı.</div>
                            )}
                        </div>
                    </div>

                    {/* İlişkili Alarmlar */}
                    {alarmlar.filter(a => a.cihaz_adi === aktifCihaz.isim).length > 0 && (
                        <div>
                            <h4 className="section-title danger">İlişkili Alarmlar</h4>
                            <div className="alarms-wrapper">
                                {alarmlar.filter(a => a.cihaz_adi === aktifCihaz.isim).map(a => (
                                    <div
                                        key={a.id}
                                        onClick={(e) => { e.stopPropagation(); setSeciliCihazModal(null); setSeciliAlarmModal(a); }}
                                        className={`alarm-card ${a.seviye === 'Kritik' ? 'critical' : 'warning'}`}
                                    >
                                        [{formatTarih(a.tarih)} {formatTarih(a.zaman)}] {a.mesaj}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}