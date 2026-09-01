import React from 'react';
import { Server, XCircle } from 'lucide-react';
import './css/CihazEkleModal.css'; // Temiz CSS dosyamız dahil ediliyor

export default function CihazEkleModal({ cihazEkleModalAcik, setCihazEkleModalAcik, cihazEkleKaydet, cihazlar = [], koyuTema, }) {
    if (!cihazEkleModalAcik) return null;
    
    // Temaya göre eklenecek ana class'ı belirliyoruz
    const temaSinifi = koyuTema ? 'dark' : '';

    return (
        <div 
            className="modal-overlay"
            onClick={(e) => {
                if (e.target === e.currentTarget) setCihazEkleModalAcik(false);
            }}
        >
            <form onSubmit={cihazEkleKaydet} className={`modal-container ${temaSinifi}`}>
                <div className="modal-header">
                    <h3 className="modal-title">
                        <Server className="modal-title-icon" /> Yeni Cihaz Ekle
                    </h3>
                    <button type="button" onClick={() => setCihazEkleModalAcik(false)} className="modal-close-btn">
                        <XCircle size={24} />
                    </button>
                </div>

                <div className="modal-content">
                    <div>
                        <label className="modal-label">Cihaz İsmi</label>
                        <input required name="isim" placeholder="Örn: Kat3-Kenar-Switch" className={`modal-input ${temaSinifi}`} />
                    </div>
                    <div>
                        <label className="modal-label">IP Adresi</label>
                        <input required name="ip" placeholder="Örn: 10.6.4.1" className={`modal-input mono ${temaSinifi}`} />
                    </div>
                    <div>
                        <label className="modal-label">Cihaz Tipi</label>
                        <select name="tip" className={`modal-input ${temaSinifi}`}>
                            <option value="Switch">Switch</option>
                            <option value="Router">Router</option>
                            <option value="Firewall">Firewall</option>
                            <option value="Sunucu">Sunucu</option>
                            <option value="Access Point">Access Point</option>
                        </select>
                    </div>
                    <div>
                        <label className="modal-label">Lokasyon / Blok</label>
                        <select name="blok" className={`modal-input ${temaSinifi}`}>
                            <option value="A Blok">A Blok</option>
                            <option value="B Blok">B Blok</option>
                            <option value="C Blok">C Blok</option>
                        </select>
                    </div>
                    <div>
                        <label className="modal-label">Bağlı Olduğu Üst Cihaz (Uplink)</label>
                        <select name="bagliOlduguSwitch" className={`modal-input ${temaSinifi}`}>
                            <option value="Yok">Yok (Bu bir Ana Omurgadır)</option>
                            {cihazlar.map((c, i) => (
                                <option key={c.id || i} value={c.isim || c.cihaz_adi}>{c.isim || c.cihaz_adi}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="modal-label">Marka / Model (Sistem)</label>
                        <input required name="sistem" placeholder="Örn: Cisco Catalyst 2960" className={`modal-input ${temaSinifi}`} />
                    </div>
                    <div>
                        <label className="modal-label">SNMP Community</label>
                        <input required name="commmunity" defaultValue="public_lhu" className={`modal-input mono ${temaSinifi}`} />
                    </div>
                </div>

                <button type="submit" className="modal-submit-btn">
                    Cihazı Ağ Envanterine Ekle
                </button>
            </form>
        </div>
    )
}