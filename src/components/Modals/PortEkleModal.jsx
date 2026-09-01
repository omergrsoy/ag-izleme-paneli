import React from 'react';
import { Cable, XCircle } from 'lucide-react';
import './css/PortEkleModal.css'; // Yeni CSS dosyamız bağlandı

export default function PortEkleModal({ portEkleModalAcik, setPortEkleModalAcik, portEkleKaydet, cihazlar, koyuTema }) {
    if (!portEkleModalAcik) return null;

    // Temaya göre eklenecek ana class belirleniyor
    const temaSinifi = koyuTema ? 'dark' : '';

    return (
        <div 
            className="modal-overlay"
            onClick={(e) => {
                if (e.target === e.currentTarget) setPortEkleModalAcik(false);
            }}
        >
            <form onSubmit={portEkleKaydet} className={`modal-container ${temaSinifi}`}>
                
                <div className="modal-header">
                    <h3 className="modal-title">
                        <Cable className="modal-title-icon" /> Yeni Port Ekle
                    </h3>
                    <button type="button" onClick={() => setPortEkleModalAcik(false)} className="modal-close-btn">
                        <XCircle size={24} />
                    </button>
                </div>

                <div className="modal-content">
                    
                    {/* Cihaz ve Port Adı Alanı */}
                    <div className="modal-grid">
                        <div>
                            <label className="modal-label">Ait Olduğu Cihaz</label>
                            <select required name="cihaz" className={`modal-input ${temaSinifi}`}>
                                {cihazlar.map(c => <option key={c.id} value={c.isim}>{c.isim}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="modal-label">Port Adı</label>
                            <input required name="port" placeholder="Örn: Gi0/2" className={`modal-input mono ${temaSinifi}`} />
                        </div>
                    </div>

                    {/* Bağlantı Tipi ve Hız Alanı */}
                    <div className="modal-grid">
                        <div>
                            <label className="modal-label">Bağlantı Tipi</label>
                            <select name="tip" className={`modal-input ${temaSinifi}`}>
                                <option value="Bakır">Bakır</option>
                                <option value="Fiber">Fiber</option>
                                <option value="Ethernet">Ethernet</option>
                            </select>
                        </div>
                        <div>
                            <label className="modal-label">Maksimum Hız</label>
                            <select name="hiz" className={`modal-input ${temaSinifi}`}>
                                <option value="1 Gbps">1 Gbps</option>
                                <option value="10 Gbps">10 Gbps</option>
                                <option value="100 Mbps">100 Mbps</option>
                                <option value="10 Mbps">10 Mbps</option>
                            </select>
                        </div>
                    </div>

                    {/* Admin Durumu Alanı */}
                    <div>
                        <label className="modal-label">Admin Başlangıç Durumu</label>
                        <select name="admin" className={`modal-input ${temaSinifi}`}>
                            <option value="UP">UP (Aktif)</option>
                            <option value="DOWN">DOWN (Pasif)</option>
                        </select>
                    </div>

                </div>

                <button type="submit" className="modal-submit-btn">
                    Portu Sisteme Ekle
                </button>
                
            </form>
        </div>
    )
}