import React from 'react';
import { ShieldAlert, AlertTriangle, XCircle, CheckCircle } from 'lucide-react';
import './css/GenelAlarmModal.css'; // Yeni CSS dosyamızı ekliyoruz (yolunuza göre düzenleyin)

export default function GenelAlarmModal({ aktifKritikAlarmlar, setGenelAlarmModalAcik, setSeciliAlarmModal, koyuTema }) {
    
    const formatTarih = (tarihMetni) => {
        if (!tarihMetni) return '-';
        const d = new Date(tarihMetni);
        if (!isNaN(d.getTime())) {
            return d.toLocaleString('tr-TR', {
                day: '2-digit', month: '2-digit', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
        }
        return tarihMetni;
    };

    const temaSinifi = koyuTema ? 'dark' : '';

    return (
        <div 
            className="modal-overlay"
            onClick={(e) => {
                if (e.target === e.currentTarget) setGenelAlarmModalAcik(false);
            }}
        >
            <div className={`alarm-modal-container ${temaSinifi}`}>
                
                {/* Başlık */}
                <div className={`alarm-header ${temaSinifi}`}>
                    <div className="alarm-header-info">
                        <div className="alarm-icon-wrapper">
                            <ShieldAlert size={24} />
                        </div>
                        <div>
                            <h3 className="alarm-title">Kritik Alarm Merkezi</h3>
                            <p className="alarm-subtitle">Sadece "Kritik" ve "Devam Eden" alarmlar listelenir.</p>
                        </div>
                    </div>
                    <button onClick={() => setGenelAlarmModalAcik(false)} className="modal-close-btn">
                        <XCircle size={24} />
                    </button>
                </div>

                {/* İçerik */}
                <div className="alarm-body">
                    {!aktifKritikAlarmlar || aktifKritikAlarmlar.length === 0 ? (
                        
                        /* Boş (Güvenli) Durum */
                        <div className={`empty-state ${temaSinifi}`}>
                            <CheckCircle size={48} className="empty-icon" />
                            <p className="empty-title">Şu anda aktif kritik alarm bulunmamaktadır.</p>
                            <p className="empty-subtitle">Ağ altyapısı stabil olarak çalışıyor.</p>
                        </div>

                    ) : (

                        /* Aktif Alarmlar Listesi */
                        aktifKritikAlarmlar.map(a => (
                            <div 
                                key={a.id} 
                                onClick={() => { setGenelAlarmModalAcik(false); setSeciliAlarmModal(a); }} 
                                className={`alarm-card ${temaSinifi}`}
                            >
                                <div>
                                    <h4 className="alarm-card-title">
                                        <AlertTriangle size={14} className="alarm-card-icon" /> 
                                        {a.cihaz_adi || a.cihaz}
                                    </h4>
                                    <p className="alarm-card-desc">{a.mesaj}</p>
                                </div>
                                <span className="alarm-card-date">
                                    {formatTarih(a.tarih || a.zaman)}
                                </span>
                            </div>
                        ))
                        
                    )}
                </div>
            </div>
        </div>
    )
}