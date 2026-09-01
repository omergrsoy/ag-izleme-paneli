import React from 'react';
import { ShieldAlert, AlertTriangle, XCircle, Wrench, CheckCircle2, Trash2 } from 'lucide-react';
import './css/HataKaydiModal.css'; // Yeni CSS dosyamızı bağladık

const formatTarihZaman = (tarihInput, zamanInput) => {
    if (!tarihInput && !zamanInput) return '-';

    const tStr = String(tarihInput || '').trim();
    const zStr = String(zamanInput || '').trim();

    if (tStr.includes('T')) {
        const d = new Date(tStr);
        if (!isNaN(d.getTime())) {
            const tarihKismi = d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
            const saatKismi = d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            return `${tarihKismi} ${saatKismi}`;
        }
    }

    if (tStr.includes(' ') && tStr.includes(':')) return tStr;

    if (tStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
        const [yil, ay, gun] = tStr.split('-');
        const duzgunTarih = `${gun}.${ay}.${yil}`;
        const duzgunZaman = (zStr && zStr !== 'undefined' && zStr !== 'null') ? zStr : '';
        return duzgunZaman ? `${duzgunTarih} ${duzgunZaman}` : duzgunTarih;
    }

    const duzgunZaman = (zStr && zStr !== 'undefined' && zStr !== 'null') ? zStr : '';
    return duzgunZaman ? `${tStr} ${duzgunZaman}` : tStr;
};

const cozumOnerisiGetir = (mesaj = '', aktif) => {
    if (!aktif) return 'Bu sorun çözüldü veya normale döndü. İşlem gerekmiyor.';
    if (mesaj.includes('CPU') || mesaj.includes('RAM')) return 'Cihaz arayüzünde gereksiz servisleri kontrol edin. Yük sürerse kapasite artışı planlayın.';
    if (mesaj.includes('zaman aşımı') || mesaj.includes('ulaşılamıyor')) return 'Fiziksel bağlantıyı, gücü ve PoE durumunu kontrol edin. Sorun sürerse cihazı yeniden başlatın.';
    if (mesaj.includes('paket kaybı') || mesaj.includes('Drop Rate')) return 'Kabloyu ve port hız/duplex ayarlarını test edin; gerekirse kablo veya portu değiştirin.';
    return 'Sistem yöneticisine başvurun ve ilgili log kayıtlarını inceleyin.';
};

export default function HataKaydiModal({ seciliAlarmModal, setSeciliAlarmModal, cihazlar, setSeciliCihazModal, koyuTema, alarmCoz, alarmSil }) {
    if (!seciliAlarmModal) return null;

    const isAktif = seciliAlarmModal.aktif === true || seciliAlarmModal.aktif === 1 || String(seciliAlarmModal.aktif) === '1' || String(seciliAlarmModal.aktif) === 'true';
    const temaSinifi = koyuTema ? 'dark' : '';
    const seviyeSinifi = seciliAlarmModal.seviye === 'Kritik' ? 'critical' : 'warning';

    const handleDelete = () => {
        const alarmId = seciliAlarmModal.id || seciliAlarmModal.ID || seciliAlarmModal.AlarmID;

        if (!alarmId) {
            alert("Sistemsel Hata: Bu alarmın kimliği (ID) bulunamadı.");
            return;
        }

        if (window.confirm("Bu alarm kaydını kalıcı olarak silmek istediğinize emin misiniz?")) {
            if (alarmSil) alarmSil(alarmId);
            setSeciliAlarmModal(null);
        }
    };

    return (
        <div
            className="modal-overlay"
            onClick={(e) => { if (e.target === e.currentTarget) setSeciliAlarmModal(null); }}
        >
            <div className={`hk-container ${temaSinifi}`}>
                
                {/* Header */}
                <div className={`hk-header ${temaSinifi}`}>
                    <div className="flex items-center space-x-3">
                        <div className={`hk-icon ${seviyeSinifi}`}>
                            {seciliAlarmModal.seviye === 'Kritik' ? <ShieldAlert size={24} /> : <AlertTriangle size={24} />}
                        </div>
                        <h3 className="hk-title">Alarm & Uyarı Detayları</h3>
                    </div>

                    <div className="hk-actions">
                        <button onClick={handleDelete} title="Bu Kaydı Sil" className="hk-btn-icon delete">
                            <Trash2 size={20} />
                        </button>
                        <button onClick={() => setSeciliAlarmModal(null)} title="Kapat" className="hk-btn-icon close">
                            <XCircle size={24} />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="hk-body">
                    
                    {/* Özet Kartı */}
                    <div className={`hk-card ${temaSinifi}`}>
                        <div className="hk-row">
                            <span className="hk-label">İlgili Cihaz</span>
                            <span 
                                className="hk-val-link" 
                                onClick={() => { 
                                    setSeciliCihazModal(cihazlar.find(c => (c.isim || c.cihaz_adi) === (seciliAlarmModal.cihaz_adi || seciliAlarmModal.cihaz))); 
                                    setSeciliAlarmModal(null); 
                                }}
                            >
                                {seciliAlarmModal.cihaz_adi || seciliAlarmModal.cihaz}
                            </span>
                        </div>

                        <div className="hk-row">
                            <span className="hk-label">Zaman</span>
                            <span className="hk-val-mono">
                                {formatTarihZaman(seciliAlarmModal.tarih || seciliAlarmModal.tarih_saat, seciliAlarmModal.zaman)}
                            </span>
                        </div>

                        <div className="hk-row">
                            <span className="hk-label">Önem Derecesi</span>
                            <span className={`hk-badge ${seviyeSinifi}`}>
                                {seciliAlarmModal.seviye}
                            </span>
                        </div>
                        
                        <div className="hk-row">
                            <span className="hk-label">Durum</span>
                            <span className={`hk-status ${isAktif ? 'active' : 'resolved'}`}>
                                {isAktif ? 'DEVAM EDİYOR' : 'ÇÖZÜLDÜ'}
                            </span>
                        </div>
                    </div>

                    {/* Hata Mesajı Kutusu */}
                    <div>
                        <h4 className="hk-box-title">Hata Mesajı ve Sebebi</h4>
                        <p className={`hk-msg-box ${temaSinifi}`}>
                            {seciliAlarmModal.mesaj}
                        </p>
                    </div>

                    {/* Çözüm Önerisi Kutusu */}
                    <div>
                        <h4 className="hk-box-title">
                            <Wrench size={14} /> Önerilen Çözüm / Aksiyon Planı
                        </h4>
                        <p className={`hk-sol-box ${temaSinifi}`}>
                            {cozumOnerisiGetir(seciliAlarmModal.mesaj, isAktif)}
                        </p>
                    </div>

                    {/* Aksiyon Butonu */}
                    {isAktif && (
                        <div className="pt-2">
                            <button
                                onClick={() => {
                                    const alarmId = seciliAlarmModal.id || seciliAlarmModal.ID || seciliAlarmModal.AlarmID;
                                    if (alarmId && alarmCoz) alarmCoz(alarmId);
                                    setSeciliAlarmModal(null);
                                }}
                                className="hk-btn-resolve"
                            >
                                <CheckCircle2 size={18} />
                                Alarmı Çözüldü Olarak İşaretle
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}