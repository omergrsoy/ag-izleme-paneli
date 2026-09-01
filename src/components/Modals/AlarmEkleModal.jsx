import React from 'react';
import { ShieldAlert, XCircle } from 'lucide-react';
import './css/AlarmEkleModal.css';

export default function AlarmEkleModal({ alarmEkleModalAcik, setAlarmEkleModalAcik, alarmEkleKaydet, cihazlar, koyuTema }) {
    if (!alarmEkleModalAcik) return null;

    // Temaya göre dinamik sınıf ataması
    const temaSinifi = koyuTema ? 'dark' : '';

    return (
        <div
            className="modal-overlay"
            onClick={(e) => {
                if (e.target === e.currentTarget) setAlarmEkleModalAcik(false);
            }}
        >
            <form onSubmit={alarmEkleKaydet} className={`modal-container ${temaSinifi}`}>
                <div className="modal-header">
                    <h3 className="modal-title">
                        <ShieldAlert className="modal-title-icon" />
                        Manuel Hata Kaydı
                    </h3>
                    <button type="button" onClick={() => setAlarmEkleModalAcik(false)} className="modal-close-btn">
                        <XCircle size={24} />
                    </button>
                </div>

                <div className="modal-content">
                    <div>
                        <label className="modal-label">Etkilenen Cihaz</label>
                        <select required name="cihaz" className={`modal-input ${temaSinifi}`}>
                            {cihazlar.map(c => <option key={c.id} value={c.isim}>{c.isim}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="modal-label">Önem Derecesi (Seviye)</label>
                        <select name="seviye" className={`modal-input ${temaSinifi}`}>
                            <option value="Kritik">Kritik (Acil Müdahale)</option>
                            <option value="Uyarı">Uyarı (Gözlem Gerekli)</option>
                            <option value="Bilgi">Bilgi (Sistem Olayı)</option>
                        </select>
                    </div>
                    <div>
                        <label className="modal-label">Hata / Uyarı Mesajı Detayı</label>
                        <textarea required name="mesaj" rows="3" placeholder="Hatayı veya log detayını buraya girin..." className={`modal-input modal-textarea ${temaSinifi}`}></textarea>
                    </div>
                </div>

                <button type="submit" className="modal-submit-btn">
                    Alarmı Tetikle
                </button>
            </form>
        </div>
    )
}