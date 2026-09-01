import React, { useState, useEffect } from 'react';
import { Link, XCircle } from 'lucide-react';
import './css/ModalStyles.css'; // HARİCİ CSS DOSYASI EKLENDİ

export default function LLDPEkleModal({ lldpEkleModalAcik, setlldpEkleModalAcik, lldpEkleKaydet, cihazlar = [], portlar = [], koyuTema }) {
    const [seciliYerel, setSeciliYerel] = useState('');
    const [seciliKomsu, setSeciliKomsu] = useState('');

    // Modal açıldığında veya cihazlar yüklendiğinde varsayılan seçimleri yap
    useEffect(() => {
        if (cihazlar.length > 0) {
            setSeciliYerel(cihazlar[0]?.isim || cihazlar[0]?.cihaz_adi || '');
            setSeciliKomsu(cihazlar[1]?.isim || cihazlar[1]?.cihaz_adi || cihazlar[0]?.isim || '');
        }
    }, [cihazlar]);

    if (!lldpEkleModalAcik) return null;

    // Port filtreleme algoritmaları
    const standartPortlar = ['Gi0/1', 'Gi0/2', 'Gi0/3', 'Eth0/1', 'Fa0/1'];
    const tumTanimliPortlar = Array.from(new Set((portlar || []).map(p => p.port || p.port_adi || p.isim).filter(Boolean)));

    const yerelCihazPortlari = (portlar || []).filter(p => {
        const pCihaz = String(p.cihaz || p.cihaz_adi || '').trim().toLowerCase();
        return pCihaz === String(seciliYerel).trim().toLowerCase();
    }).map(p => p.port || p.port_adi || p.isim).filter(Boolean);
    const yerelPortSecenekleri = yerelCihazPortlari.length > 0 ? yerelCihazPortlari : (tumTanimliPortlar.length > 0 ? tumTanimliPortlar : standartPortlar);

    const komsuCihazPortlari = (portlar || []).filter(p => {
        const pCihaz = String(p.cihaz || p.cihaz_adi || '').trim().toLowerCase();
        return pCihaz === String(seciliKomsu).trim().toLowerCase();
    }).map(p => p.port || p.port_adi || p.isim).filter(Boolean);
    const komsuPortSecenekleri = komsuCihazPortlari.length > 0 ? komsuCihazPortlari : (tumTanimliPortlar.length > 0 ? tumTanimliPortlar : standartPortlar);

    return (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setlldpEkleModalAcik(false); }}>
            <form onSubmit={lldpEkleKaydet} className={`modal-container ${koyuTema ? 'dark-modal' : ''}`}>
                
                <div className="modal-header">
                    <h3 className="modal-title"><Link color="#6366f1" size={24} /> Yeni Komşuluk Ekle (LLDP/CDP)</h3>
                    <button type="button" onClick={() => setlldpEkleModalAcik(false)} className="modal-close-btn"><XCircle size={24} /></button>
                </div>

                <div className="modal-body">
                    <div className="modal-grid-2">
                        <div>
                            <label className="modal-label">Yerel Cihaz</label>
                            <select name="yerelCihaz" value={seciliYerel} onChange={e => setSeciliYerel(e.target.value)} className={`modal-input ${koyuTema ? 'dark-input' : ''}`}>
                                {cihazlar.map((c, i) => (<option key={i} value={c.isim || c.cihaz_adi}>{c.isim || c.cihaz_adi}</option>))}
                            </select>
                        </div>
                        <div>
                            <label className="modal-label">Yerel Port</label>
                            {/* İNPUT YERİNE AÇILIR MENÜ GELDİ */}
                            <select required name="yerelPort" className={`modal-input mono ${koyuTema ? 'dark-input' : ''}`}>
                                {yerelPortSecenekleri.map((p, idx) => <option key={idx} value={p}>{p}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="modal-grid-2">
                        <div>
                            <label className="modal-label">Komşu Cihaz</label>
                            <select name="komsCihaz" value={seciliKomsu} onChange={e => setSeciliKomsu(e.target.value)} className={`modal-input ${koyuTema ? 'dark-input' : ''}`}>
                                {cihazlar.map((c, i) => (<option key={i} value={c.isim || c.cihaz_adi}>{c.isim || c.cihaz_adi}</option>))}
                            </select>
                        </div>
                        <div>
                            <label className="modal-label">Komşu Port</label>
                            {/* İNPUT YERİNE AÇILIR MENÜ GELDİ */}
                            <select required name="komsPort" className={`modal-input mono ${koyuTema ? 'dark-input' : ''}`}>
                                {komsuPortSecenekleri.map((p, idx) => <option key={idx} value={p}>{p}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="modal-grid-2">
                        <div>
                            <label className="modal-label">Protokol</label>
                            <select name="protokol" className={`modal-input ${koyuTema ? 'dark-input' : ''}`}>
                                <option value="LLDP">LLDP (Açık Standart)</option>
                                <option value="CDP">CDP (Cisco Standart)</option>
                            </select>
                        </div>
                        <div>
                            <label className="modal-label">Bağlantı Durumu</label>
                            <select name="durum" className={`modal-input ${koyuTema ? 'dark-input' : ''}`}>
                                <option value="Komşuluk Kuruldu">Komşuluk Kuruldu</option>
                                <option value="Zaman Aşımı / Pasif">Zaman Aşımı / Pasif</option>
                            </select>
                        </div>
                    </div>
                </div>

                <button type="submit" className="modal-submit-btn">Komşuluk Kaydını Ekle</button>
            </form>
        </div>
    );
}