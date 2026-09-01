import React from 'react';
import { Cable, ShieldAlert, Activity, Server, Router, LayoutDashboard, Network, Settings, Layers, FileText, Database } from 'lucide-react';
import './css/Sidebar.css'; // Temizlenmiş CSS dosyamız dâhil edildi

export default function Sidebar({ aktifSekme, setAktifSekme, handleSekmeDegistir, koyuTema, kullaniciRol, kullaniciMenuAcik, setKullaniciMenuAcik, setGirisYapildi }) {
  
  // Ana kapsayıcı için tema kararı
  const temaSinifi = koyuTema ? 'dark' : '';

  return (
    <aside className={`sidebar-container ${temaSinifi}`}>
      
      {/* Menü Başlık Alanı */}
      <div className={`sidebar-header ${temaSinifi}`}>
        <div className="sidebar-logo-box">
            <Activity className="w-6 h-6 animate-pulse" />
        </div>
        <div>
            <h1 className="sidebar-title">SNMP Monitor</h1>
            <p className="sidebar-subtitle">Lokman Hekim Üniversitesi</p>
        </div>
      </div>

      {/* Navigasyon Alanı */}
      <nav className="sidebar-nav">
        <SidebarTab id="genel-bakis" ikon={<LayoutDashboard className="w-4 h-4" />} etiket="Genel Bakış" aktif={aktifSekme === 'genel-bakis'} onClick={handleSekmeDegistir} koyuTema={koyuTema} />
        <SidebarTab id="topoloji" ikon={<Network className="w-4 h-4" />} etiket="Topoloji Haritası" aktif={aktifSekme === 'topoloji'} onClick={handleSekmeDegistir} koyuTema={koyuTema} />
        <SidebarTab id="cihazlar" ikon={<Server className="w-4 h-4" />} etiket="Cihazlar Listesi" aktif={aktifSekme === 'cihazlar'} onClick={handleSekmeDegistir} koyuTema={koyuTema} />
        <SidebarTab id="baglantilar" ikon={<Layers className="w-4 h-4" />} etiket="Ağ Bağlantıları" aktif={aktifSekme === 'baglantilar'} onClick={handleSekmeDegistir} koyuTema={koyuTema} />
        <SidebarTab id="port-yonetimi" ikon={<Cable className="w-4 h-4" />} etiket="Port Yönetimi" aktif={aktifSekme === 'port-yonetimi'} onClick={handleSekmeDegistir} koyuTema={koyuTema} />
        {/*<SidebarTab id="yonlendirme" ikon={<Router className="w-4 h-4" />} etiket="Ağ Keşfi" aktif={aktifSekme === 'yonlendirme'} onClick={handleSekmeDegistir} koyuTema={koyuTema} />*/}
        <SidebarTab id="alarmlar" ikon={<ShieldAlert className="w-4 h-4" />} etiket="Hata Kayıtları" aktif={aktifSekme === 'alarmlar'} onClick={handleSekmeDegistir} koyuTema={koyuTema} />

        <div className="sidebar-divider"></div>

        <SidebarTab id="loglar" ikon={<FileText className="w-4 h-4" />} etiket="Log Kayıtları" aktif={aktifSekme === 'loglar'} onClick={handleSekmeDegistir} koyuTema={koyuTema} />
        <SidebarTab id="yedekler" ikon={<Database className="w-4 h-4" />} etiket="Yedekleme & Geri Yükleme" aktif={aktifSekme === 'yedekler'} onClick={handleSekmeDegistir} koyuTema={koyuTema} />
        
        {/* SADECE YETKİLİ (ADMIN) VEYA KULLANICI ROLÜ TANIMSIZSA AYARLAR GÖRÜNSÜN */}
        {(!kullaniciRol || kullaniciRol === 'Admin') && (
            <SidebarTab id="ayarlar" ikon={<Settings className="w-4 h-4" />} etiket="Sistem Ayarları" aktif={aktifSekme === 'ayarlar'} onClick={handleSekmeDegistir} koyuTema={koyuTema} />
        )}
      </nav>

      {/* Alt Bilgi */}
      <div className={`sidebar-footer ${temaSinifi}`}>
        Copyright 2026 © Lokman Hekim Üniversitesi
      </div>

    </aside>
  );

  // İç İçe Tanımlanan Alt Bileşen (SidebarTab)
  function SidebarTab({ id, ikon, etiket, aktif, onClick, koyuTema }) {
    // Karmaşık 3'lü koşulları basit sınıf isimlerine dönüştürdük
    const durumSinifi = aktif ? 'active' : 'inactive';
    const icTemaSinifi = koyuTema ? 'dark' : '';
    
    return (
      <button 
        onClick={() => onClick(id)} 
        className={`sidebar-tab ${durumSinifi} ${icTemaSinifi}`}
      >
        {ikon}<span>{etiket}</span>
      </button>
    );
  }
}