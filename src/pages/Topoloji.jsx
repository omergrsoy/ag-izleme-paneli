import React, { useMemo } from 'react';
import { ZoomIn, ZoomOut, RefreshCw } from 'lucide-react';
import './css/Topoloji.css'; // Yeni CSS Dosyamız

const getAnaBlok = (blokStr = '') => {
  if (!blokStr) return 'A Blok';
  if (blokStr.includes('A Blok') || blokStr.startsWith('A')) return 'A Blok';
  if (blokStr.includes('B Blok') || blokStr.startsWith('B')) return 'B Blok';
  if (blokStr.includes('C Blok') || blokStr.startsWith('C')) return 'C Blok';
  return blokStr.split(' ')[0] + ' Blok';
};

export default function Topoloji({
  cihazlar = [], baglantilar = [], topolojiFiltre = 'Tümü', setTopolojiFiltre,
  topolojiZoom = 1, setTopolojiZoom, panState = { x: 0, y: 0, isDragging: false },
  handleMouseDown, handleMouseMove, handleMouseUp, handleWheel,
  snmpYenile, snmpYenileniyor, gosterIP, gosterBlok, setSeciliCihazModal, CihazIkonu, koyuTema
}) {

  const hiyerarsiKoordinatlari = useMemo(() => {
    const coords = {};
    const safeCihazlar = cihazlar || [];
    if (safeCihazlar.length === 0) return coords;

    const tumBloklar = ['A Blok', 'B Blok', 'C Blok'];
    const aktifBloklar = tumBloklar.filter(b => 
      topolojiFiltre === 'Tümü' || b === topolojiFiltre || b.startsWith(topolojiFiltre)
    );

    const blokSayisi = aktifBloklar.length;

    aktifBloklar.forEach((anaBlok, bIdx) => {
      const blokGenislik = 84 / (blokSayisi || 1);
      const blokMerkezX = 8 + (bIdx + 0.5) * blokGenislik; 

      const buBlokCihazlari = safeCihazlar.filter(c => getAnaBlok(c.blok) === anaBlok);
      if (buBlokCihazlari.length === 0) return;

      const isCore = c => c.backbone || ['Router', 'Firewall'].includes(c.tip) || String(c.isim || c.cihaz_adi || '').toLowerCase().includes('omurga') || String(c.isim || c.cihaz_adi || '').toLowerCase().includes('merkez');
      const isSwitch = c => c.tip === 'Switch' && !isCore(c);
      const isEndpoint = c => !isCore(c) && !isSwitch(c);

      const cores = buBlokCihazlari.filter(isCore);
      const switches = buBlokCihazlari.filter(isSwitch);
      const endpoints = buBlokCihazlari.filter(isEndpoint);

      cores.forEach((c, idx) => {
        const cName = c.isim || c.cihaz_adi;
        const offset = (idx - (cores.length - 1) / 2) * Math.min(10, blokGenislik / (cores.length + 1 || 1));
        if (cName) coords[cName] = { x: blokMerkezX + offset, y: 18 };
      });

      switches.forEach((c, idx) => {
        const cName = c.isim || c.cihaz_adi;
        const offset = (idx - (switches.length - 1) / 2) * Math.min(12, blokGenislik / (switches.length + 1 || 1));
        if (cName) coords[cName] = { x: blokMerkezX + offset, y: 48 };
      });

      endpoints.forEach((c, idx) => {
        const cName = c.isim || c.cihaz_adi;
        const offset = (idx - (endpoints.length - 1) / 2) * Math.min(8, blokGenislik / (endpoints.length + 1 || 1));
        if (cName) coords[cName] = { x: blokMerkezX + offset, y: 78 };
      });
    });

    return coords;
  }, [cihazlar, topolojiFiltre]);

  const safeCihazlar = cihazlar || [];
  const safeBaglantilar = baglantilar || [];
  const safePanState = panState || { x: 0, y: 0, isDragging: false };
  const temaSinifi = koyuTema ? 'dark' : '';

  if (safeCihazlar.length === 0) {
    return <div className="empty-state">Görüntülenecek topoloji verisi bulunamadı. Lütfen cihaz ekleyin.</div>;
  }

  return (
    <div className="topoloji-container">
      
      {/* Üst Ayar Çubuğu */}
      <div className={`topoloji-toolbar ${temaSinifi}`}>
        <div className="filter-group">
          {['Tümü', 'A Blok', 'B Blok', 'C Blok'].map(f => (
            <button
              key={f}
              onClick={() => setTopolojiFiltre(f)}
              className={`filter-btn ${topolojiFiltre === f ? 'active' : 'inactive'}`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="toolbar-actions">
          <div className="zoom-group">
            <button onClick={() => setTopolojiZoom(z => Math.max(0.5, z - 0.1))} className="zoom-btn">
              <ZoomOut size={16} />
            </button>
            <span className="zoom-level">
              %{Math.round(topolojiZoom * 100)}
            </span>
            <button onClick={() => setTopolojiZoom(z => Math.min(2.5, z + 0.1))} className="zoom-btn">
              <ZoomIn size={16} />
            </button>
          </div>

          <button onClick={snmpYenile} className={`btn-refresh ${snmpYenileniyor ? 'loading' : ''}`}>
            <RefreshCw size={14} className={`mr-2 ${snmpYenileniyor ? 'spin-icon' : ''}`} /> 
            {snmpYenileniyor ? 'SNMP Gönderiliyor...' : 'Ağı Yenile'}
          </button>
        </div>
      </div>

      {/* Topoloji Haritası Canvas */}
      <div
        className={`canvas-wrapper ${temaSinifi} ${safePanState.isDragging ? 'grabbing' : 'grab'}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      >
        <div
          className="canvas-content"
          style={{
            transform: `translate(${safePanState.x}px, ${safePanState.y}px) scale(${topolojiZoom})`,
            transitionDuration: safePanState.isDragging ? '0s' : '0.1s'
          }}
        >
          {/* Kablo Bağlantı Çizgileri */}
          <svg className="topology-svg">
            {safeBaglantilar.map((bag, idx) => {
              const kName = bag.kaynak || bag.kaynak_adi;
              const hName = bag.hedef || bag.hedef_adi;

              const k = safeCihazlar.find(c => (c.isim || c.cihaz_adi) === kName);
              const h = safeCihazlar.find(c => (c.isim || c.cihaz_adi) === hName);

              if (!k || !h) return null;

              const kBlok = getAnaBlok(k.blok);
              const hBlok = getAnaBlok(h.blok);
              if (kBlok !== hBlok) return null;

              if (topolojiFiltre !== 'Tümü' && kBlok !== topolojiFiltre && !kBlok.startsWith(topolojiFiltre)) {
                return null;
              }

              const aktif = bag.durum === 'Aktif';
              const kCoords = hiyerarsiKoordinatlari[kName];
              const hCoords = hiyerarsiKoordinatlari[hName];

              if (!kCoords || !hCoords) return null;

              return (
                <line
                  key={idx}
                  x1={`${kCoords.x}%`} y1={`${kCoords.y}%`}
                  x2={`${hCoords.x}%`} y2={`${hCoords.y}%`}
                  stroke={aktif ? (koyuTema ? '#4f46e5' : '#818cf8') : '#e11d48'}
                  strokeWidth={aktif ? '2' : '1.5'}
                  strokeDasharray={aktif ? 'none' : '6,6'}
                  className={`connection-line ${aktif ? 'active' : 'inactive'}`}
                />
              );
            })}
          </svg>

          {/* Cihaz Kutuları (Nodes) */}
          {safeCihazlar.map((c, index) => {
            const cBlok = getAnaBlok(c.blok);
            if (topolojiFiltre !== 'Tümü' && cBlok !== topolojiFiltre && !cBlok.startsWith(topolojiFiltre)) return null;

            const cName = c.isim || c.cihaz_adi;
            if (!cName) return null;

            const coords = hiyerarsiKoordinatlari[cName];
            if (!coords) return null;

            const isCihazAktif = c.durum === 'Aktif';

            return (
              <div
                key={c.id || index}
                onClick={e => { e.stopPropagation(); setSeciliCihazModal(c); }}
                className={`device-node ${temaSinifi}`}
                style={{ left: `${coords.x}%`, top: `${coords.y}%` }}
              >
                <div className={`device-card ${temaSinifi} ${isCihazAktif ? 'active' : 'inactive'}`}>
                  {CihazIkonu && (
                    <CihazIkonu tip={c.tip} durum={c.durum} className="w-4 h-5 mb-1" backbone={c.backbone} />
                  )}
                  <span className="node-name">{cName}</span>
                  {gosterIP && <span className="node-ip">{c.ip}</span>}
                  {gosterBlok && <span className="node-block">{c.blok}</span>}
                </div>
              </div>
            );
          })}

        </div>
      </div>
    </div>
  );
}