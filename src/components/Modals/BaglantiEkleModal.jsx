import React, { useState } from 'react';
import { Network, XCircle } from 'lucide-react';
import './css/BaglantiEkleModal.css';

export default function BaglantiEkleModal({
  baglantiEkleModalAcik,
  setBaglantiEkleModalAcik,
  baglantiEkleKaydet,
  cihazlar = [],
  portlar = [],
  koyuTema
}) {
  const [seciliKaynak, setSeciliKaynak] = useState(
    cihazlar[0]?.isim || cihazlar[0]?.cihaz_adi || ''
  );
  const [seciliHedef, setSeciliHedef] = useState(
    cihazlar[1]?.isim || cihazlar[1]?.cihaz_adi || cihazlar[0]?.isim || ''
  );

  if (!baglantiEkleModalAcik) return null;

  const tumTanimliPortIsimleri = Array.from(
    new Set(portlar.map(p => p.port || p.port_adi || p.isim).filter(Boolean))
  );

  const kaynakCihazPortlari = portlar.filter(p => {
    const pCihaz = String(p.cihaz || p.cihaz_adi || '').trim().toLowerCase();
    const sKaynak = String(seciliKaynak || '').trim().toLowerCase();
    return pCihaz === sKaynak;
  });

  const kaynakPortSecenekleri = kaynakCihazPortlari.length > 0
    ? kaynakCihazPortlari.map(p => p.port || p.port_adi || p.isim)
    : tumTanimliPortIsimleri;

  const hedefCihazPortlari = portlar.filter(p => {
    const pCihaz = String(p.cihaz || p.cihaz_adi || '').trim().toLowerCase();
    const sHedef = String(seciliHedef || '').trim().toLowerCase();
    return pCihaz === sHedef;
  });

  const hedefPortSecenekleri = hedefCihazPortlari.length > 0
    ? hedefCihazPortlari.map(p => p.port || p.port_adi || p.isim)
    : tumTanimliPortIsimleri;

  // Temaya göre dinamik sınıf
  const temaSinifi = koyuTema ? 'dark' : '';

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) setBaglantiEkleModalAcik(false);
      }}
    >
      <form onSubmit={baglantiEkleKaydet} className={`modal-container ${temaSinifi}`}>
        <div className="modal-header">
          <h3 className="modal-title">
            <Network className="modal-title-icon" size={24} /> Yeni Ağ Bağlantısı Kur
          </h3>
          <button
            type="button"
            onClick={() => setBaglantiEkleModalAcik(false)}
            className="modal-close-btn"
          >
            <XCircle size={24} />
          </button>
        </div>

        <div className="modal-content">
          {/* Kaynak Cihaz ve Port Seçimi */}
          <div className="modal-grid">
            <div>
              <label className="modal-label">Kaynak Cihaz</label>
              <select
                name="kaynak"
                value={seciliKaynak}
                onChange={(e) => setSeciliKaynak(e.target.value)}
                className={`modal-input ${temaSinifi}`}
              >
                {cihazlar.map((c, i) => {
                  const cIsim = c.isim || c.cihaz_adi;
                  return (
                    <option key={c.id || i} value={cIsim}>
                      {cIsim}
                    </option>
                  );
                })}
              </select>
            </div>
            <div>
              <label className="modal-label">Kaynak Port (Port Yönetimi)</label>
              <select
                name="kaynakPort"
                className={`modal-input highlight ${temaSinifi}`}
              >
                {kaynakPortSecenekleri.length > 0 ? (
                  kaynakPortSecenekleri.map((p, idx) => (
                    <option key={idx} value={p}>
                      {p}
                    </option>
                  ))
                ) : (
                  <option value="">Port Yönetimi'nde Port Yok</option>
                )}
              </select>
            </div>
          </div>

          {/* Hedef Cihaz ve Port Seçimi */}
          <div className="modal-grid">
            <div>
              <label className="modal-label">Hedef Cihaz</label>
              <select
                name="hedef"
                value={seciliHedef}
                onChange={(e) => setSeciliHedef(e.target.value)}
                className={`modal-input ${temaSinifi}`}
              >
                {cihazlar.map((c, i) => {
                  const cIsim = c.isim || c.cihaz_adi;
                  return (
                    <option key={c.id || i} value={cIsim}>
                      {cIsim}
                    </option>
                  );
                })}
              </select>
            </div>
            <div>
              <label className="modal-label">Hedef Port (Port Yönetimi)</label>
              <select
                name="hedefPort"
                className={`modal-input highlight ${temaSinifi}`}
              >
                {hedefPortSecenekleri.length > 0 ? (
                  hedefPortSecenekleri.map((p, idx) => (
                    <option key={idx} value={p}>
                      {p}
                    </option>
                  ))
                ) : (
                  <option value="">Port Yönetimi'nde Port Yok</option>
                )}
              </select>
            </div>
          </div>

          {/* Bağlantı Tipi ve Hızı */}
          <div className="modal-grid">
            <div>
              <label className="modal-label">Bağlantı Tipi</label>
              <select name="tip" className={`modal-input ${temaSinifi}`}>
                <option value="Bakır">Bakır</option>
                <option value="Fiber">Fiber</option>
                <option value="PoE">PoE</option>
              </select>
            </div>
            <div>
              <label className="modal-label">Bağlantı Hızı</label>
              <select name="hiz" className={`modal-input ${temaSinifi}`}>
                <option value="1 Gbps">1 Gbps</option>
                <option value="10 Gbps">10 Gbps</option>
                <option value="100 Mbps">100 Mbps</option>
              </select>
            </div>
          </div>
        </div>

        <button type="submit" className="modal-submit-btn">
          Bağlantıyı Kaydet
        </button>
      </form>
    </div>
  );
}