import React, { useState } from 'react';
import './css/MetrikGrafigi.css'; // Yeni CSS dosyamızı import ediyoruz

export default function MetrikGrafigi({ baslik, deger, max, birim, ekBirim = "", maksEkDeger = 0, renk, zamanlar, koyuTema }) {
    const [hoverIndex, setHoverIndex] = useState(null);

    // SVG için x ve y koordinatlarını hesaplama
    const points = deger?.map((val, index) => {
        const x = (index / (deger.length - 1)) * 100;
        const y = 100 - (val / max) * 100;
        return `${x},${y}`;
    }).join(' ');

    // Fare hareketini takip ederek en yakın veriyi bulma
    const handleMouseMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const xPos = e.clientX - rect.left;
        const percentage = xPos / rect.width;
        let index = Math.round(percentage * (deger.length - 1));
        if (index < 0) index = 0;
        if (index >= deger.length) index = deger.length - 1;
        setHoverIndex(index);
    };

    const temaSinifi = koyuTema ? 'dark' : '';

    return (
        <div>
            {/* Üst Başlık ve Anlık (Son) Değer */}
            <p className="mg-header">
                {baslik}
                <span className="mg-current-value" style={{ color: renk }}>
                    {deger[deger.length - 1]}{birim} {ekBirim && `(${(deger[deger.length - 1] * maksEkDeger / 100).toFixed(1)}${ekBirim})`}
                </span>
            </p>

            {/* Grafik Çerçevesi */}
            <div className="mg-container">
                
                {/* Y Ekseni (Maksimum, Orta ve Sıfır Değerleri) */}
                <div className="mg-y-axis">
                    <span>{max}{birim}</span>
                    <span>{max / 2}{birim}</span>
                    <span>0{birim}</span>
                </div>

                {/* Çizim ve Etkileşim Alanı */}
                <div
                    className="mg-chart-area"
                    onMouseMove={handleMouseMove}
                    onMouseLeave={() => setHoverIndex(null)}
                >
                    {/* Hover Noktası (Dot) */}
                    {hoverIndex !== null && (
                        <div
                            className="mg-hover-dot"
                            style={{
                                left: `${(hoverIndex / (deger.length - 1)) * 100}%`,
                                top: `${100 - (deger[hoverIndex] / max) * 100}%`,
                                boxShadow: `0 0 0 3px ${renk}`,
                            }}
                        />
                    )}

                    {/* SVG Çizgisi ve Dolgusu */}
                    <svg viewBox="0 0 100 100" className="mg-svg" preserveAspectRatio="none">
                        <polygon points={`0,100 ${points} 100,100`} fill={renk} fillOpacity="0.1" className="mg-chart-fill" />
                        <polyline points={points} stroke={renk} className="mg-chart-line" />
                    </svg>

                    {/* X Ekseni (Zaman Etiketleri) */}
                    <div className="mg-x-axis">
                        <span>{zamanlar[0]}</span>
                        <span>{zamanlar[2]}</span>
                        <span>{zamanlar[4]}</span>
                    </div>

                    {/* Hover Durumunda Çıkan Bilgi Balonu (Tooltip) */}
                    {hoverIndex !== null && (
                        <div 
                            className={`mg-tooltip ${temaSinifi}`}
                            style={{ left: `${(hoverIndex / (deger.length - 1)) * 100}%` }}
                        >
                            <div className="mg-tooltip-content">
                                <span className="mg-tooltip-time">{zamanlar[hoverIndex]}</span>
                                <span style={{ color: renk, fontSize: '11px' }}>
                                    Değer: {deger[hoverIndex]}{birim} {ekBirim && `(${(deger[hoverIndex] * maksEkDeger / 100).toFixed(1)}${ekBirim})`}
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}