import React from 'react';
import { Save, XCircle } from 'lucide-react';
import './css/YedekEkleModal.css'; // Yeni CSS dosyamızı ekliyoruz

export default function YedekEkleModal({ yedekEkleModalAcik, setYedekEkleModalAcik, yedekEkleKaydet, koyuTema }) {
    if (!yedekEkleModalAcik) return null;
    
    // Temaya göre dinamik sınıf ataması
    const temaSinifi = koyuTema ? 'dark' : '';

    return (
        <div 
            className="modal-overlay"
            onClick={(e) => {
                if (e.target === e.currentTarget) setYedekEkleModalAcik(false);
            }}
        >
            <form onSubmit={yedekEkleKaydet} className={`modal-container ${temaSinifi}`}>
                <div className="modal-header">
                    <h3 className="modal-title">
                        <Save className="modal-title-icon" /> Yeni Yedek Al
                    </h3>
                    <button type="button" onClick={() => setYedekEkleModalAcik(false)} className="modal-close-btn">
                        <XCircle size={24} />
                    </button>
                </div>
                
                <div className="modal-content">
                    <div>
                        <label className="modal-label">Yedekleme Tipi</label>
                        <select name="tip" className={`modal-select ${temaSinifi}`}>
                            <option value="Manuel (Tam Yedek)">Manuel (Tam)</option>
                            <option value="Manuel (Sadece Config)">Manuel (Sadece Config)</option>
                            <option value="Kritik Operasyon Öncesi">Kritik Öncesi</option>
                        </select>
                    </div>
                    
                    <div className="info-box">
                        Bu işlem ağ donanımlarındaki güncel "Running-Config" dosyalarını merkezi sunucuya çekecektir. Cihaz sayısına bağlı olarak birkaç dakika sürebilir.
                    </div>
                </div>
                
                <button type="submit" className="modal-submit-btn">
                    Yedekleme İşlemini Başlat
                </button>
            </form>
        </div>
    )
}