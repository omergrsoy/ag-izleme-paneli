import React from 'react';
import { Link, XCircle } from 'lucide-react';
import './css/ModalStyles.css'; // HARİCİ CSS DOSYASI EKLENDİ

export default function LLDPEkleModal({ lldpEkleModalAcik, setlldpEkleModalAcik, lldpEkleKaydet, cihazlar = [], koyuTema }) {
    if (!lldpEkleModalAcik) return null;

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
                            <select name="yerelCihaz" className={`modal-input ${koyuTema ? 'dark-input' : ''}`}>
                                {cihazlar.map((c, i) => (<option key={i} value={c.isim || c.cihaz_adi}>{c.isim || c.cihaz_adi}</option>))}
                            </select>
                        </div>
                        <div>
                            <label className="modal-label">Yerel Port</label>
                            <input required name="yerelPort" placeholder="Örn: Gi0/1" className={`modal-input mono ${koyuTema ? 'dark-input' : ''}`} />
                        </div>
                    </div>

                    <div className="modal-grid-2">
                        <div>
                            <label className="modal-label">Komşu Cihaz</label>
                            <select name="komsCihaz" className={`modal-input ${koyuTema ? 'dark-input' : ''}`}>
                                {cihazlar.map((c, i) => (<option key={i} value={c.isim || c.cihaz_adi}>{c.isim || c.cihaz_adi}</option>))}
                            </select>
                        </div>
                        <div>
                            <label className="modal-label">Komşu Port</label>
                            <input required name="komsPort" placeholder="Örn: Eth1/2" className={`modal-input mono ${koyuTema ? 'dark-input' : ''}`} />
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