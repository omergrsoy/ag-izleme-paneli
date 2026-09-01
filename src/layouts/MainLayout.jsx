import React from 'react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import './css/MainLayout.css'; // Yeni CSS dosyamızı dâhil ettik

export default function MainLayout({ koyuTema, setKoyuTema, aktifSekme, handleSekmeDegistir, sekmeBasliklari, aktifKritikAlarmlar,
  setGenelAlarmModalAcik, kullaniciRol, kullaniciMenuAcik, setKullaniciMenuAcik, setGirisYapildi, children }) {
    
  // Temaya göre eklenecek ana class'ı belirliyoruz
  const temaSinifi = koyuTema ? 'dark' : '';

  return (
    <div className={`layout-wrapper ${temaSinifi}`}>

      <Sidebar 
        aktifSekme={aktifSekme} 
        handleSekmeDegistir={handleSekmeDegistir} 
        koyuTema={koyuTema} 
      />

      <div className="layout-content-wrapper">
        <Topbar
          aktifSekme={aktifSekme} 
          sekmeBasliklari={sekmeBasliklari} 
          koyuTema={koyuTema} 
          setKoyuTema={setKoyuTema}
          aktifKritikAlarmlar={aktifKritikAlarmlar} 
          setGenelAlarmModalAcik={setGenelAlarmModalAcik}
          kullaniciRol={kullaniciRol} 
          kullaniciMenuAcik={kullaniciMenuAcik} 
          setKullaniciMenuAcik={setKullaniciMenuAcik}
          setGirisYapildi={setGirisYapildi}
        />

        <main className="layout-main-area">
          {children}
        </main>
      </div>
      
    </div>
  );
}