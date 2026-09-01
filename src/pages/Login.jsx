import React from 'react';
import { Activity, Sun, Moon } from 'lucide-react';
import './css/Login.css'; // Yeni CSS dosyamızı dahil ettik

export default function Login({ setGirisYapildi, setKullaniciRol, koyuTema, setKoyuTema }) {
  
  // Tema sınıfını tek bir değişkene atayarak kod tekrarını önlüyoruz
  const temaSinifi = koyuTema ? 'dark' : '';

  const handleGiris = (e) => {
    e.preventDefault();
    const u = e.target.username.value;
    const p = e.target.password.value;
    
    if (u === 'admin' && p === 'LokmanAdmin8548') { 
        setKullaniciRol('admin'); 
        setGirisYapildi(true); 
    }
    else if (u === 'bimdestek' && p === 'LokmanUnv8548') { 
        setKullaniciRol('intern'); 
        setGirisYapildi(true); 
    }
    else { 
        alert('Hatalı kullanıcı adı veya şifre!'); 
    }
  };

  return (
    <div className={`login-container ${temaSinifi}`}>
      
      {/* Tema Değiştirme Butonu */}
      <div className="theme-toggle-wrapper">
        <button 
            onClick={() => setKoyuTema(!koyuTema)} 
            className={`btn-theme-toggle ${temaSinifi}`}
        >
          {koyuTema ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>
      
      {/* Giriş Formu */}
      <form className={`login-form-box ${temaSinifi}`} onSubmit={handleGiris}>
        
        {/* Logo ve Başlık */}
        <div className="login-header">
          <div className="login-logo">
              <Activity className="w-8 h-8" />
          </div>
          <h1 className="login-title">SNMP Monitor</h1>
          <p className="login-subtitle">Lokman Hekim Üniversitesi</p>
        </div>
        
        {/* İnput Alanları */}
        <div className="login-fields">
          <div>
            <label className="input-label">Kullanıcı Adı</label>
            <input 
                name="username" 
                type="text" 
                placeholder="admin veya bimdestek" 
                required 
                className={`login-input ${temaSinifi}`} 
            />
          </div>
          <div>
            <label className="input-label">Şifre</label>
            <input 
                name="password" 
                type="password" 
                placeholder="••••••••" 
                required 
                className={`login-input ${temaSinifi}`} 
            />
          </div>
          
          <button type="submit" className="btn-login">
              Sisteme Giriş Yap
          </button>
        </div>

      </form>
    </div>
  );
}