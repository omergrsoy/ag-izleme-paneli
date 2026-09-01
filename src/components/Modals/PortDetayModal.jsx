import React from 'react';
import { Anchor, XCircle, Settings, Power, PowerOff, RotateCcw } from 'lucide-react';
import './css/PortDetayModal.css'; // Yeni CSS dosyamız dahil edildi

const YonetimVeYapilandirma = ({ aktifPort, portAyarKaydet, portSayaclariSifirla, kullaniciRol, koyuTema }) => {
    const temaSinifi = koyuTema ? 'dark' : '';
    const rolSinifi = kullaniciRol === 'intern' ? 'disabled' : '';

    const formatVlanNumber = (vlanStr) => {
        if (!vlanStr) return '';
        const num = vlanStr.replace(/\D/g, ''); 
        return num.padStart(2, '0');
    };

    return (
        <div>
            <h4 className="section-title indigo"><Settings size={14} /> Yönetim & Yapılandırma</h4>
            <div className={`port-card port-grid-2 ${rolSinifi} ${temaSinifi}`}>

                <div>
                    <label className="input-label">Port Hızı (Speed Limit)</label>
                    <select value={aktifPort.hiz} onChange={(e) => portAyarKaydet('hiz', e.target.value)} className={`port-input ${temaSinifi}`}>
                        <option value="10 Mbps">10 Mbps</option>
                        <option value="100 Mbps">100 Mbps</option>
                        <option value="1 Gbps">1 Gbps</option>
                        <option value="10 Gbps">10 Gbps</option>
                    </select>
                </div>

                <div>
                    <label className="input-label">İletim Modu (Duplex)</label>
                    <select value={aktifPort.duplex || 'Auto'} onChange={(e) => portAyarKaydet('duplex', e.target.value)} className={`port-input ${temaSinifi}`}>
                        <option value="Auto">Auto</option>
                        <option value="Full">Full Duplex</option>
                        <option value="Half">Half Duplex</option>
                    </select>
                </div>

                <div>
                    <label className="input-label">VLAN Ataması</label>
                    <div className="vlan-group">
                        <span className={`vlan-prefix ${temaSinifi}`}>VLAN-</span>
                        <input 
                            type="text" 
                            value={formatVlanNumber(aktifPort.vlan)} 
                            onChange={(e) => portAyarKaydet('vlan', `VLAN-${formatVlanNumber(e.target.value)}`)} 
                            className={`vlan-input ${temaSinifi}`} 
                            placeholder="Örn: 10"
                        />
                    </div>
                </div>

                <div className="action-buttons">
                    {aktifPort.tip.includes('PoE') ? (
                        <button 
                            onClick={() => portAyarKaydet('poeDurum', aktifPort.poeDurum === 'Açık' ? 'Kapalı' : 'Açık')} 
                            className={`btn-action btn-poe ${aktifPort.poeDurum === 'Açık' ? 'on' : 'off'}`}
                        >
                            {aktifPort.poeDurum === 'Açık' ? <Power size={14} /> : <PowerOff size={14} />}
                            PoE Gücü: {aktifPort.poeDurum || 'Kapalı'}
                        </button>
                    ) : (
                        <div className="flex-1"></div>
                    )}

                    <button onClick={portSayaclariSifirla} className={`btn-action btn-reset ${temaSinifi}`}>
                        <RotateCcw size={14} /> Sayaçları Sıfırla
                    </button>
                </div>

            </div>
        </div>
    );
};


export default function PortDetayModal({ seciliPortModal, setSeciliPortModal, portlar, cihazlar, portAyarKaydet, portSayaclariSifirla, setSeciliCihazModal, kullaniciRol, koyuTema }) {

    const aktifPort = portlar.find(p => p.id === seciliPortModal.id) || seciliPortModal;
    const temaSinifi = koyuTema ? 'dark' : '';
    const isActive = aktifPort.durum === 'Aktif';

    const rawTx = parseInt(aktifPort.tx) || 0;
    const rawRx = parseInt(aktifPort.rx) || 0;
    const txYuzde = Math.min(100, (rawTx / (aktifPort.hiz?.includes('10 G') ? 10000 : 1000)) * 100);
    const rxYuzde = Math.min(100, (rawRx / (aktifPort.hiz?.includes('10 G') ? 10000 : 1000)) * 100);

    const getHataOrani = (hataMetni) => {
        if (!hataMetni) return '%0.00';
        const temizRakam = String(hataMetni).replace('%', '').trim();
        return `%${temizRakam}`;
    };

    return (
        <div 
            className="modal-overlay"
            onClick={(e) => { if (e.target === e.currentTarget) setSeciliPortModal(null); }}
        >
            <div className={`port-modal-container ${temaSinifi}`}>
                
                {/* Header */}
                <div className={`port-header ${temaSinifi}`}>
                    <div className="port-header-info">
                        <div className={`port-icon-wrapper ${isActive ? 'active' : 'inactive'}`}>
                            <Anchor className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="port-title">{aktifPort.port} Detayları</h3>
                            <p 
                                className="port-subtitle"
                                onClick={() => { setSeciliCihazModal(cihazlar.find(c => c.isim === aktifPort.cihaz)); setSeciliPortModal(null); }}
                            >
                                Cihaz: {aktifPort.cihaz}
                            </p>
                        </div>
                    </div>
                    <button onClick={() => setSeciliPortModal(null)} className="modal-close-btn">
                        <XCircle size={24} />
                    </button>
                </div>
                
                {/* Body */}
                <div className="port-body">
                    <YonetimVeYapilandirma 
                        aktifPort={aktifPort} portAyarKaydet={portAyarKaydet} 
                        portSayaclariSifirla={portSayaclariSifirla} kullaniciRol={kullaniciRol} koyuTema={koyuTema} 
                    />

                    <div>
                        <div className="port-grid-2">
                            <div className={`info-box ${temaSinifi}`}>
                                <span className="input-label">Mac Adresi</span>
                                <span className="info-val-mono">{aktifPort.mac}</span>
                            </div>
                            <div className={`info-box ${temaSinifi}`}>
                                <span className="input-label">Operasyonel Durum</span>
                                <span className={`info-val-status ${isActive ? 'active' : 'inactive'}`}>{aktifPort.durum}</span>
                            </div>
                        </div>

                        <div className="mt-6">
                            <h4 className="section-title slate">Anlık Trafik & Analiz (Canlı)</h4>
                            <div className={`port-card ${temaSinifi}`}>
                                
                                <div className="traffic-row">
                                    <div className="traffic-stats">
                                        <span>Gelen Trafik (Rx)</span>
                                        <span className="rx-val">{aktifPort.rx}</span>
                                    </div>
                                    <div className="progress-bg">
                                        <div className="progress-fill rx" style={{ width: isActive ? `${rxYuzde}%` : '0%' }}></div>
                                    </div>
                                </div>

                                <div className="traffic-row">
                                    <div className="traffic-stats">
                                        <span>Giden Trafik (Tx)</span>
                                        <span className="tx-val">{aktifPort.tx}</span>
                                    </div>
                                    <div className="progress-bg">
                                        <div className="progress-fill tx" style={{ width: isActive ? `${txYuzde}%` : '0%' }}></div>
                                    </div>
                                </div>
                                
                                <div className="error-row">
                                    <span className="input-label mb-0">Paket Kaybı (Hata Oranı):</span>
                                    <span className={`error-val ${parseFloat(aktifPort.hata) > 0 ? 'danger' : 'safe'}`}>
                                        {getHataOrani(aktifPort.hata)}
                                    </span>       
                                </div>

                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}