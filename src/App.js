import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { monitoringDataGetir } from './services/api';
import { apiIstegiYap } from './services/apiService';
import { Shield, Router, Activity, Wifi, Server, Zap } from 'lucide-react';

import MainLayout from './layouts/MainLayout';

// Sayfalar (Pages)
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Topoloji from './pages/Topoloji';
import CihazYonetimi from './pages/CihazYonetimi';
import Baglantilar from './pages/Baglantilar';
import PortYonetimi from './pages/PortYonetimi';
import Yonlendirme from './pages/Yonlendirme';
import HataKayitlari from './pages/HataKayitlari';
import Loglar from './pages/Loglar';
import Yedekler from './pages/Yedekler';
import Ayarlar from './pages/Ayarlar';

// Modallar (Modals)
import CihazDetayModal from './components/Modals/CihazDetayModal';
import CihazDuzenleModal from './components/Modals/CihazDuzenleModal';
import CihazEkleModal from './components/Modals/CihazEkleModal';
import BaglantiEkleModal from './components/Modals/BaglantiEkleModal';
import YedekEkleModal from './components/Modals/YedekEkleModal';
import PortEkleModal from './components/Modals/PortEkleModal';
import AlarmEkleModal from './components/Modals/AlarmEkleModal';
import GenelAlarmModal from './components/Modals/GenelAlarmModal';
import PortDetayModal from './components/Modals/PortDetayModal';
import HataKaydiModal from './components/Modals/HataKaydiModal';
import LLDPEkleModal from './components/Modals/LLDPEkleModal'
import ARPEkleModal from './components/Modals/ARPEkleModal'

import './css/App.css'; // App.css dosyamızı ekledik

