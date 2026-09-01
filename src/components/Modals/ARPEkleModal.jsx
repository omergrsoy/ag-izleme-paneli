import React, { useState, useEffect } from 'react';
import { BookOpen, XCircle } from 'lucide-react';
import './css/ModalStyles.css'; // HARİCİ CSS DOSYASI EKLENDİ

export default function ARPEkleModal({ arpEkleModalAcik, setarpEkleModalAcik, arpEkleKaydet, cihazlar = [], portlar = [], koyuTema }) {
    const [seciliCihaz, setSeciliCihaz] = useState('');

    useEffect(() => {
        if (cihazlar.length > 0) {
            setSeciliCihaz(cihazlar[0]?.isim || cihazlar[0]?.cihaz_adi || '');
        }
    }, [cihazlar]);

    if (!arpEkleModalAcik) return null;

    const standartPortlar = ['Gi0/1', 'Gi0/2', 'Gi0/3', 'Eth0/1', 'Fa0/1'];
    const tumTanimliPortlar = Array.from(new Set((portlar || []).map(p => p.port || p.port_adi || p.isim).filter(Boolean)));

    const cihazaAitPortlar = (portlar || []).filter(p => {
        const pCihaz = String(p.cihaz || p.cihaz_adi || '').trim().toLowerCase();
        return pCihaz === String(seciliCihaz).trim().toLowerCase();
    }).map(p => p.port || p.port_adi || p.isim).filter(Boolean);

    const arpPortSecenekleri = cihazaAitPortlar.length > 0 ? cihazaAitPortlar : (tumTanimliPortlar.length > 0 ? tumTanimliPortlar : standartPortlar);

    return (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setarpEkleModalAcik(false); }}>
            <form onSubmit={arpEkleKaydet} className={`modal-container ${koyuTema ? 'dark-modal' : ''}`}>
                
                <div className="modal-header">
                    <h3 className="modal-title"><BookOpen color="#6366f1" size={24} /> Yeni ARP/MAC Eşleşmesi</h3>
                    <button type="button" onClick={() => setarpEkleModalAcik(false)} className="modal-close-btn"><XCircle size={24} /></button>
                </div>

                <div className="modal-body">
                    <div className="modal-grid-2">
                        <div>
                            <label className="modal-label">IP Adresi</label>
                            <input required name="ip" placeholder="Örn: 192.168.1.50" className={`modal-input mono ${koyuTema ? 'dark-input' : ''}`} />
                        </div>
                        <div>
                            <label className="modal-label">MAC Adresi</label>
                            <input required name="mac" placeholder="Örn: 00:1A:2B:3C:4D:5E" className={`modal-input mono ${koyuTema ? 'dark-input' : ''}`} />
                        </div>
                    </div>

                    <div className="modal-grid-2">
                        <div>
                            <label className="modal-label">İlgili Cihaz (Öğrenen Switch/Router)</label>
                            <select name="cihaz" value={seciliCihaz} onChange={e => setSeciliCihaz(e.target.value)} className={`modal-input ${koyuTema ? 'dark-input' : ''}`}>
                                {cihazlar.map((c, i) => (<option key={i} value={c.isim || c.cihaz_adi}>{c.isim || c.cihaz_adi}</option>))}
                            </select>
                        </div>
                        <div>
                            <label className="modal-label">Arayüz Portu</label>
                            {/* YENİ EKLENEN PORT SEÇİM ALANI */}
                            <select name="arayuzPort" className={`modal-input mono ${koyuTema ? 'dark-input' : ''}`}>
                                {arpPortSecenekleri.map((p, idx) => <option key={idx} value={p}>{p}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="modal-grid-2">
                        <div>
                            <label className="modal-label">Arayüz / VLAN</label>
                            <input required name="arayuzvlan" defaultValue="VLAN-1" className={`modal-input ${koyuTema ? 'dark-input' : ''}`} />
                        </div>
                        <div>
                            <label className="modal-label">Kayıt Tipi</label>
                            <select name="tip" className={`modal-input ${koyuTema ? 'dark-input' : ''}`}>
                                <option value="Dinamik">Dinamik (Öğrenildi)</option>
                                <option value="Statik">Statik (Elle Girildi)</option>
                            </select>
                        </div>
                    </div>
                </div>

                <button type="submit" className="modal-submit-btn">ARP Kaydını Ekle</button>
            </form>
        </div>
    );
}