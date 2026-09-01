import React from 'react';
import { Search, Trash2, ArrowRightLeft } from 'lucide-react';
import './css/Baglantilar.css'; // CSS dosyamızı ekliyoruz

export default function Baglantilar({ filtreliBaglantilar, baglantiArama, setBaglantiArama, baglantiDurumFiltre, setBaglantiDurumFiltre,
    baglantiSiralama, setBaglantiSiralama, kullaniciRol, setBaglantiEkleModalAcik, baglantiSil, setAktifSekme, setPortTipFiltre,
    setSeciliCihazModal, setSeciliPortModal, cihazlar, portlar, koyuTema }) {

    const temaSinifi = koyuTema ? 'dark' : '';

    return (
        <div className="baglantilar-container">

            {/* Arama ve Filtre Çubuğu */}
            <div className={`filtre-cubugu ${temaSinifi}`}>
                <div className="arama-kutusu">
                    <Search size={16} className="arama-icon" />
                    <input
                        type="text"
                        placeholder="Bağlantı ID, Cihaz İsmi Ara..."
                        value={baglantiArama}
                        onChange={e => setBaglantiArama(e.target.value)}
                        className={`arama-input ${temaSinifi}`}
                    />
                </div>
                <div className="filtre-araclari">
                    <select value={baglantiDurumFiltre} onChange={e => setBaglantiDurumFiltre(e.target.value)} className={`filtre-select ${temaSinifi}`}>
                        <option value="Tümü">Tümü</option>
                        <option value="Aktif">Aktif</option>
                        <option value="Pasif">Pasif/Kopuk</option>
                    </select>
                    <select value={baglantiSiralama} onChange={e => setBaglantiSiralama(e.target.value)} className={`filtre-select primary ${temaSinifi}`}>
                        <option value="id">Link ID'ye Göre</option>
                        <option value="kaynak">Kaynak Cihaza Göre</option>
                        <option value="hedef">Hedef Cihaza Göre</option>
                        <option value="durum">Duruma Göre</option>
                    </select>
                    <button
                        disabled={kullaniciRol === 'intern'}
                        onClick={() => setBaglantiEkleModalAcik(true)}
                        className="btn-yeni-baglanti"
                    >
                        + Yeni Bağlantı
                    </button>
                </div>
            </div>

            {/* Bağlantı Kartları Grid Alanı */}
            <div className={`baglanti-grid ${temaSinifi}`}>
                {filtreliBaglantilar?.map(b => {
                    const kaynakCihaz = b.kaynak || b.kaynak_adi || 'Bilinmiyor';
                    const hedefCihaz = b.hedef || b.hedef_adi || 'Bilinmiyor';
                    const kaynakPortAdi = b.kaynakPort || b.kaynak_port || 'Port Bulunamadı';
                    const hedefPortAdi = b.hedefPort || b.hedef_port || 'Port Bulunamadı';

                    const isAktif = b.durum === 'Aktif';

                    return (
                        <div key={b.id} className={`baglanti-card ${temaSinifi}`}>
                            {/* Üst Şerit */}
                            <div className={`durum-seridi ${isAktif ? 'aktif' : 'pasif'} ${temaSinifi}`}></div>

                            {/* Silme Butonu */}
                            <button
                                onClick={() => { if (window.confirm('Bağlantıyı silmek istiyor musunuz?')) baglantiSil(b.id); }}
                                disabled={kullaniciRol === 'intern'}
                                className="btn-sil"
                                title="Bağlantıyı Sil"
                            >
                                <Trash2 size={16} />
                            </button>

                            {/* İçerik */}
                            <div>
                                <div className={`card-header ${temaSinifi}`}>
                                    <span className={`link-id ${temaSinifi}`}>Link ID: {b.id}</span>
                                    <span
                                        className={`link-tip ${temaSinifi}`}
                                        onClick={() => {
                                            setAktifSekme('port-yonetimi');
                                            if (b.tip.includes('Fiber')) setPortTipFiltre('Fiber');
                                            else if (b.tip.includes('Bakır')) setPortTipFiltre('Bakır');
                                            else if (b.tip.includes('PoE')) setPortTipFiltre('PoE');
                                            else setPortTipFiltre('Tümü');
                                        }}
                                    >
                                        {b.tip}
                                    </span>
                                </div>

                                {/* Kaynak Cihaz */}
                                <div
                                    className={`cihaz-kutu ${temaSinifi}`}
                                    style={koyuTema ? { backgroundColor: 'transparent', borderColor: 'transparent', boxShadow: 'none' } : {}}
                                >
                                    <div className="cihaz-info">
                                        <div className="nokta kaynak"></div>
                                        <div onClick={() => setSeciliCihazModal(cihazlar.find(c => c.isim === kaynakCihaz))}>
                                            <p className="cihaz-etiket">Kaynak</p>
                                            <p className="cihaz-isim kaynak hover:opacity-80">{kaynakCihaz}</p>
                                        </div>
                                    </div>
                                    <div className="port-info hover:opacity-80" onClick={() => setSeciliPortModal(portlar.find(p => p.cihaz === b.kaynak && p.port === b.kaynakPort))}>
                                        <p className="cihaz-etiket">Port</p>
                                        <p className="port-isim kaynak">{kaynakPortAdi}</p>
                                    </div>
                                </div>

                                <div className="ok-ikonu"><ArrowRightLeft size={16} /></div>
                                
                                {/* Hedef Cihaz */}
                                <div
                                    className={`cihaz-kutu ${temaSinifi}`}
                                    style={koyuTema ? { backgroundColor: 'transparent', borderColor: 'transparent', boxShadow: 'none' } : {}}
                                >
                                    <div className="cihaz-info">
                                        <div className="nokta hedef"></div>
                                        <div onClick={() => setSeciliCihazModal(cihazlar.find(c => c.isim === hedefCihaz))}>
                                            <p className="cihaz-etiket">Hedef</p>
                                            <p className="cihaz-isim hedef hover:opacity-80">{hedefCihaz}</p>
                                        </div>
                                    </div>
                                    <div className="port-info hover:opacity-80" onClick={() => setSeciliPortModal(portlar.find(p => p.cihaz === hedefCihaz && p.port === hedefPortAdi))}>
                                        <p className="cihaz-etiket">Port</p>
                                        <p className="port-isim hedef">{hedefPortAdi}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Kart Alt Bilgi (Footer) */}
                            <div className={`card-footer ${temaSinifi}`}>
                                <span className="durum-etiket">Link Durumu</span>
                                <span className={`durum-metin ${isAktif ? 'aktif' : 'pasif'}`}>
                                    {isAktif ? 'ONLINE (UP)' : 'OFFLINE (DOWN)'}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    )
}