import React from 'react';
import { Sliders, AlertTriangle, Mail, Info } from 'lucide-react';
import './css/Ayarlar.css'; // Yeni CSS dosyamızı bağlıyoruz

export default function Ayarlar({ ayarFormu, setAyarFormu, kullaniciRol, ayarlariKaydet, ayarlarKaydedildi, koyuTema }) {
    
    // Tema sınıfını ve stajyer devre dışı bırakma sınıfını tanımlıyoruz
    const temaSinifi = koyuTema ? 'dark' : '';
    const rolSinifi = kullaniciRol === 'intern' ? 'disabled' : '';

    return (
        <div className="ayarlar-container">
            
            {/* SOL KUTU: Konfigürasyon Formu */}
            <div className={`ayarlar-card config-card ${temaSinifi}`}>
                <h3 className={`section-title ${temaSinifi}`}>
                    <Sliders className="mr-3" size={20} /> Konfigürasyon Parametreleri
                </h3>

                {kullaniciRol === 'intern' && (
                    <div className="intern-alert">
                        <AlertTriangle size={16} className="mr-2" /> 
                        Stajyer (Read-Only) yetkisine sahipsiniz. Ayarları görüntüleyebilirsiniz ancak değiştiremezsiniz.
                    </div>
                )}

                <div className={`form-grid ${rolSinifi}`}>
                    <div>
                        <label className="input-label">SNMP Tarama Hızı (Sn)</label>
                        <input type="number" value={ayarFormu.kontrolPeriyodu} onChange={(e) => setAyarFormu({ ...ayarFormu, kontrolPeriyodu: e.target.value })} className={`form-input ${temaSinifi}`} />
                    </div>
                    <div>
                        <label className="input-label">Ağ Sağlık Skoru Periyodu (Dk)</label>
                        <input type="number" value={ayarFormu.skorPeriyodu} onChange={(e) => setAyarFormu({ ...ayarFormu, skorPeriyodu: e.target.value })} className={`form-input ${temaSinifi}`} />
                    </div>
                    <div>
                        <label className="input-label">Cihaz Düşme Eşik Sayısı</label>
                        <input type="number" value={ayarFormu.hataEsikSayisi} onChange={(e) => setAyarFormu({ ...ayarFormu, hataEsikSayisi: e.target.value })} className={`form-input ${temaSinifi}`} />
                    </div>
                    
                    <div className="col-span-2">
                        <label className="input-label">SNMP Community String</label>
                        <input type="text" value={ayarFormu.snmpCommunity} onChange={(e) => setAyarFormu({ ...ayarFormu, snmpCommunity: e.target.value })} className={`form-input mono ${temaSinifi}`} />
                    </div>
                    <div className="col-span-2">
                        <label className="input-label">İzlenecek IP Blokları (CIDR)</label>
                        <input type="text" value={ayarFormu.ipAraligi} onChange={(e) => setAyarFormu({ ...ayarFormu, ipAraligi: e.target.value })} className={`form-input mono ${temaSinifi}`} />
                    </div>
                    
                    <div>
                        <label className="input-label">Kritik CPU Eşigi (%)</label>
                        <input type="number" value={ayarFormu.cpuEsigi} onChange={(e) => setAyarFormu({ ...ayarFormu, cpuEsigi: e.target.value })} className={`form-input danger ${temaSinifi}`} />
                    </div>
                    <div>
                        <label className="input-label">Kritik RAM Eşigi (%)</label>
                        <input type="number" value={ayarFormu.ramEsigi} onChange={(e) => setAyarFormu({ ...ayarFormu, ramEsigi: e.target.value })} className={`form-input danger ${temaSinifi}`} />
                    </div>

                    {/* E-Posta Yapılandırması */}
                    <div className="col-span-2" style={{ paddingTop: '1rem', borderTop: '1px solid rgba(100, 116, 139, 0.2)', marginTop: '0.5rem' }}>
                        <h4 className="sub-section-title"><Mail size={16} className="mr-2" /> E-Posta Alarm Yapılandırması</h4>
                        
                        <div className="form-grid">
                            <div>
                                <label className="input-label">Uyarı Gönderen E-Posta</label>
                                <input type="email" value={ayarFormu.gonderenEposta} onChange={(e) => setAyarFormu({ ...ayarFormu, gonderenEposta: e.target.value })} className={`form-input ${temaSinifi}`} />
                            </div>
                            <div>
                                <label className="input-label">Uyarı Alacak Sistem Yöneticisi</label>
                                <input type="email" value={ayarFormu.smtpEposta} onChange={(e) => setAyarFormu({ ...ayarFormu, smtpEposta: e.target.value })} className={`form-input ${temaSinifi}`} />
                            </div>
                            <div>
                                <label className="input-label">SMTP Host Sunucusu</label>
                                <input type="text" value={ayarFormu.smtpHost} onChange={(e) => setAyarFormu({ ...ayarFormu, smtpHost: e.target.value })} className={`form-input mono ${temaSinifi}`} />
                            </div>
                            <div>
                                <label className="input-label">SMTP Port</label>
                                <div className="checkbox-group">
                                    <input type="number" value={ayarFormu.smtpPort} onChange={(e) => setAyarFormu({ ...ayarFormu, smtpPort: e.target.value })} className={`form-input mono ${temaSinifi}`} style={{flex: 1}} />
                                    
                                    <label className="checkbox-label">
                                        <input type="checkbox" checked={ayarFormu.smtpTls} onChange={(e) => setAyarFormu({ ...ayarFormu, smtpTls: e.target.checked })} className="custom-checkbox" />
                                        <span className="input-label" style={{marginBottom: 0}}>TLS/SSL Kullan</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* SAĞ KUTU: Servis Özeti */}
            <div className={`ayarlar-card summary-card ${temaSinifi}`}>
                <div>
                    <h3 className={`section-title summary-title ${temaSinifi}`}>
                        <Info className="mr-3" size={20} /> Servis Özeti
                    </h3>
                    <div className={`summary-content ${temaSinifi}`}>
                        <p><strong>Poller Servisi:</strong> Her <span className="text-hl">{ayarFormu.kontrolPeriyodu} saniyede</span> cihazlara SNMP sorgusu atılır.</p>
                        <p><strong>Akıllı Skor Analizi:</strong> Her <span className="text-hl">{ayarFormu.skorPeriyodu} dakikada</span> bir sağlık verileri değerlendirilir.</p>
                        <p><strong>Downtime Kuralı:</strong> <span className="text-hl">{ayarFormu.hataEsikSayisi} ardışık timeout</span> durumunda alarm üretilir.</p>
                        <p><strong>Tetikleyiciler:</strong> CPU <span className="text-dg">%{ayarFormu.cpuEsigi}</span> veya RAM <span className="text-dg">%{ayarFormu.ramEsigi}</span> aşıldığında <span className="text-hl">{ayarFormu.gonderenEposta}</span> adresi üzerinden bildirim fırlatılır.</p>
                    </div>
                </div>
                
                <button
                    onClick={ayarlariKaydet}
                    disabled={kullaniciRol === 'intern'}
                    className={`btn-save ${ayarlarKaydedildi ? 'success' : ''}`}
                >
                    {ayarlarKaydedildi ? 'AYARLAR KAYDEDİLDİ ✔' : 'AYARLARI KAYDET'}
                </button>
            </div>
        </div>
    )
}