const sekmeBasliklari = {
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

const validSekmeler = Object.keys(sekmeBasliklari);
const MIN_ACTIVE_LATENCY = 6;
const OFFLINE_LATENCY = -1;

const isDeviceActive = (device) => device?.durum === 'Aktif';
const stableLatencyForDevice = (device) => 7 + ((Number(device?.id) || 0) % 5);

const cihazSkoruHesapla = (cihaz, alarmlar) => {
  if (cihaz.durum === 'Pasif') return 0;
  let skor = 100;
  if (cihaz.gecikme > 50) skor -= 30;
  else if (cihaz.gecikme > 20) skor -= 15;
  else if (cihaz.gecikme > 5) skor -= 5;
  if (cihaz.cpu > 90) skor -= 20;
  else if (cihaz.cpu > 75) skor -= 10;
  if (cihaz.ram > 90) skor -= 15;
  if (cihaz.sicaklik > 65) skor -= 25;
  else if (cihaz.sicaklik > 55) skor -= 10;

  const aktifAlarmSayisi = alarmlar.filter((alarm) => alarm.cihaz === cihaz.isim && alarm.aktif).length;
  return Math.max(0, skor - (aktifAlarmSayisi * 15));
};

const normalizeDeviceLatencies = (devices) => devices.map((device) => {
  if (!isDeviceActive(device)) return { ...device, gecikme: OFFLINE_LATENCY };
  const latency = Number(device.gecikme);
  return {
    ...device,
    gecikme: Number.isFinite(latency) && latency >= MIN_ACTIVE_LATENCY
      ? latency
      : stableLatencyForDevice(device)
  };
});

const parseTarihZaman = (tarih = '', zaman = '') => {
  try {
    const t = String(tarih || '').trim();
    const z = String(zaman || '').trim();
    if (!t) return 0;
    if (t.includes('T')) {
      const ms = new Date(t).getTime();
      return isNaN(ms) ? 0 : ms;
    }
    let gun, ay, yil;
    if (t.includes('.')) {
      const p = t.split('.');
      if (p[0].length === 4) { yil = p[0]; ay = p[1]; gun = p[2]; }
      else { gun = p[0]; ay = p[1]; yil = p[2]; }
    } else if (t.includes('-')) {
      const p = t.split('-');
      if (p[0].length === 4) { yil = p[0]; ay = p[1]; gun = p[2]; }
      else { gun = p[0]; ay = p[1]; yil = p[2]; }
    } else {
      return 0;
    }
    const [saat, dakika, saniye] = (z && z !== 'undefined' && z !== 'null') ? z.split(':') : [0, 0, 0];
    const d = new Date(Number(yil), Number(ay) - 1, Number(gun), Number(saat || 0), Number(dakika || 0), Number(saniye || 0));
    const ms = d.getTime();
    return isNaN(ms) ? 0 : ms;
  } catch (error) {
    return 0;
  }
};

export default function App() {
  const [girisYapildi, setGirisYapildi] = useState(false);
  const [kullaniciRol, setKullaniciRol] = useState('');
  const [koyuTema, setKoyuTema] = useState(true);
  const [kullaniciMenuAcik, setKullaniciMenuAcik] = useState(false);
  const [ayarlarKaydedildi, setAyarlarKaydedildi] = useState(false);

  const [cihazlar, setCihazlar] = useState([]);
  const [baglantilar, setBaglantilar] = useState([]);
  const [portlar, setPortlar] = useState([]);
  const [lldpVerileri, setLldpVerileri] = useState([]);
  const [arpVerileri, setArpVerileri] = useState([]);
  const [alarmlar, setAlarmlar] = useState([]);
  const [loglar, setLoglar] = useState([]);
  const [yedekler, setYedekler] = useState([]);
  const [ayarFormu, setAyarFormu] = useState({
    kontrolPeriyodu: 20,
    hataEsikSayisi: 3,
    snmpCommunity: 'public_lhu',
    ipAraligi: '10.6.0.0/24,10.16.0.0/24',
    sunucuSubnet: '10.6.2.0/24',
    cpuEsigi: 90,
    ramEsigi: 85,
    gonderenEposta: 'omer.gursoy@outlook.com.tr',
    smtpHost: 'smtp.lokmanhekim.edu.tr',
    smtpPort: 587,
    smtpTls: true,
    smtpEposta: 'bilgi.islem@lokmanhekim.edu.tr',
    skorPeriyodu: 30
  });

  const [veriYukleniyor, setVeriYukleniyor] = useState(true);
  const [veriHatasi, setVeriHatasi] = useState('');

  const verileriYukle = useCallback(async () => {
    setVeriYukleniyor(true);
    setVeriHatasi('');
    try {
      const { data, failedResources } = await monitoringDataGetir();
      setCihazlar(normalizeDeviceLatencies(data.cihazlar));
      setPortlar(data.portlar);
      setBaglantilar(data.baglantilar);
      setLldpVerileri(data.lldp);
      setArpVerileri(data.arp);
      setAlarmlar(data.alarmlar);
      setLoglar(data.loglar);
      setYedekler(data.yedekler);
      if (data.ayarlar) setAyarFormu((current) => ({ ...current, ...data.ayarlar }));

      if (failedResources.length > 0) {
        setVeriHatasi(`Bazı veriler yüklenemedi: ${failedResources.join(', ')}.`);
      }
    } catch (error) {
      console.error('İzleme verileri yüklenemedi:', error);
      setVeriHatasi('İzleme verileri yüklenemedi. Backend servisinin çalıştığını kontrol edin.');
    } finally {
      setVeriYukleniyor(false);
    }
  }, []);

  useEffect(() => {
    verileriYukle();
  }, [verileriYukle]);

  const [seciliCihazModal, setSeciliCihazModal] = useState(null);
  const [cihazDuzenleModal, setCihazDuzenleModal] = useState(null);
  const [cihazEkleModalAcik, setCihazEkleModalAcik] = useState(false);
  const [baglantiEkleModalAcik, setBaglantiEkleModalAcik] = useState(false);
  const [yedekEkleModalAcik, setYedekEkleModalAcik] = useState(false);
  const [alarmEkleModalAcik, setAlarmEkleModalAcik] = useState(false);
  const [portEkleModalAcik, setPortEkleModalAcik] = useState(false);
  const [genelAlarmModalAcik, setGenelAlarmModalAcik] = useState(false);
  const [lldpEkleModalAcik, setlldpEkleModalAcik] = useState(false);
  const [arpEkleModalAcik, setarpEkleModalAcik] = useState(false);
  const [seciliAlarmModal, setSeciliAlarmModal] = useState(null);
  const [seciliPortModal, setSeciliPortModal] = useState(null);

  const [aramaMetni, setAramaMetni] = useState('');
  const [filtreBlok, setFiltreBlok] = useState('Tümü');
  const [filtreTip, setFiltreTip] = useState('Tümü');
  const [filtreDurum, setFiltreDurum] = useState('Tümü');
  const [siralama, setSiralama] = useState('tip');

  const [portArama, setPortArama] = useState('');
  const [portTipFiltre, setPortTipFiltre] = useState('Tümü');
  const [portDurumFiltre, setPortDurumFiltre] = useState('Tümü');
  const [baglantiArama, setBaglantiArama] = useState('');
  const [baglantiDurumFiltre, setBaglantiDurumFiltre] = useState('Tümü');
  const [baglantiSiralama, setBaglantiSiralama] = useState('id');
  const [logArama, setLogArama] = useState('');
  const [logKullaniciFiltre, setLogKullaniciFiltre] = useState('Tümü');
  const [logEylemFiltre, setLogEylemFiltre] = useState('Tümü');
  const [portSiralama, setPortSiralama] = useState('port');
  const [alarmArama, setAlarmArama] = useState('');
  const [alarmSeviyeFiltre, setAlarmSeviyeFiltre] = useState('Tümü');
  const [alarmDurumFiltre, setAlarmDurumFiltre] = useState('Tümü');
  const [alarmSiralama, setAlarmSiralama] = useState('tarihZamanDesc');
  const [kesfiArama, setKesfiArama] = useState('');
  const [kesfiLLDPFiltre, setKesfiLLDPFiltre] = useState('Tümü');
  const [kesfiLLDPSiralama, setKesfiLLDPSiralama] = useState('yerelCihaz');
  const [kesfiARPFiltre, setKesfiARPFiltre] = useState('Tümü');
  const [kesfiARPSiralama, setKesfiARPSiralama] = useState('ip');

  const matrisRef = useRef(null);
  const [topolojiFiltre, setTopolojiFiltre] = useState('Tümü');
  const [topolojiZoom, setTopolojiZoom] = useState(1);
  const [panState, setPanState] = useState({ x: 0, y: 0, isDragging: false, startX: 0, startY: 0 });
  const [snmpYenileniyor, setSnmpYenileniyor] = useState(false);
  const latencyRefreshStep = useRef(0);
  const [gosterIP, setGosterIP] = useState(true);
  const [gosterBlok, setGosterBlok] = useState(true);

  const aktifKritikAlarmlar = alarmlar.filter(a => a.aktif && a.seviye === 'Kritik');
  const cihazSkorlari = useMemo(() => {
    const scores = {};
    cihazlar.forEach(c => { scores[c.id] = cihazSkoruHesapla(c, alarmlar); });
    return scores;
  }, [cihazlar, alarmlar]);

  const genelOrtalamaSkor = useMemo(() => {
    const skorlar = Object.values(cihazSkorlari);
    return skorlar.length ? Math.round(skorlar.reduce((toplam, s) => toplam + s, 0) / skorlar.length) : 0;
  }, [cihazSkorlari]);

  const filtreliCihazlar = useMemo(() => {
    const text = aramaMetni.trim().toLowerCase();
    return cihazlar
      .filter(c => !text || [c.isim, c.ip, c.tip, c.blok, c.sistem].some(v => String(v || '').toLowerCase().includes(text)))
      .filter(c => filtreBlok === 'Tümü' || String(c.blok || '').startsWith(filtreBlok))
      .filter(c => filtreTip === 'Tümü' || c.tip === filtreTip || (filtreTip === 'Backbone' && c.backbone))
      .filter(c => filtreDurum === 'Tümü' || c.durum === filtreDurum)
      .sort((a, b) => {
        if (siralama === 'isim') return a.isim.localeCompare(b.isim);
        if (siralama === 'durum') return a.durum.localeCompare(b.durum);
        if (siralama === 'tip') return a.tip.localeCompare(b.tip);
        return a.id - b.id;
      });
  }, [cihazlar, aramaMetni, filtreBlok, filtreTip, filtreDurum, siralama]);

  const filtreliBaglantilar = useMemo(() => {
    const text = baglantiArama.trim().toLowerCase();
    return baglantilar
      .filter(b => !text || [b.id, b.kaynak, b.hedef, b.kaynakPort, b.hedefPort, b.tip].some(v => String(v || '').toLowerCase().includes(text)))
      .filter(b => baglantiDurumFiltre === 'Tümü' || b.durum === baglantiDurumFiltre)
      .sort((a, b) => {
        if (baglantiSiralama === 'kaynak') return a.kaynak.localeCompare(b.kaynak);
        if (baglantiSiralama === 'hedef') return a.hedef.localeCompare(b.hedef);
        if (baglantiSiralama === 'durum') return a.durum.localeCompare(b.durum);
        return String(a.id).localeCompare(String(b.id));
      });
  }, [baglantilar, baglantiArama, baglantiDurumFiltre, baglantiSiralama]);

  const filtreliPortlar = useMemo(() => {
    const text = portArama.trim().toLowerCase();
    return portlar
      .filter(p => !text || [p.port, p.cihaz, p.tip, p.hiz, p.mac].some(v => String(v || '').toLowerCase().includes(text)))
      .filter(p => portTipFiltre === 'Tümü' || p.tip === portTipFiltre)
      .filter(p => portDurumFiltre === 'Tümü' || p.durum === portDurumFiltre)
      .sort((a, b) => {
        if (portSiralama === 'cihaz') return a.cihaz.localeCompare(b.cihaz);
        if (portSiralama === 'tip') return a.tip.localeCompare(b.tip);
        if (portSiralama === 'durum') return a.durum.localeCompare(b.durum);
        return a.port.localeCompare(b.port);
      });
  }, [portlar, portArama, portTipFiltre, portDurumFiltre, portSiralama]);

  const filtreliAlarmlar = (alarmlar || [])
    .filter(a => {
      const arama = (alarmArama || '').toLowerCase().trim();
      if (!arama) return true;
      return (
        String(a.mesaj || '').toLowerCase().includes(arama) ||
        String(a.cihaz_adi || a.cihaz || '').toLowerCase().includes(arama) ||
        String(a.seviye || '').toLowerCase().includes(arama)
      );
    })
    .filter(a => alarmSeviyeFiltre === 'Tümü' ? true : a.seviye === alarmSeviyeFiltre)
    .filter(a => {
      if (alarmDurumFiltre === 'Tümü') return true;
      const isAktif = a.aktif === true || a.aktif === 1 || String(a.aktif) === '1' || String(a.aktif) === 'true';
      return alarmDurumFiltre === 'Devam Ediyor' ? isAktif : !isAktif;
    })
    .sort((a, b) => {
      if (alarmSiralama === 'tarihZamanDesc') return parseTarihZaman(b.tarih || b.tarih_saat, b.zaman) - parseTarihZaman(a.tarih || a.tarih_saat, a.zaman);
      if (alarmSiralama === 'tarihZamanAsc') return parseTarihZaman(a.tarih || a.tarih_saat, a.zaman) - parseTarihZaman(b.tarih || b.tarih_saat, b.zaman);
      if (alarmSiralama === 'cihaz') return String(a.cihaz_adi || a.cihaz || '').localeCompare(String(b.cihaz_adi || b.cihaz || ''));
      if (alarmSiralama === 'seviye') return String(a.seviye || '').localeCompare(String(b.seviye || ''));
      return 0;
    });

  const filtreliLoglar = useMemo(() => {
    const text = logArama.trim().toLowerCase();
    return loglar
      .filter(l => {
        const tarih = l.tarih_saat || l.tarih || '';
        const kullanici = l.kullanici_adi || l.kullanici || '';
        const eylem = l.islem || l.eylem || '';
        const detay = l.log_detay || l.detay || '';
        return !text || [tarih, kullanici, eylem, detay].some(v => String(v).toLowerCase().includes(text));
      })
      .filter(l => {
        const kullanici = l.kullanici_adi || l.kullanici || '';
        return logKullaniciFiltre === 'Tümü' || kullanici === logKullaniciFiltre;
      })
      .filter(l => {
        const eylem = l.islem || l.eylem || '';
        const detay = l.log_detay || l.detay || '';
        return logEylemFiltre === 'Tümü' || String(eylem).toLowerCase().includes(logEylemFiltre.toLowerCase()) || String(detay).toLowerCase().includes(logEylemFiltre.toLowerCase());
      })
      .sort((a, b) => b.id - a.id);
  }, [loglar, logArama, logKullaniciFiltre, logEylemFiltre]);

  const filtreliLLDP = (lldpVerileri || []).filter(item => {
    const arama = (kesfiArama || '').toLowerCase().trim();
    if (!arama) return true;
    return (
      String(item.yerelCihaz || '').toLowerCase().includes(arama) ||
      String(item.yerelPort || '').toLowerCase().includes(arama) ||
      String(item.komsCihaz || '').toLowerCase().includes(arama) ||
      String(item.komsPort || '').toLowerCase().includes(arama) ||
      String(item.ip || '').toLowerCase().includes(arama)
    );
  });

  const filtreliARP = (arpVerileri || []).filter(item => {
    const arama = (kesfiArama || '').toLowerCase().trim();
    if (!arama) return true;
    return (
      String(item.ip || item.ip_arp || '').toLowerCase().includes(arama) ||
      String(item.mac || item.mac_arp || '').toLowerCase().includes(arama) ||
      String(item.cihaz || item.cihaz_adi || '').toLowerCase().includes(arama) ||
      String(item.arayuzvlan || '').toLowerCase().includes(arama)
    );
  });

  const location = useLocation();
  const navigate = useNavigate();

  const getPathSekme = (pathname) => {
    const path = pathname.replace(/^\/+/, '');
    return path || 'genel-bakis';
  };

  const pathSekme = getPathSekme(location.pathname);
  const aktifSekme = validSekmeler.includes(pathSekme) ? pathSekme : 'genel-bakis';

  useEffect(() => {
    if (!girisYapildi) return;
    if (!validSekmeler.includes(pathSekme)) {
      navigate('/genel-bakis', { replace: true });
    }
  }, [girisYapildi, pathSekme, navigate]);

  useEffect(() => {
    document.title = `${sekmeBasliklari[aktifSekme] || 'Ağ İzleme Paneli'}`;
  }, [aktifSekme]);

  const CihazIkonu = ({ tip, durum, className = 'w-5 h-5', backbone }) => {
    const renk = durum === 'Aktif' ? (koyuTema ? 'text-indigo-400' : 'text-indigo-600') : 'text-rose-500';
    let Ikon = Server;
    if (tip === 'Firewall') Ikon = Shield;
    else if (tip === 'Router') Ikon = Router;
    else if (tip === 'Switch') Ikon = Activity;
    else if (tip === 'Access Point' || tip === 'AP') Ikon = Wifi;

    return (
      <div className="relative inline-flex items-center justify-center">
        <Ikon className={`${className} ${renk}`} />
        {backbone && (
          <div className="absolute -bottom-1 -right-1 bg-amber-500 text-white rounded-full p-0.5 border border-white shadow-sm" title="Backbone Cihazı">
            <Zap size={10} />
          </div>
        )}
      </div>
    );
  };

  const logKaydiEkle = async (eylem, detay) => {
    const d = new Date();
    const tarihStr = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}T${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}`;
    const yeniLog = {
      id: Math.floor(Math.random() * 1000000),
      tarih: tarihStr,
      kullanici: kullaniciRol === 'admin' ? 'Admin' : 'Stajyer',
      eylem: eylem,
      detay: detay
    };
    setLoglar(prev => [yeniLog, ...prev]);
    try {
      await apiIstegiYap('/loglar', 'POST', yeniLog);
    } catch (e) {
      console.error("Log eklenemedi:", e);
    }
  };

  const cihazEkleKaydet = async (e) => {
    e.preventDefault();
    const form = e.target;

    const rndCpu = Math.floor(Math.random() * 20) + 10;
    const rndRam = Math.floor(Math.random() * 30) + 20;
    const rndSicaklik = Math.floor(Math.random() * 15) + 35;

    const secilenBaglanti = form.bagliOlduguSwitch?.value || 'Yok';
    const omurgaMi = secilenBaglanti === 'Yok';

    const yeniCihaz = {
      id: Math.floor(Math.random() * 1000000),
      isim: form.isim?.value || form.cihaz_adi?.value || 'Bilinmeyen Cihaz',
      ip: form.ip?.value || 'Bilinmeyen IP',
      tip: form.tip?.value || 'Bilinmeyen Cihaz Tipi',
      durum: 'Aktif',
      x: 50,
      y: 50,
      cpu: rndCpu,
      ram: rndRam,
      sicaklik: rndSicaklik,
      gecikme: 10,
      uptime: '0 Saat',
      blok: form.blok?.value || 'Bilinmeyen Blok',
      backbone: omurgaMi,
      sistem: form.sistem?.value,
      community: form.commmunity.value || 'Bilinmeyen Community',
      guncelleme: 'Anlık',
      gecmis: 'Yeni kayıt',
      sonPasif: 'Yeni',
      bagliOlduguSwitch: omurgaMi ? 'Dış Hat' : secilenBaglanti
    };

    setCihazlar(prev => [...prev, yeniCihaz]);
    logKaydiEkle('Yeni Cihaz Eklendi', `${yeniCihaz.isim} envantere eklendi.`);
    setCihazEkleModalAcik(false);

    try {
      const dbCihaz = await apiIstegiYap('/cihazlar', 'POST', yeniCihaz);
      const gercekId = dbCihaz?.id || dbCihaz?.ID || dbCihaz?.insertId;
      if (gercekId) {
        setCihazlar(prev => prev.map(c => c.id === yeniCihaz.id ? { ...c, id: gercekId } : c));
      } else {
        const liste = await apiIstegiYap('/cihazlar', 'GET');
        if (liste) setCihazlar(liste);
      }
    } catch (err) {
      console.error("Cihaz ekleme hatası:", err);
    }
  };

  const cihazDuzenleKaydet = async (e) => {
    e.preventDefault();
    const form = e.target;

    const secilenBaglanti = form.bagliOlduguSwitch?.value || 'Yok';
    const omurgaMi = secilenBaglanti === 'Yok';

    const guncel = {
      ...cihazDuzenleModal, isim: form.isim.value, ip: form.ip.value, backbone: omurgaMi, bagliOlduguSwitch: omurgaMi ? 'Dış Hat' : secilenBaglanti,
      tip: form.tip.value, blok: form.blok.value, sistem: form.sistem.value, commmunity: form.commmunity.value
    };

    try {
      await apiIstegiYap(`/cihazlar/${guncel.id}`, 'PUT', guncel);
      setCihazlar(prev => prev.map(c => c.id === guncel.id ? guncel : c));
      logKaydiEkle('Cihaz Düzenlendi', `${guncel.isim} bilgileri güncellendi.`);
      setCihazDuzenleModal(null);
    } catch (error) {
      console.error("Cihaz düzenlenemedi:", error);
    }
  };

  const cihazSil = async (id, isim) => {
    try {
      await apiIstegiYap(`/cihazlar/${id}`, 'DELETE');
      setCihazlar(prev => prev.filter(c => c.id !== id));
      logKaydiEkle('Cihaz Silindi', `${isim} sistemden kaldırıldı.`);
    } catch (error) { console.error("Silme hatası", error); }
  };

  const cihazOnbellekTemizle = (cihaz) => {
    if (!cihaz) return;
    const cihazIsmi = typeof cihaz === 'object' ? (cihaz.isim || cihaz.cihaz_adi) : cihaz;
    logKaydiEkle('Önbellek Temizlendi', `${cihazIsmi} cihazının ARP/MAC önbelleği temizlendi.`, 'Bilgi');
    alert(`${cihazIsmi} cihazının ARP/MAC önbelleği (Cache) başarıyla temizlendi.`);
  };

  const baglantiEkleKaydet = async (e) => {
    e.preventDefault();
    const form = e.target;
    const yeniBaglanti = {
      kaynak: form.kaynak.value, hedef: form.hedef.value,
      kaynakPort: form.kaynakPort.value, hedefPort: form.hedefPort.value,
      tip: form.tip.value, durum: 'Aktif'
    };
    try {
      const dbBaglanti = await apiIstegiYap('/baglantilar', 'POST', yeniBaglanti);
      setBaglantilar(prev => [dbBaglanti, ...prev]);
      logKaydiEkle('Yeni Bağlantı Eklendi', `${yeniBaglanti.kaynak} ile ${yeniBaglanti.hedef} arasında oluşturuldu.`);
      setBaglantiEkleModalAcik(false);
    } catch (e) { console.error(e); }
  };

  const baglantiSil = async (id) => {
    try {
      await apiIstegiYap(`/baglantilar/${id}`, 'DELETE');
      setBaglantilar(prev => prev.filter(b => b.id !== id));
      logKaydiEkle('Bağlantı Silindi', `${id} referanslı link koparıldı.`);
    } catch (e) { console.error(e); }
  };

  const yedekEkleKaydet = async (e) => {
    e.preventDefault();
    const form = e.target;
    const geciciId = Math.floor(Math.random() * 1000000);
    const now = new Date();

    const yeniYedek = {
      id: geciciId,
      tarih: now.toISOString(),
      tip: form.tip.value,
      boyut: (Math.random() * 5 + 1).toFixed(2) + ' GB',
      durum: 'Başarılı'
    };

    setYedekler(prev => [yeniYedek, ...prev]);
    setYedekEkleModalAcik(false);
    logKaydiEkle('Sistem Yedeklendi', `${yeniYedek.tip} tipinde yedek alındı.`);

    try {
      const dbYedek = await apiIstegiYap('/yedekler', 'POST', yeniYedek);
      const gercekId = dbYedek?.id || dbYedek?.ID || dbYedek?.YedekID || dbYedek?.insertId;
      if (gercekId) {
        setYedekler(prev => prev.map(y => y.id === geciciId ? { ...y, id: gercekId } : y));
      } else {
        const liste = await apiIstegiYap('/yedekler', 'GET');
        if (liste) setYedekler(liste);
      }
    } catch (err) {
      console.error("Yedek ekleme hatası:", err);
    }
  };

  const yedekSil = async (id) => {
    try {
      await apiIstegiYap(`/yedekler/${id}`, 'DELETE');
      setYedekler(prev => prev.filter(y => y.id !== id));
      logKaydiEkle('Yedek Silindi', `${id} ID'li sistem yedeği silindi.`);
    } catch (e) { console.error(e); }
  };

  const portEkleKaydet = async (e) => {
    e.preventDefault();
    const form = e.target;
    const yeniPort = {
      cihaz_adi: form.cihaz.value,
      port: form.port.value,
      tip: form.tip.value,
      mac: '00:00:00:00:00:00',
      hiz: form.hiz.value,
      duplex: 'Full',
      vlan: 'VLAN1',
      durum: 'Aktif',
      admin: form.admin.value,
      tx: '0 Mbps',
      rx: '0 Mbps',
      hata: '%0.00'
    };
    try {
      const dbPort = await apiIstegiYap('/portlar', 'POST', yeniPort);
      setPortlar(prev => [dbPort, ...prev]);
      logKaydiEkle('Yeni Port Eklendi', `${yeniPort.cihaz} üzerinde ${yeniPort.port} portu eklendi.`);
      setPortEkleModalAcik(false);
    } catch (e) { console.error(e); }
  };

  const alarmEkleKaydet = async (e) => {
    e.preventDefault();
    const form = e.target;
    const now = new Date();
    const geciciId = Math.floor(Math.random() * 1000000);

    const yeniAlarm = {
      id: geciciId,
      cihaz_adi: form.cihaz.value,
      mesaj: form.mesaj.value,
      seviye: form.seviye.value,
      tarih: now.toLocaleDateString('tr-TR'),
      zaman: now.toLocaleTimeString('tr-TR'),
      aktif: 1,
      tip: 'Manuel'
    };

    setAlarmlar(prev => [yeniAlarm, ...prev]);
    setAlarmEkleModalAcik(false);
    logKaydiEkle('Yeni Alarm Kaydı', `${yeniAlarm.cihaz_adi} cihazında yeni alarm tetiklendi.`);

    try {
      const dbAlarm = await apiIstegiYap('/alarmlar', 'POST', yeniAlarm);
      const gercekId = dbAlarm?.id || dbAlarm?.ID || dbAlarm?.AlarmID || dbAlarm?.insertId;
      if (gercekId) {
        setAlarmlar(prev => prev.map(a => a.id === geciciId ? { ...a, id: gercekId } : a));
      } else {
        const guncelListe = await apiIstegiYap('/alarmlar', 'GET');
        if (guncelListe) setAlarmlar(guncelListe);
      }
    } catch (err) {
      console.error("Alarm ekleme hatası:", err);
    }
  };

  const alarmSil = async (id) => {
    if (!id || id === 'undefined') return;
    setAlarmlar(prev => prev.filter(a => a.id !== id));
    logKaydiEkle('Alarm Silindi', `${id} ID'li alarm kaydı sistemden kaldırıldı.`);
    try {
      await apiIstegiYap(`/alarmlar/${id}`, 'DELETE');
    } catch (error) {
      console.error("Silme hatası", error);
    }
  };

  const alarmCoz = async (id) => {
    if (!id || id === 'undefined') return;
    setAlarmlar(prev => prev.map(a => a.id === id ? { ...a, aktif: 0 } : a));
    logKaydiEkle('Alarm Çözüldü', `${id} ID'li alarm çözüldü olarak işaretlendi.`);
    try {
      await apiIstegiYap(`/alarmlar/${id}`, 'PUT', { aktif: 0 });
    } catch (err) {
      console.error("Alarm güncelleme hatası:", err);
    }
  };

  const ayarlariKaydet = async () => {
    try {
      await apiIstegiYap('/ayarlar', 'POST', ayarFormu);
      setAyarlarKaydedildi(true);
      logKaydiEkle('Ayarlar Kaydedildi', 'Sistem ayarları güncellendi ve SQL veritabanına kaydedildi.');
      setTimeout(() => setAyarlarKaydedildi(false), 2500);
    } catch (error) {
      console.error("Ayarlar güncellenemedi:", error);
    }
  };

  const yedegeDon = (id) => {
    logKaydiEkle('Yedek Geri Yüklendi', `ID ${id} yedeği kullanıldı.`);
    setYedekEkleModalAcik(false);
  };

  const cihazYenile = (isim) => {
    logKaydiEkle('Cihaz Yenilendi', `${isim} verileri yenilendi.`);
  };

  const cihazAyarlariSifirla = (cihaz) => {
    if (!cihaz) return;
    const cihazIsmi = typeof cihaz === 'object' ? (cihaz.isim || cihaz.cihaz_adi || 'Bilinmeyen Cihaz') : cihaz;
    if (window.confirm(`${cihazIsmi} cihazının ayarlarını varsayılana sıfırlamak istediğinize emin misiniz?`)) {
      logKaydiEkle('Fabrika Ayarlarına Sıfırlandı', `${cihazIsmi} yapılandırması varsayılan ayarlara döndürüldü.`);
      alert(`${cihazIsmi} ayarları sıfırlandı ve log kaydı eklendi.`);
    }
  };

  const cihazYenidenBaslat = (cihaz) => {
    if (!cihaz) return;
    const cihazIsmi = typeof cihaz === 'object' ? (cihaz.isim || cihaz.cihaz_adi || 'Bilinmeyen Cihaz') : cihaz;
    logKaydiEkle('Cihaz Yeniden Başlatıldı', `${cihazIsmi} uzaktan yeniden başlatıldı.`);
    alert(`${cihazIsmi} cihazına yeniden başlatma komutu gönderildi ve log kaydedildi.`);
  };

  const portDurumDegistir = (id, cihaz, port, admin) => {
    setPortlar(prev => prev.map(p => p.id === id ? { ...p, admin: admin === 'UP' ? 'DOWN' : 'UP', durum: admin === 'UP' ? 'Pasif' : 'Aktif' } : p));
    logKaydiEkle('Port Durumu Değiştirildi', `${cihaz} ${port} durumu ${admin === 'UP' ? 'DOWN' : 'UP'} olarak değiştirildi.`);
  };

  const portAyarKaydet = (alan, deger) => {
    if (!seciliPortModal) return;
    setPortlar(prev => prev.map(p => p.id === seciliPortModal.id ? { ...p, [alan]: deger } : p));
    setSeciliPortModal(prev => prev ? { ...prev, [alan]: deger } : prev);
  };

  const portSayaclariSifirla = () => {
    if (!seciliPortModal) return;
    setPortlar(prev => prev.map(p => p.id === seciliPortModal.id ? { ...p, tx: '0 Mbps', rx: '0 Mbps', hata: '%0.00' } : p));
    setSeciliPortModal(prev => prev ? { ...prev, tx: '0 Mbps', rx: '0 Mbps', hata: '%0.00' } : prev);
  };

  const handleSekmeDegistir = (id) => {
    if (!validSekmeler.includes(id) || id === aktifSekme) return;
    navigate(`/${id}`);
    if (id === 'genel-bakis' || id === 'cihazlar') {
      setFiltreTip('Tümü'); setFiltreBlok('Tümü'); setFiltreDurum('Tümü'); setAramaMetni(''); setSiralama('tip');
      setTopolojiFiltre('Tümü'); setTopolojiZoom(1); setPanState({ x: 0, y: 0, isDragging: false, startX: 0, startY: 0 });
      setPortTipFiltre('Tümü'); setPortDurumFiltre('Tümü'); setPortArama('');
      setBaglantiArama('');
    }
    if (id === 'loglar') setLogArama('');
    if (id === 'topoloji') {
      setTopolojiFiltre('Tümü'); setTopolojiZoom(1); setPanState({ x: 0, y: 0, isDragging: false, startX: 0, startY: 0 });
    }
    if (id === 'port-yonetimi') {
      setPortTipFiltre('Tümü'); setPortDurumFiltre('Tümü'); setPortArama('');
    }
    if (id === 'baglantilar') setBaglantiArama('');
  };

  const handleMouseDown = (e) => setPanState(prev => ({ ...prev, isDragging: true, startX: e.clientX - prev.x, startY: e.clientY - prev.y }));
  const handleMouseMove = (e) => {
    setPanState(prev => prev.isDragging ? ({ ...prev, x: e.clientX - prev.startX, y: e.clientY - prev.startY }) : prev);
  };
  const handleMouseUp = () => setPanState(prev => ({ ...prev, isDragging: false }));
  const handleWheel = (e) => {
    e.preventDefault();
    const zoomChange = e.deltaY > 0 ? -0.1 : 0.1;
    setTopolojiZoom(z => Math.min(Math.max(0.5, z + zoomChange), 2.5));
  };

  const snmpYenile = () => {
    setSnmpYenileniyor(true);
    const refreshStep = latencyRefreshStep.current;
    latencyRefreshStep.current += 1;
    const isPeakPhase = refreshStep % 8 >= 6;

    setTimeout(() => {
      setCihazlar(prev => prev.map(c => {
        if (!isDeviceActive(c)) return { ...c, gecikme: OFFLINE_LATENCY };
        const deviceId = Number(c.id) || 0;
        const stableLatency = Math.max(
          MIN_ACTIVE_LATENCY,
          stableLatencyForDevice(c) + ((refreshStep + deviceId) % 3 - 1)
        );
        const latency = isPeakPhase
          ? stableLatencyForDevice(c) + 14 + ((refreshStep + deviceId) % 4) * 2
          : stableLatency;

        return {
          ...c,
          gecikme: latency,
          cpu: Math.min(100, Math.max(0, Math.round(c.cpu + (Math.random() * 6 - 3)))),
          ram: Math.min(100, Math.max(0, Math.round(c.ram + (Math.random() * 6 - 3)))),
          sicaklik: Math.min(90, Math.max(0, Math.round(c.sicaklik + (Math.random() * 3 - 1))))
        };
      }));
      setSnmpYenileniyor(false);
    }, 1500);
  };

  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

  // LLDP Ekleme
  const lldpEkleKaydet = async (e) => {
    e.preventDefault();
    const form = e.target;
    const yeniLLDP = {
      id: Math.floor(Math.random() * 1000000),
      yerelCihaz: form.yerelCihaz.value,
      yerelPort: form.yerelPort.value,
      komsCihaz: form.komsCihaz.value,
      komsPort: form.komsPort.value,
      protokol: form.protokol.value,
      durum: form.durum.value
    };

    setLldpVerileri(prev => [yeniLLDP, ...(prev || [])]);
    setlldpEkleModalAcik(false);
    logKaydiEkle('Yeni LLDP Kaydı', `${yeniLLDP.yerelCihaz} ile ${yeniLLDP.komsCihaz} arasında manuel komşuluk tanımlandı.`);

    // LLDP Opsiyonel POST isteği güncellemesi (App.js)
    try {
      const res = await fetch(`${API_BASE_URL}/lldp`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(yeniLLDP) });
      if (res.ok) {
        const dbLLDP = await res.json();
        // SQL'den gelen gerçek ID'yi güncelle
        setLldpVerileri(prev => prev.map(l => l.id === yeniLLDP.id ? { ...l, id: dbLLDP.id || dbLLDP.ID } : l));
      }
    } catch (err) { console.error("LLDP Ekleme Hatası:", err); }
  };

  // ARP Ekleme
  const arpEkleKaydet = async (e) => {
    e.preventDefault();
    const form = e.target;
    const yeniARP = {
      id: Math.floor(Math.random() * 1000000),
      ip: form.ip.value,
      mac: form.mac.value,
      cihaz_adi: form.cihaz.value,
      arayuzvlan: form.arayuzvlan.value,
      arayuzPort: form.arayuzPort?.value || 'Bilinmeyen ARP',
      tip: form.tip.value
    };

    setArpVerileri(prev => [yeniARP, ...(prev || [])]);
    setarpEkleModalAcik(false);
    logKaydiEkle('Yeni ARP Kaydı', `${yeniARP.ip} IP adresi için statik MAC tanımlaması yapıldı.`);

    // ARP Opsiyonel POST isteği güncellemesi (App.js)
    try {
      const res = await fetch(`${API_BASE_URL}/arp`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(yeniARP) });
      if (res.ok) {
        const dbARP = await res.json();
        // SQL'den gelen gerçek ID'yi güncelle
        setArpVerileri(prev => prev.map(a => a.id === yeniARP.id ? { ...a, id: dbARP.id || dbARP.ID } : a));
      }
    } catch (err) { console.error("ARP Ekleme Hatası:", err); }
  };

  if (!girisYapildi) {
    return (
      <Login
        setGirisYapildi={setGirisYapildi}
        setKullaniciRol={setKullaniciRol}
        koyuTema={koyuTema}
        setKoyuTema={setKoyuTema}
      />
    );
  }

  return (
    <MainLayout
      koyuTema={koyuTema}
      setKoyuTema={setKoyuTema}
      aktifSekme={aktifSekme}
      handleSekmeDegistir={handleSekmeDegistir}
      sekmeBasliklari={sekmeBasliklari}
      aktifKritikAlarmlar={aktifKritikAlarmlar}
      kullaniciRol={kullaniciRol}
      kullaniciMenuAcik={kullaniciMenuAcik}
      setKullaniciMenuAcik={setKullaniciMenuAcik}
      setGirisYapildi={setGirisYapildi}
      setGenelAlarmModalAcik={setGenelAlarmModalAcik}
    >
      {veriYukleniyor && (
        <div className={`mb-4 rounded-xl border px-4 py-3 text-sm font-semibold ${koyuTema ? 'border-blue-500/30 bg-blue-500/10 text-blue-200' : 'border-blue-200 bg-blue-50 text-blue-800'}`}>
          İzleme verileri yükleniyor…
        </div>
      )}
      {veriHatasi && (
        <div className={`mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-semibold ${koyuTema ? 'border-amber-500/30 bg-amber-500/10 text-amber-200' : 'border-amber-200 bg-amber-50 text-amber-800'}`}>
          <span>{veriHatasi}</span>
          <button type="button" onClick={verileriYukle} className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-black text-slate-950 transition-opacity hover:opacity-90">
            Yeniden dene
          </button>
        </div>
      )}

      {aktifSekme === 'genel-bakis' && (
        <Dashboard
          cihazlar={cihazlar} portlar={portlar} alarmlar={alarmlar}
          ayarFormu={ayarFormu} koyuTema={koyuTema}
          genelOrtalamaSkor={genelOrtalamaSkor}
          cihazSkorlari={cihazSkorlari}
          handleSekmeDegistir={handleSekmeDegistir} setAktifSekme={handleSekmeDegistir}
          matrisRef={matrisRef} setFiltreTip={setFiltreTip} setFiltreDurum={setFiltreDurum}
          setSiralama={setSiralama} setPortTipFiltre={setPortTipFiltre} setTopolojiFiltre={setTopolojiFiltre}
          setSeciliCihazModal={setSeciliCihazModal} setSeciliAlarmModal={setSeciliAlarmModal}
        />
      )}

      {aktifSekme === 'topoloji' && (
        <Topoloji
          cihazlar={cihazlar} baglantilar={baglantilar} koyuTema={koyuTema}
          panState={panState} setPanState={setPanState}
          topolojiZoom={topolojiZoom} setTopolojiZoom={setTopolojiZoom}
          gosterIP={gosterIP} setGosterIP={setGosterIP}
          gosterBlok={gosterBlok} setGosterBlok={setGosterBlok}
          topolojiFiltre={topolojiFiltre} setTopolojiFiltre={setTopolojiFiltre}
          setSeciliCihazModal={setSeciliCihazModal}
          handleMouseDown={handleMouseDown}
          handleMouseMove={handleMouseMove}
          handleMouseUp={handleMouseUp}
          handleWheel={handleWheel}
          snmpYenile={snmpYenile}
          snmpYenileniyor={snmpYenileniyor}
          CihazIkonu={CihazIkonu}
        />
      )}

      {aktifSekme === 'cihazlar' && (
        <CihazYonetimi
          filtreliCihazlar={filtreliCihazlar}
          cihazlar={cihazlar} koyuTema={koyuTema}
          aramaMetni={aramaMetni} setAramaMetni={setAramaMetni}
          filtreTip={filtreTip} setFiltreTip={setFiltreTip}
          filtreDurum={filtreDurum} setFiltreDurum={setFiltreDurum}
          filtreBlok={filtreBlok} setFiltreBlok={setFiltreBlok}
          siralama={siralama} setSiralama={setSiralama}
          setCihazDuzenleModal={setCihazDuzenleModal}
          setSeciliCihazModal={setSeciliCihazModal}
          setCihazEkleModalAcik={setCihazEkleModalAcik}
          cihazSkorlari={cihazSkorlari}
          cihazYenile={cihazYenile}
          cihazSifirla={cihazAyarlariSifirla}
          cihazYenidenBaslat={cihazYenidenBaslat}
          cihazOnbellekTemizle={cihazOnbellekTemizle}
          cihazSil={cihazSil}
          CihazIkonu={CihazIkonu}
        />
      )}

      {aktifSekme === 'baglantilar' && (
        <Baglantilar
          filtreliBaglantilar={filtreliBaglantilar}
          baglantilar={baglantilar} baglantiSil={baglantiSil} koyuTema={koyuTema}
          baglantiArama={baglantiArama} setBaglantiArama={setBaglantiArama}
          baglantiDurumFiltre={baglantiDurumFiltre} setBaglantiDurumFiltre={setBaglantiDurumFiltre}
          baglantiSiralama={baglantiSiralama} setBaglantiSiralama={setBaglantiSiralama}
          setBaglantiEkleModalAcik={setBaglantiEkleModalAcik}
          setAktifSekme={handleSekmeDegistir} setPortTipFiltre={setPortTipFiltre}
          setSeciliCihazModal={setSeciliCihazModal} setSeciliPortModal={setSeciliPortModal}
          cihazlar={cihazlar} portlar={portlar}
        />
      )}

      {aktifSekme === 'port-yonetimi' && (
        <PortYonetimi
          filtreliPortlar={filtreliPortlar}
          portlar={portlar} koyuTema={koyuTema}
          portArama={portArama} setPortArama={setPortArama}
          portTipFiltre={portTipFiltre} setPortTipFiltre={setPortTipFiltre}
          portDurumFiltre={portDurumFiltre} setPortDurumFiltre={setPortDurumFiltre}
          portSiralama={portSiralama} setPortSiralama={setPortSiralama}
          setPortEkleModalAcik={setPortEkleModalAcik}
          setSeciliPortModal={setSeciliPortModal}
          setSeciliCihazModal={setSeciliCihazModal}
          portDurumDegistir={portDurumDegistir}
          cihazlar={cihazlar}
        />
      )}

      {/*{aktifSekme === 'yonlendirme' && (
        <Yonlendirme
          filtreliLLDP={filtreliLLDP}
          filtreliARP={filtreliARP}
          kesfiArama={kesfiArama} setKesfiArama={setKesfiArama}
          kesfiLLDPFiltre={kesfiLLDPFiltre} setKesfiLLDPFiltre={setKesfiLLDPFiltre}
          kesfiLLDPSiralama={kesfiLLDPSiralama} setKesfiLLDPSiralama={setKesfiLLDPSiralama}
          kesfiARPFiltre={kesfiARPFiltre} setKesfiARPFiltre={setKesfiARPFiltre}
          kesfiARPSiralama={kesfiARPSiralama} setKesfiARPSiralama={setKesfiARPSiralama}
          snmpYenile={snmpYenile}
          snmpYenileniyor={snmpYenileniyor}
          setSeciliCihazModal={setSeciliCihazModal}
          cihazlar={cihazlar}
          koyuTema={koyuTema}
          setlldpEkleModalAcik={setlldpEkleModalAcik}
          setarpEkleModalAcik={setarpEkleModalAcik}
        />
      )}*/}

      {aktifSekme === 'alarmlar' && (
        <HataKayitlari
          filtreliAlarmlar={filtreliAlarmlar}
          alarmArama={alarmArama} setAlarmArama={setAlarmArama}
          alarmSeviyeFiltre={alarmSeviyeFiltre} setAlarmSeviyeFiltre={setAlarmSeviyeFiltre}
          alarmDurumFiltre={alarmDurumFiltre} setAlarmDurumFiltre={setAlarmDurumFiltre}
          alarmSiralama={alarmSiralama} setAlarmSiralama={setAlarmSiralama}
          alarmlar={alarmlar} koyuTema={koyuTema}
          setSeciliAlarmModal={setSeciliAlarmModal}
          setAlarmEkleModalAcik={setAlarmEkleModalAcik}
          alarmSil={alarmSil}
        />
      )}

      {aktifSekme === 'loglar' && (
        <Loglar
          filtreliLoglar={filtreliLoglar}
          logArama={logArama} setLogArama={setLogArama}
          logKullaniciFiltre={logKullaniciFiltre} setLogKullaniciFiltre={setLogKullaniciFiltre}
          logEylemFiltre={logEylemFiltre} setLogEylemFiltre={setLogEylemFiltre}
          koyuTema={koyuTema}
        />
      )}

      {aktifSekme === 'yedekler' && (
        <Yedekler
          yedekler={yedekler} yedekSil={yedekSil} koyuTema={koyuTema}
          kullaniciRol={kullaniciRol}
          setYedekEkleModalAcik={setYedekEkleModalAcik}
          yedegeDon={yedegeDon}
        />
      )}

      {aktifSekme === 'ayarlar' && (
        <Ayarlar
          ayarFormu={ayarFormu} setAyarFormu={setAyarFormu} koyuTema={koyuTema}
          kullaniciRol={kullaniciRol}
          ayarlariKaydet={ayarlariKaydet} ayarlarKaydedildi={ayarlarKaydedildi}
        />
      )}

      {seciliCihazModal && (
        <CihazDetayModal
          seciliCihazModal={seciliCihazModal}
          setSeciliCihazModal={setSeciliCihazModal}
          cihazlar={cihazlar}
          baglantilar={baglantilar}
          portlar={portlar}
          alarmlar={alarmlar}
          setSeciliPortModal={setSeciliPortModal}
          setSeciliAlarmModal={setSeciliAlarmModal}
          setAktifSekme={handleSekmeDegistir}
          setTopolojiFiltre={setTopolojiFiltre}
          setFiltreTip={setFiltreTip}
          CihazIkonu={CihazIkonu}
          koyuTema={koyuTema}
          cihazOnbellekTemizle={cihazOnbellekTemizle}
          kullaniciRol={kullaniciRol}
          ayarFormu={ayarFormu}
        />
      )}

      {cihazDuzenleModal && (
        <CihazDuzenleModal
          cihazDuzenleModal={cihazDuzenleModal}
          setCihazDuzenleModal={setCihazDuzenleModal}
          cihazDuzenleKaydet={cihazDuzenleKaydet}
          cihazlar={cihazlar}
          koyuTema={koyuTema}
        />
      )}

      {cihazEkleModalAcik && (
        <CihazEkleModal
          cihazEkleModalAcik={cihazEkleModalAcik}
          setCihazEkleModalAcik={setCihazEkleModalAcik}
          cihazEkleKaydet={cihazEkleKaydet}
          cihazlar={cihazlar}
          koyuTema={koyuTema}
        />
      )}

      {baglantiEkleModalAcik && (
        <BaglantiEkleModal
          baglantiEkleModalAcik={baglantiEkleModalAcik}
          setBaglantiEkleModalAcik={setBaglantiEkleModalAcik}
          baglantiEkleKaydet={baglantiEkleKaydet}
          cihazlar={cihazlar}
          portlar={portlar}
          koyuTema={koyuTema}
        />
      )}

      {yedekEkleModalAcik && (
        <YedekEkleModal
          yedekEkleModalAcik={yedekEkleModalAcik}
          setYedekEkleModalAcik={setYedekEkleModalAcik}
          yedekEkleKaydet={yedekEkleKaydet}
          koyuTema={koyuTema}
        />
      )}

      {portEkleModalAcik && (
        <PortEkleModal
          portEkleModalAcik={portEkleModalAcik}
          setPortEkleModalAcik={setPortEkleModalAcik}
          portEkleKaydet={portEkleKaydet}
          cihazlar={cihazlar}
          koyuTema={koyuTema}
        />
      )}

      {alarmEkleModalAcik && (
        <AlarmEkleModal
          alarmEkleModalAcik={alarmEkleModalAcik}
          setAlarmEkleModalAcik={setAlarmEkleModalAcik}
          alarmEkleKaydet={alarmEkleKaydet}
          cihazlar={cihazlar}
          koyuTema={koyuTema}
        />
      )}

      {genelAlarmModalAcik && (
        <GenelAlarmModal
          aktifKritikAlarmlar={aktifKritikAlarmlar}
          setGenelAlarmModalAcik={setGenelAlarmModalAcik}
          setSeciliAlarmModal={setSeciliAlarmModal}
          koyuTema={koyuTema}
        />
      )}

      {seciliAlarmModal && (
        <HataKaydiModal
          seciliAlarmModal={seciliAlarmModal}
          setSeciliAlarmModal={setSeciliAlarmModal}
          cihazlar={cihazlar}
          setSeciliCihazModal={setSeciliCihazModal}
          koyuTema={koyuTema}
          alarmCoz={alarmCoz}
          alarmSil={alarmSil}
        />
      )}

      {seciliPortModal && (
        <PortDetayModal
          seciliPortModal={seciliPortModal}
          setSeciliPortModal={setSeciliPortModal}
          portlar={portlar}
          cihazlar={cihazlar}
          portAyarKaydet={portAyarKaydet}
          portSayaclariSifirla={portSayaclariSifirla}
          setSeciliCihazModal={setSeciliCihazModal}
          kullaniciRol={kullaniciRol}
          koyuTema={koyuTema}
        />
      )}

      {lldpEkleModalAcik && (
        <LLDPEkleModal
          lldpEkleModalAcik={lldpEkleModalAcik}
          setlldpEkleModalAcik={setlldpEkleModalAcik}
          lldpEkleKaydet={lldpEkleKaydet}
          cihazlar={cihazlar}
          portlar={portlar}
          koyuTema={koyuTema}
        />
      )}

      {arpEkleModalAcik && (
        <ARPEkleModal
          arpEkleModalAcik={arpEkleModalAcik}
          setarpEkleModalAcik={setarpEkleModalAcik}
          arpEkleKaydet={arpEkleKaydet}
          cihazlar={cihazlar}
          portlar={portlar}
          koyuTema={koyuTema}
        />
      )}
    </MainLayout>
  );
}