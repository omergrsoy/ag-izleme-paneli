import React from 'react';
import { Search, Zap, RotateCcw, Edit, Power, Trash2 } from 'lucide-react';
import './css/CihazYonetimi.css';

export default function CihazYonetimi({ 
  filtreliCihazlar, aramaMetni, setAramaMetni, filtreBlok, setFiltreBlok, filtreTip, setFiltreTip,
  filtreDurum, setFiltreDurum, siralama, setSiralama, kullaniciRol, setCihazEkleModalAcik, 
  setSeciliCihazModal, cihazYenile, cihazSifirla, setCihazDuzenleModal, cihazYenidenBaslat, cihazSil, koyuTema, CihazIkonu 
}) {

  const temaSinifi = koyuTema ? 'dark' : '';
  const isIntern = kullaniciRol === 'intern';

  return (
    <div className={`cihaz-yonetimi-container ${temaSinifi}`}>
      
      {/* Üst Filtre ve Arama Çubuğu */}
      <div className={`filtre-cubugu ${temaSinifi}`}>
        <div className="arama-kutusu">
          <Search size={16} className="arama-icon" />
          <input 
            type="text" 
            placeholder="Cihaz İsmi veya IP Ara..." 
            value={aramaMetni} 
            onChange={e => setAramaMetni(e.target.value)} 
            className={`arama-input ${temaSinifi}`} 
          />
        </div>
        <div className="filtre-araclari">
          <select value={filtreBlok} onChange={e => setFiltreBlok(e.target.value)} className={`filtre-select ${temaSinifi}`}>
            <option value="Tümü">Tüm Bloklar</option>
            <option value="A Blok">A Blok</option>
            <option value="B Blok">B Blok</option>
            <option value="C Blok">C Blok</option>
          </select>
          <select value={filtreTip} onChange={e => setFiltreTip(e.target.value)} className={`filtre-select ${temaSinifi}`}>
            <option value="Tümü">Tüm Tipler</option>
            <option value="Switch">Switch</option>
            <option value="Router">Router</option>
            <option value="Firewall">Firewall</option>
            <option value="Sunucu">Sunucu</option>
            <option value="Access Point">Access Point</option>
            <option value="Backbone">Backbone Cihazlar</option>
          </select>
          <select value={filtreDurum} onChange={e => setFiltreDurum(e.target.value)} className={`filtre-select ${temaSinifi}`}>
            <option value="Tümü">Tüm Durumlar</option>
            <option value="Aktif">Aktif</option>
            <option value="Pasif">Pasif</option>
          </select>
          <select value={siralama} onChange={e => setSiralama(e.target.value)} className={`filtre-select primary ${temaSinifi}`}>
            <option value="tip">Tipe Göre</option>
            <option value="isim">İsme Göre Sırala</option>
            <option value="durum">Duruma Göre</option>
            <option value="zaman">Kontrol Zamanına Göre</option>
          </select>
          <button 
            disabled={isIntern} 
            onClick={() => setCihazEkleModalAcik(true)} 
            className="btn-yeni-cihaz"
          >
            + Yeni Cihaz Ekle
          </button>
        </div>
      </div>

      {/* Tablo Alanı */}
      <div className={`tablo-kapsayici ${temaSinifi}`}>
        <table className="cihaz-tablosu">
          <thead className={`tablo-baslik ${temaSinifi}`}>
            <tr>
              <th>Cihaz İsmi ve Tipi</th>
              <th>IP Adresi</th>
              <th>Marka / Model</th>
              <th>Lokasyon</th>
              <th>Durum</th>
              <th className="th-sag">İşlemler</th>
            </tr>
          </thead>
          <tbody className={`tablo-govde ${temaSinifi}`}>
            {filtreliCihazlar?.map(c => (
              <tr key={c.id} onClick={() => setSeciliCihazModal(c)}>
                
                <td className="isim-hucresi">
                  <div className={`ikon-kutu ${temaSinifi}`}><CihazIkonu tip={c.tip} durum={c.durum} backbone={c.backbone} /></div>
                  <div>
                    <span className="cihaz-ad">{c.isim || c.cihaz_adi}</span>
                    <span className="cihaz-tip">{c.tip} {c.backbone && '(Backbone)'}</span>
                  </div>
                </td>
                
                <td className="ip-hucresi">{c.ip}</td>
                <td className="marka-hucresi">{c.sistem}</td>
                <td className="lokasyon-hucresi">{c.blok}</td>
                
                <td>
                  <span className={`durum-badge ${c.durum === 'Aktif' ? 'aktif' : 'pasif'}`}>
                    {c.durum}
                  </span>
                </td>
                
                <td>
                  <div className="islemler-hucresi">
                    <button 
                      onClick={(e) => { e.stopPropagation(); cihazYenile(c.isim || c.cihaz_adi); }} 
                      title="Cihaz Durumu Yenile" 
                      className="islem-btn btn-yenile"
                    >
                      <Zap size={16} />
                    </button>
                    
                    <button 
                      disabled={isIntern} 
                      onClick={(e) => { e.stopPropagation(); cihazSifirla(c); }} 
                      title="Ayarları Sıfırla" 
                      className="islem-btn btn-sifirla"
                    >
                      <RotateCcw size={16} />
                    </button>
                    
                    <button 
                      disabled={isIntern} 
                      onClick={(e) => { e.stopPropagation(); setCihazDuzenleModal(c); }} 
                      title="Düzenle" 
                      className="islem-btn btn-duzenle"
                    >
                      <Edit size={16} />
                    </button>
                    
                    <button 
                      disabled={isIntern} 
                      onClick={(e) => { e.stopPropagation(); cihazYenidenBaslat(c); }} 
                      title="Yeniden Başlat" 
                      className="islem-btn btn-reboot"
                    >
                      <Power size={16} />
                    </button>
                    
                    <button 
                      disabled={isIntern} 
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        if (window.confirm('Cihazı silmek istediğinize emin misiniz?')) {
                          cihazSil(c.id, c.isim || c.cihaz_adi); 
                        }
                      }} 
                      title="Cihazı Sil" 
                      className="islem-btn btn-sil"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>

              </tr>
            ))}
            {filtreliCihazlar?.length === 0 && (
              <tr>
                <td colSpan="6" className="bos-liste">Arama kriterlerine uygun cihaz bulunamadı.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}