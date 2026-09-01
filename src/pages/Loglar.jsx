import React from 'react';
import { Search, FileText, User, Clock, Activity } from 'lucide-react';
import './css/Loglar.css'; // Yeni CSS dosyamızı dahil ettik

export default function Loglar({ filtreliLoglar, logArama, setLogArama, logKullaniciFiltre, setLogKullaniciFiltre, logEylemFiltre, setLogEylemFiltre, koyuTema }) {

    // Gelişmiş Tarih Formatlayıcı
    const formatTarihZaman = (tarihMetni) => {
        if (!tarihMetni) return '-';
        const d = new Date(tarihMetni);
        // ISO formatında geliyorsa (SQL Server'dan genelde böyle gelir)
        if (!isNaN(d.getTime())) {
            return d.toLocaleString('tr-TR', {
                day: '2-digit', month: '2-digit', year: 'numeric',
                hour: '2-digit', minute: '2-digit', second: '2-digit'
            });
        }
        return tarihMetni;
    };

    const temaSinifi = koyuTema ? 'dark' : '';

    return (
        <div className="loglar-container">
            
            {/* Üst Filtre Alanı */}
            <div className={`filtre-cubugu ${temaSinifi}`}>
                <div className="arama-kutusu">
                    <Search size={16} className="arama-icon" />
                    <input
                        type="text"
                        placeholder="Log detayı, işlem veya kullanıcı ara..."
                        value={logArama}
                        onChange={e => setLogArama(e.target.value)}
                        className={`arama-input ${temaSinifi}`}
                    />
                </div>
                <div className="filtre-araclari">
                    <select value={logKullaniciFiltre} onChange={e => setLogKullaniciFiltre(e.target.value)} className={`filtre-select ${temaSinifi}`}>
                        <option value="Tümü">Tüm Kullanıcılar</option>
                        <option value="Admin">Admin</option>
                        <option value="Stajyer">Stajyer</option>
                        <option value="Sistem">Sistem</option>
                    </select>
                    <select value={logEylemFiltre} onChange={e => setLogEylemFiltre(e.target.value)} className={`filtre-select ${temaSinifi}`}>
                        <option value="Tümü">Tüm İşlemler</option>
                        <option value="ekle">Ekleme İşlemleri</option>
                        <option value="sil">Silme İşlemleri</option>
                        <option value="güncelle">Güncelleme İşlemleri</option>
                        <option value="giriş">Giriş/Çıkış İşlemleri</option>
                    </select>
                </div>
            </div>

            {/* Tablo Alanı */}
            <div className={`tablo-kapsayici ${temaSinifi}`}>
                <div className={`tablo-ust-baslik ${temaSinifi}`}>Sistem Log ve Denetim Kayıtları</div>
                <table className="log-tablosu">
                    <thead>
                        <tr className={`tablo-baslik-satiri ${temaSinifi}`}>
                            <th className="tablo-th"><Clock size={14} className="th-ikon" /> TARİH / SAAT</th>
                            <th className="tablo-th"><User size={14} className="th-ikon" /> KULLANICI</th>
                            <th className="tablo-th"><Activity size={14} className="th-ikon" /> İŞLEM (EYLEM)</th>
                            <th className="tablo-th-genis"><FileText size={14} className="th-ikon" /> DETAY VE AÇIKLAMA</th>
                        </tr>
                    </thead>
                    <tbody className={`tablo-govde ${temaSinifi}`}>
                        {filtreliLoglar && filtreliLoglar.length > 0 ? (
                            filtreliLoglar.map((l, i) => {
                                // SQL SERVER SÜTUN İSİMLERİNE GÖRE EŞLEŞTİRME YAPILDI
                                const tarih = formatTarihZaman(l.tarih_saat || l.tarih);
                                const kullanici = l.kullanici_adi || l.kullanici || 'Bilinmeyen Kullanıcı';
                                const eylem = l.islem || l.eylem || 'Kayıt';
                                const detay = l.log_detay || l.detay || '-';
                                const rozetSinifi = kullanici.includes('Admin') ? 'admin' : 'normal';

                                return (
                                    <tr key={l.id || i}>
                                        <td className="td-tarih">{tarih}</td>
                                        <td className="td-standart">
                                            <span className={`kullanici-badge ${rozetSinifi}`}>
                                                {kullanici}
                                            </span>
                                        </td>
                                        <td className="td-islem">{eylem}</td>
                                        <td className={`td-detay ${temaSinifi}`}>{detay}</td>
                                    </tr>
                                )
                            })
                        ) : (
                            <tr>
                                <td colSpan="4" className="bos-liste-td">
                                    Aradığınız kriterlere uygun log kaydı bulunamadı veya veritabanından çekilemedi.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}