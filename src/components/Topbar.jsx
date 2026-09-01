import React from 'react';
import { Sun, Moon, User, LogOut, ChevronDown, Bell } from 'lucide-react';
import './css/Topbar.css'; // Yeni CSS dosyamızı ekliyoruz

export default function Topbar({
  aktifSekme,
  kullaniciMenuAcik,
  setKullaniciMenuAcik,
  setGirisYapildi,
  kullaniciRol,
  koyuTema,
  setKoyuTema,
  setGenelAlarmModalAcik
}) {
  const sayfaBasliklari = {
    'genel-bakis': 'Genel Bakış',
    'topoloji': 'Topoloji Haritası',
    'cihazlar': 'Cihazlar Listesi',
    'baglantilar': 'Ağ Bağlantıları',
    'port-yonetimi': 'Port Yönetimi',
    //'yonlendirme': 'Ağ Keşfi ve Yönlendirme',
    'alarmlar': 'Hata Kayıtları',
    'loglar': 'Log Kayıtları',
    'yedekler': 'Yedekleme & Geri Yükleme',
    'ayarlar': 'Sistem Ayarları'
  };
  
  const aktifBaslik = sayfaBasliklari[aktifSekme] || 'Genel Bakış';
  
  // Tema sınıfını bir kez tanımlayıp her yere uyguluyoruz
  const temaSinifi = koyuTema ? 'dark' : '';

  return (
    <header className={`topbar-container ${temaSinifi}`}>

      {/* Sol Kısım: Dinamik Sayfa Başlığı */}
      <div className="topbar-title">
        <span className={`topbar-title-text ${temaSinifi}`}>
          {aktifBaslik}
        </span>
      </div>

      {/* Sağ Kısım: Butonlar ve Menü */}
      <div className="topbar-actions">

        {/* Kritik Alarm Zili */}
        <button
          onClick={() => setGenelAlarmModalAcik(true)}
          className={`topbar-btn btn-bell ${temaSinifi}`}
          title="Kritik Alarmlar"
        >
          <Bell size={20} />
          <span className={`bell-indicator ${temaSinifi}`}></span>
        </button>

        {/* Tema Değiştirme Butonu */}
        <button
          onClick={() => setKoyuTema(!koyuTema)}
          className={`topbar-btn btn-theme ${temaSinifi}`}
          title={koyuTema ? 'Açık Temaya Geç' : 'Koyu Temaya Geç'}
        >
          {koyuTema ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Kullanıcı Menüsü Butonu */}
        <button
          onClick={() => setKullaniciMenuAcik(!kullaniciMenuAcik)}
          className={`topbar-btn btn-user ${temaSinifi}`}
        >
          <User size={20} />
          <span className="user-name">
            {kullaniciRol === 'admin' ? 'Admin' : 'Stajyer'}
          </span>
          <ChevronDown size={16} />
        </button>

        {/* Kullanıcı Açılır Menüsü (Dropdown) */}
        {kullaniciMenuAcik && (
          <div className={`dropdown-menu ${temaSinifi}`}>
            <div className={`dropdown-header ${temaSinifi}`}>
              <p className="dropdown-name">{kullaniciRol === 'admin' ? 'Admin' : 'Ömer GÜRSOY'}</p>
              <p className="dropdown-email">
                {kullaniciRol === 'admin' ? 'admin@lokmanhekim.edu.tr' : 'omer.gursoy@lokmanhekim.edu.tr'}
              </p>
            </div>

            <button
              onClick={() => { setGirisYapildi(false); setKullaniciMenuAcik(false); }}
              className={`dropdown-btn-logout ${temaSinifi}`}
            >
              <LogOut size={18} /> Çıkış Yap
            </button>
          </div>
        )}

      </div>
    </header>
  );
}