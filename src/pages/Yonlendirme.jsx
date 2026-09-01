import React from 'react';
import { Search, RefreshCw } from 'lucide-react';
import './css/Yonlendirme.css'; // HARİCİ CSS DOSYASI EKLENDİ

export default function Yonlendirme({ 
    filtreliLLDP, filtreliARP, kesfiArama, setKesfiArama, kesfiLLDPFiltre, setKesfiLLDPFiltre,
    kesfiLLDPSiralama, setKesfiLLDPSiralama, kesfiARPFiltre, setKesfiARPFiltre, kesfiARPSiralama, setKesfiARPSiralama, 
    snmpYenile, snmpYenileniyor, setSeciliCihazModal, cihazlar, koyuTema, setlldpEkleModalAcik, setarpEkleModalAcik 
}) {
    return (
        <div className="yonlendirme-container">

            {/* Üst Arama ve Filtre Barlaması */}
            <div className={`yonlendirme-filter-bar ${koyuTema ? 'dark-bar' : ''}`}>
                <div className="search-wrapper">
                    <Search size={16} className="search-icon" />
                    <input 
                        type="text" 
                        placeholder="IP, MAC veya Cihaz İsmi Ara..." 
                        value={kesfiArama} 
                        onChange={e => setKesfiArama(e.target.value)} 
                        className={`search-input-field ${koyuTema ? 'dark-input-field' : ''}`} 
                    />
                </div>
                
                <div className="select-filters-group">
                    <select 
                        value={kesfiLLDPFiltre} 
                        onChange={e => setKesfiLLDPFiltre(e.target.value)} 
                        className={`filter-select ${koyuTema ? 'dark-select' : ''}`}
                    >
                        <option value="Tümü">Tüm LLDP Durumları</option>
                        <option value="Kuruldu">Komşuluk Kuruldu</option>
                        <option value="Zaman Aşımı">Zaman Aşımı / Pasif</option>
                    </select>

                    <select 
                        value={kesfiLLDPSiralama} 
                        onChange={e => setKesfiLLDPSiralama(e.target.value)} 
                        className={`filter-select indigo-accent ${koyuTema ? 'dark-select' : ''}`}
                    >
                        <option value="yerelCihaz">Yerel Cihaza Göre</option>
                        <option value="komsCihaz">Komşu Cihaza Göre</option>
                        <option value="durum">Duruma Göre</option>
                    </select>

                    <select 
                        value={kesfiARPFiltre} 
                        onChange={e => setKesfiARPFiltre(e.target.value)} 
                        className={`filter-select ${koyuTema ? 'dark-select' : ''}`}
                    >
                        <option value="Tümü">Tüm ARP Tipleri</option>
                        <option value="Dinamik">Dinamik</option>
                        <option value="Statik">Statik</option>
                    </select>

                    <select 
                        value={kesfiARPSiralama} 
                        onChange={e => setKesfiARPSiralama(e.target.value)} 
                        className={`filter-select indigo-accent ${koyuTema ? 'dark-select' : ''}`}
                    >
                        <option value="ip">IP Adresine Göre</option>
                        <option value="mac">MAC Adresine Göre</option>
                        <option value="cihaz">Cihaza Göre</option>
                    </select>
                </div>

                <button 
                    onClick={snmpYenile} 
                    className={`poll-button ${snmpYenileniyor ? 'updating' : ''}`}
                >
                    <RefreshCw size={14} style={{ marginRight: '0.5rem' }} className={snmpYenileniyor ? 'animate-spin' : ''} /> 
                    {snmpYenileniyor ? 'Güncelleniyor...' : 'Verileri Çek (Poll)'}
                </button>
            </div>

            {/* Tablolar Izgarası (LLDP & ARP) */}
            <div className="tables-grid">

                {/* LLDP/CDP(Cisco®) Tablosu */}
                <div className={`table-card ${koyuTema ? 'dark-card' : ''}`}>
                    <div className={`card-header ${koyuTema ? 'dark-header' : ''}`}>
                        <div className="header-title-group">
                            <span>LLDP / CDP Protokolleri Komşuluk Tablosu</span>
                            <span className="katman-badge">OSI 2.Katman</span>
                        </div>
                        <button onClick={() => setlldpEkleModalAcik(true)} className="btn-add-record">+ Kayıt Ekle</button>
                    </div>

                    <div className="table-scroll-area">
                        <table className="custom-table">
                            <thead>
                                <tr className={`table-head-row ${koyuTema ? 'dark-head-row' : ''}`}>
                                    <th className="table-head-cell">Yerel Cihaz / Port</th>
                                    <th className="table-head-cell">Komşu Cihaz / Port</th>
                                    <th className="table-head-cell" style={{ textAlign: 'center' }}>Durum</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtreliLLDP && filtreliLLDP.length > 0 ? (
                                    filtreliLLDP.map((l, i) => (
                                        <tr key={i} className={`table-body-row ${koyuTema ? 'dark-body-row' : ''}`}>
                                            <td className="table-body-cell">
                                                <div className="device-link" onClick={() => setSeciliCihazModal(cihazlar.find(c => (c.isim || c.cihaz_adi) === (l.yerelCihaz || l.yerel_cihaz)))}>
                                                    {l.yerelCihaz || l.yerel_cihaz}
                                                </div>
                                                <div className="font-mono-text">{l.yerelPort || l.yerel_port}</div>
                                            </td>
                                            <td className="table-body-cell">
                                                <div className="device-link emerald" onClick={() => setSeciliCihazModal(cihazlar.find(c => (c.isim || c.cihaz_adi) === (l.komsCihaz || l.komsu_cihaz)))}>
                                                    {l.komsCihaz || l.komsu_cihaz}
                                                </div>
                                                <div className="font-mono-text">{l.komsPort || l.komsu_port}</div>
                                            </td>
                                            <td className="table-body-cell" style={{ textAlign: 'center' }}>
                                                <span className={`status-badge ${String(l.durum || '').includes('KURULDU') || String(l.durum || '').includes('Komşuluk') ? 'success' : 'danger'}`}>
                                                    {l.protokol}: {l.durum}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="3" className="empty-message">
                                            Arama kriterlerine uygun komşuluk kaydı bulunamadı.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* ARP Tablosu */}
                <div className={`table-card ${koyuTema ? 'dark-card' : ''}`}>
                    <div className={`card-header ${koyuTema ? 'dark-header' : ''}`}>
                        <div className="header-title-group">
                            <span>ARP / MAC Eşleştirme Tablosu</span>
                            <span className="katman-badge">OSI 3.Katman</span>
                        </div>
                        <button onClick={() => setarpEkleModalAcik(true)} className="btn-add-record">+ Kayıt Ekle</button>
                    </div>

                    <div className="table-scroll-area">
                        <table className="custom-table">
                            <thead>
                                <tr className={`table-head-row ${koyuTema ? 'dark-head-row' : ''}`}>
                                    <th className="table-head-cell">IP Adresi</th>
                                    <th className="table-head-cell">MAC Adresi</th>
                                    <th className="table-head-cell">Arayüz / Tip</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtreliARP && filtreliARP.length > 0 ? (
                                    filtreliARP.map((a, i) => (
                                        <tr key={i} className={`table-body-row ${koyuTema ? 'dark-body-row' : ''}`}>
                                            <td className="table-body-cell font-mono-text" style={{ fontSize: '12px', fontWeight: 'bold', color: '#818cf8' }}>
                                                {a.ip_arp || a.ip}
                                            </td>
                                            <td className="table-body-cell font-mono-text" style={{ fontSize: '12px', color: '#94a3b8' }}>
                                                {a.mac_arp || a.mac}
                                            </td>
                                            <td className="table-body-cell">
                                                <div style={{ fontWeight: 'bold', color: koyuTema ? '#cbd5e1' : '#475569' }}>
                                                    {a.arayuzvlan || 'VLAN-1'} {a.arayuzPort ? `- ${a.arayuzPort}` : ''}
                                                </div>
                                                <div style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', fontWeight: 'bold', marginTop: '0.25rem' }}>
                                                    {a.tip}{' '}
                                                    <span 
                                                        className="device-link" 
                                                        onClick={() => setSeciliCihazModal(cihazlar.find(c => (c.isim || c.cihaz_adi) === (a.cihaz_adi || a.cihaz)))}
                                                    >
                                                        ({a.cihaz_adi || a.cihaz || a.arp_cihaz})
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="3" className="empty-message">
                                            ARP/MAC eşleştirme kaydı bulunamadı.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
}