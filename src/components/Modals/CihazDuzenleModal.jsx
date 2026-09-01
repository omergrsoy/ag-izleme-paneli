import React from 'react';
import { Edit, XCircle } from 'lucide-react';
import './css/CihazDuzenleModal.css';

export default function CihazDuzenleModal({ cihazlar, cihazDuzenleModal, setCihazDuzenleModal, cihazDuzenleKaydet, koyuTema }) {
    if (!cihazDuzenleModal) return null;
    
    const digerCihazlar = cihazlar.filter(c => (c.isim || c.cihaz_adi) !== (cihazDuzenleModal.isim || cihazDuzenleModal.cihaz_adi));
    const temaSinifi = koyuTema ? 'dark' : '';

    return (
        <div 
            className="modal-overlay"
            onClick={(e) => {
                if (e.target === e.currentTarget) setCihazDuzenleModal(null);
            }}
        >
            <form onSubmit={cihazDuzenleKaydet} className={`modal-container ${temaSinifi}`}>
                
                <div className="modal-header">
                    <h3 className="modal-title">
                        <Edit className="modal-title-icon" /> Cihazı Düzenle
                    </h3>
                    <button type="button" onClick={() => setCihazDuzenleModal(null)} className="modal-close-btn">
                        <XCircle size={24} />
                    </button>
                </div>

                <div className="modal-content">
                    <div>
                        <label className="modal-label">Cihaz İsmi</label>
                        <input required name="isim" defaultValue={cihazDuzenleModal.isim || cihazDuzenleModal.cihaz_adi || ''} className={`modal-input ${temaSinifi}`} />
                    </div>
                    <div>
                        <label className="modal-label">IP Adresi</label>
                        <input required name="ip" defaultValue={cihazDuzenleModal.ip || ''} className={`modal-input mono ${temaSinifi}`} />
                    </div>

                    <div className="modal-grid">
                        <div>
                            <label className="modal-label">Cihaz Tipi</label>
                            <select name="tip" defaultValue={cihazDuzenleModal.tip || 'Switch'} className={`modal-input ${temaSinifi}`}>
                                <option value="Switch">Switch</option>
                                <option value="Router">Router</option>
                                <option value="Firewall">Firewall</option>
                                <option value="Sunucu">Sunucu</option>
                                <option value="Access Point">Access Point</option>
                            </select>
                        </div>
                        <div>
                            <label className="modal-label">Lokasyon / Blok</label>
                            <select name="blok" defaultValue={cihazDuzenleModal.blok || 'A Blok'} className={`modal-input ${temaSinifi}`}>
                                <option value="A Blok">A Blok</option>
                                <option value="B Blok">B Blok</option>
                                <option value="C Blok">C Blok</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="modal-label">Bağlı Olduğu Üst Cihaz (Uplink)</label>
                        <select name="bagliOlduguSwitch" 
                        defaultValue={cihazDuzenleModal.bagliOlduguSwitch || 'Yok'} className={`modal-input ${temaSinifi}`}>
                            <option value="Yok">Yok (Bu bir Ana Omurgadır)</option>
                            {digerCihazlar.map((c, i) => (
                                <option key={c.id || i} value={c.isim || c.cihaz_adi}>{c.isim || c.cihaz_adi}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="modal-label">Marka / Model (Sistem)</label>
                        <input required name="sistem" 
                        defaultValue={cihazDuzenleModal.sistem || ''} className={`modal-input ${temaSinifi}`} />
                    </div>
                    <div>
                        <label className="modal-label">SNMP Community</label>
                        <input required name="commmunity" 
                        defaultValue={cihazDuzenleModal.commmunity || cihazDuzenleModal.community || 'public_lhu'} className={`modal-input mono ${temaSinifi}`} />
                    </div>
                </div>

                <button type="submit" className="modal-submit-btn">
                    Değişiklikleri Kaydet
                </button>
            </form>
        </div>
    )
}