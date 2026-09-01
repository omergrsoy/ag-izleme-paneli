import React from 'react';
import { BookOpen, XCircle } from 'lucide-react';
import './css/ModalStyles.css'; // HARİCİ CSS DOSYASI EKLENDİ

export default function ARPEkleModal({ arpEkleModalAcik, setarpEkleModalAcik, arpEkleKaydet, cihazlar = [], koyuTema }) {
    if (!arpEkleModalAcik) return null;

    return (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setarpEkleModalAcik(false); }}>
            <form onSubmit={arpEkleKaydet} className={`modal-container ${koyuTema ? 'dark-modal' : ''}`}>
                
                <div className="modal-header">
                    <h3 className="modal-title"><BookOpen color="#6366f1" size={24} /> Yeni ARP/MAC Eşleşmesi</h3>
                    <button type="button" onClick={() => setarpEkleModalAcik(false)} className="modal-close-btn"><XCircle size={24} /></button>
                </div>

                <div className="modal-body">
                    <div>
                        <label className="modal-label">IP Adresi</label>
                        <input required name="ip" placeholder="Örn: 192.168.1.50" className={`modal-input mono ${koyuTema ? 'dark-input' : ''}`} />
                    </div>
                    
                    <div>
                        <label className="modal-label">MAC Adresi</label>
                        <input required name="mac" placeholder="Örn: 00:1A:2B:3C:4D:5E" className={`modal-input mono ${koyuTema ? 'dark-input' : ''}`} />
                    </div>

                    <div>
                        <label className="modal-label">İlgili Cihaz (Öğrenen Switch/Router)</label>
                        <select name="cihaz" className={`modal-input ${koyuTema ? 'dark-input' : ''}`}>
                            {cihazlar.map((c, i) => (<option key={i} value={c.isim || c.cihaz_adi}>{c.isim || c.cihaz_adi}</option>))}
                        </select>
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