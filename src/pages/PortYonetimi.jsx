import React from 'react';
import { Search } from 'lucide-react';
import './css/PortYonetimi.css'; // Yeni CSS'imizi bağladık

export default function PortYonetimi({ 
    filtreliPortlar, portArama, setPortArama, portTipFiltre, setPortTipFiltre, portDurumFiltre,
    setPortDurumFiltre, portSiralama, setPortSiralama, kullaniciRol, setPortEkleModalAcik, setSeciliPortModal, portDurumDegistir, cihazlar,
    setSeciliCihazModal, koyuTema 
}) {

    const temaSinifi = koyuTema ? 'dark' : '';
    const isIntern = kullaniciRol === 'intern';

    return (
        <div className="port-yonetimi-container">
            
            {/* Üst Filtre Alanı */}
            <div className={`filtre-cubugu ${temaSinifi}`}>
                <div className="arama-kutusu">
                    <Search size={16} className="arama-icon" />
                    <input 
                        type="text" 
                        placeholder="Port Adı, Cihaz İsmi Ara..." 
                        value={portArama} 
                        onChange={e => setPortArama(e.target.value)} 
                        className={`arama-input ${temaSinifi}`} 
                    />
                </div>
                <div className="filtre-araclari">
                    <select value={portTipFiltre} onChange={e => setPortTipFiltre(e.target.value)} className={`filtre-select ${temaSinifi}`}>
                        <option value="Tümü">Tüm Tipler</option>
                        <option value="Fiber">Fiber</option>
                        <option value="Bakır">Bakır</option>
                        <option value="PoE">PoE</option>
                    </select>
                    
                    <select value={portDurumFiltre} onChange={e => setPortDurumFiltre(e.target.value)} className={`filtre-select ${temaSinifi}`}>
                        <option value="Tümü">Tüm Durumlar</option>
                        <option value="Aktif">Aktif</option>
                        <option value="Pasif">Pasif</option>
                    </select>
                    
                    <select value={portSiralama} onChange={e => setPortSiralama(e.target.value)} className={`filtre-select primary ${temaSinifi}`}>
                        <option value="port">Port Adına Göre</option>
                        <option value="cihaz">Cihaz İsmine Göre</option>
                        <option value="tip">Tipe Göre</option>
                        <option value="durum">Duruma Göre</option>
                    </select>
                    
                    <button 
                        disabled={isIntern} 
                        onClick={() => setPortEkleModalAcik(true)} 
                        className="btn-yeni-port"
                    >
                        + Yeni Port
                    </button>
                </div>
            </div>

            {/* Tablo Alanı */}
            <div className={`tablo-kapsayici ${temaSinifi}`}>
                <div className={`tablo-ust-baslik ${temaSinifi}`}>
                    Ağ Portları (Arayüzler) Merkezi
                </div>
                
                <table className="port-tablosu">
                    <thead>
                        <tr className={`tablo-baslik-satiri ${temaSinifi}`}>
                            <th className="tablo-th">Port Adı</th>
                            <th className="tablo-th">Cihaz İsmi</th>
                            <th className="tablo-th">Tip / Hız</th>
                            <th className="tablo-th">Admin / Oper Durumu</th>
                            <th className="tablo-th th-sag">İşlemler</th>
                        </tr>
                    </thead>
                    <tbody className={`tablo-govde ${temaSinifi}`}>
                        {filtreliPortlar?.map(p => {
                            const isUp = p.admin === 'UP';
                            const isAktif = p.durum === 'Aktif';

                            return (
                                <tr key={p.id}>
                                    <td className="td-port">{p.port}</td>
                                    
                                    <td className="td-cihaz" onClick={() => setSeciliCihazModal(cihazlar.find(c => c.isim === p.cihaz))}>
                                        {p.cihaz}
                                    </td>
                                    
                                    <td className="td-tip">
                                        <span className="tip-badge">{p.tip}</span> 
                                        <span className="hiz-metni">{p.hiz}</span>
                                    </td>
                                    
                                    <td className="td-standart">
                                        <span className={`durum-badge ${isUp ? 'up' : 'down'}`}>
                                            A: {p.admin}
                                        </span>
                                        <span className={`durum-badge ${isAktif ? 'up' : 'down'}`} style={{marginRight: 0}}>
                                            O: {p.durum}
                                        </span>
                                    </td>
                                    
                                    <td className="islemler-hucresi">
                                        <button 
                                            onClick={() => setSeciliPortModal(p)} 
                                            className="btn-analiz"
                                        >
                                            Analiz Et
                                        </button>
                                        
                                        <button
                                            disabled={isIntern}
                                            onClick={() => portDurumDegistir(p.id, p.cihaz, p.port, p.admin)}
                                            className={`btn-durum-degistir ${isUp ? 'up' : 'down'}`}
                                        >
                                            {isUp ? 'Kapat (DOWN)' : 'Aç (UP)'}
                                        </button>
                                    </td>
                                </tr>
                            )
                        })}

                        {filtreliPortlar?.length === 0 && (
                            <tr>
                                <td colSpan="5" className="bos-liste-td">
                                    Arama kriterlerine uygun port bulunamadı.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}