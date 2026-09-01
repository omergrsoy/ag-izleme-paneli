import React from 'react';
import { Database, Save, AlertTriangle, Trash2 } from 'lucide-react';
import './css/Yedekler.css'; // Yeni CSS dosyamızı ekledik

export default function Yedekler({ yedekler, kullaniciRol, setYedekEkleModalAcik, yedegeDon, yedekSil, koyuTema }) {
    
    const formatTarih = (tarihMetni) => {
        if (!tarihMetni) return '-';

        const d = new Date(tarihMetni);
        if (isNaN(d.getTime())) return tarihMetni;

        return d.toLocaleString('tr-TR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    const temaSinifi = koyuTema ? 'dark' : '';
    const isIntern = kullaniciRol === 'intern';

    return (
        <div className="yedekler-container">
            
            {/* Üst Başlık ve Yeni Yedek Al Butonu */}
            <div className="yedekler-header-row">
                <h3 className="yedekler-baslik">
                    <Database className="yedekler-baslik-ikon" /> Sistem Yedekleri (Konfigürasyon)
                </h3>
                <button 
                    disabled={isIntern} 
                    onClick={() => setYedekEkleModalAcik(true)} 
                    className="btn-yeni-yedek"
                >
                    <Save size={14} className="mr-2" /> Yeni Yedek Oluştur
                </button>
            </div>

            {/* Stajyer Yetki Uyarısı */}
            {isIntern && (
                <div className="stajyer-uyari">
                    <AlertTriangle size={16} className="stajyer-uyari-ikon" /> 
                    Stajyer rolü sistem yedeklerini sadece listeleyebilir. Geri yükleme ve yedek alma işlemleri kısıtlanmıştır.
                </div>
            )}

            {/* Tablo Alanı */}
            <div className={`tablo-kapsayici ${temaSinifi}`}>
                <table className="yedek-tablosu">
                    <thead>
                        <tr className={`tablo-baslik-satiri ${temaSinifi}`}>
                            <th className="tablo-th">Yedekleme Tarihi (Sisteme Göre)</th>
                            <th className="tablo-th">Yedekleme Türü</th>
                            <th className="tablo-th">Dosya Boyutu</th>
                            <th className="tablo-th">Durum</th>
                            <th className="tablo-th th-sag">İşlemler</th>
                        </tr>
                    </thead>
                    <tbody className={`tablo-govde ${temaSinifi}`}>
                        {yedekler?.map((y, i) => (
                            <tr key={y.id}>
                                <td className="td-tarih">{formatTarih(y.tarih)}</td>
                                <td className="td-standart">
                                    <span className={`tip-badge ${y.tip === 'Manuel' ? 'manuel' : 'otomatik'}`}>
                                        {y.tip}
                                    </span>
                                </td>
                                <td className="td-boyut">{y.boyut}</td>
                                <td className="td-durum">{y.durum}</td>
                                <td className="islemler-hucresi">
                                    <button 
                                        disabled={isIntern} 
                                        onClick={() => { if (window.confirm('Emin misiniz? Mevcut ayarlar silinecek!')) yedegeDon(y.id); }} 
                                        className="btn-geri-yukle"
                                    >
                                        Geri Yükle
                                    </button>
                                    <button 
                                        disabled={isIntern} 
                                        onClick={() => { if (window.confirm('Yedek kalıcı olarak silinecek!')) yedekSil(y.id); }} 
                                        className="btn-yedek-sil"
                                        title="Yedek Dosyasını Sil"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {yedekler?.length === 0 && (
                            <tr>
                                <td colSpan="5" className="bos-liste-td">
                                    Kayıtlı sistem yedeği bulunamadı.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}