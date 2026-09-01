require('dotenv').config();
const express = require('express');
const sql = require('mssql');
const cors = require('cors');

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json());

const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER || 'localhost',
    database: process.env.DB_NAME,
    options: {
        encrypt: process.env.DB_ENCRYPT === 'true',
        trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE !== 'false'
    }
};

const requiredConfig = ['DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const hasDatabaseConfig = requiredConfig.every((key) => Boolean(process.env[key]));

// Tablo adları istemciden alınmasın, sadece bu güvenli eşlemeyle alınsın.
const resources = {
    cihazlar: { table: 'Cihazlar', type: 'list' },
    portlar: { table: 'Portlar', type: 'list' },
    baglantilar: { table: 'Baglantilar', type: 'list' },
    yonlendirme: { table: 'Yonlendirme', type: 'list' },
    lldp: { table: 'LLDP', type: 'list' },
    arp: { table: 'ARP', type: 'list' },
    alarmlar: { table: 'Alarmlar', type: 'list' },
    loglar: { table: 'Loglar', type: 'list' },
    yedekler: { table: 'Yedekler', type: 'list' },
    ayarlar: { table: 'Ayarlar', type: 'single' }
};

async function getPool() {
    if (!hasDatabaseConfig) {
        const error = new Error('Veritabanı ortam değişkenleri eksik. backend/.env dosyasını yapılandırın.');
        error.statusCode = 503;
        throw error;
    }

    return sql.connect(dbConfig);
}

app.get('/api/health', async (_req, res) => {
    if (!hasDatabaseConfig) {
        return res.status(503).json({ status: 'degraded', message: 'Veritabanı yapılandırması eksik.' });
    }

    try {
        const pool = await getPool();
        await pool.request().query('SELECT 1 AS connected');
        return res.json({ status: 'ok' });
    } catch (error) {
        console.error('Sağlık kontrolü hatası:', error.message);
        return res.status(503).json({ status: 'degraded', message: 'Veritabanına bağlanılamıyor.' });
    }
});

app.get('/api/:resource', async (req, res) => {
    const resource = resources[req.params.resource];
    if (!resource) {
        return res.status(404).json({ message: 'Böyle bir API kaynağı bulunamadı.' });
    }

    try {
        const pool = await getPool();
        const result = await pool.request().query(`SELECT * FROM [${resource.table}]`);
        const payload = resource.type === 'single' ? (result.recordset[0] || {}) : result.recordset;
        return res.json(payload);
    } catch (error) {
        console.error(`${req.params.resource} verisi alınamadı:`, error.message);
        return res.status(error.statusCode || 500).json({
            message: `${req.params.resource} verisi alınamadı.`,
            detail: error.statusCode ? error.message : undefined
        });
    }
});

app.post('/api/ayarlar', async (req, res) => {
    try {
        const data = req.body;
        const pool = await getPool();

        await pool.request()
            .input('kp', sql.Int, data.kontrolPeriyodu)
            .input('he', sql.Int, data.hataEsikSayisi)
            .input('snmp', sql.NVarChar, data.snmpCommunity)
            .input('ipa', sql.NVarChar, data.ipAraligi)
            .input('ssub', sql.NVarChar, data.sunucuSubnet)
            .input('cpu', sql.Int, data.cpuEsigi)
            .input('ram', sql.Int, data.ramEsigi)
            .input('gep', sql.NVarChar, data.gonderenEposta)
            .input('shost', sql.NVarChar, data.smtpHost)
            .input('sport', sql.Int, data.smtpPort)
            .input('tls', sql.Bit, data.smtpTls ? 1 : 0)
            .input('sep', sql.NVarChar, data.smtpEposta)
            .input('skorp', sql.Int, data.skorPeriyodu)
            .query(`
                UPDATE Ayarlar SET 
                    kontrolPeriyodu = @kp, hataEsikSayisi = @he, snmpCommunity = @snmp,
                    ipAraligi = @ipa, sunucuSubnet = @ssub, cpuEsigi = @cpu, ramEsigi = @ram,
                    gonderenEposta = @gep, smtpHost = @shost, smtpPort = @sport,
                    smtpTls = @tls, smtpEposta = @sep, skorPeriyodu = @skorp
                WHERE id = 1
            `);

        return res.status(200).json({ message: "Ayarlar başarıyla güncellendi" });
    } catch (error) {
        console.error("Ayarlar güncellenirken SQL Hatası:", error.message);
        return res.status(500).json({ message: "Ayarlar kaydedilemedi." });
    }
});

// LOG EKLEME
app.post('/api/loglar', async (req, res) => {
    try {
        const { tarih, kullanici, eylem, detay } = req.body;
        const pool = await getPool();

        const result = await pool.request()
            .input('tarih', sql.NVarChar, tarih)
            .input('kullanici', sql.NVarChar, kullanici)
            .input('eylem', sql.NVarChar, eylem)
            .input('detay', sql.NVarChar, detay)
            .query(`INSERT INTO Loglar (tarih, kullanici, eylem, detay) OUTPUT INSERTED.* VALUES (@tarih, @kullanici, @eylem, @detay)`);

        return res.status(201).json(result.recordset[0]);
    } catch (error) {
        console.error("Log ekleme hatası:", error.message);
        return res.status(500).json({ message: "Log kaydedilemedi" });
    }
});

// CİHAZ EKLEME
app.post('/api/cihazlar', async (req, res) => {
    try {
        const data = req.body;
        const pool = await getPool();
        
        let bagliSwitch = null;
        if (data.bagliOlduguSwitch) {
            const val = String(data.bagliOlduguSwitch).trim();
            if (val !== '' && val !== 'Yok' && val !== 'null' && val !== 'undefined') {
                bagliSwitch = val;
            }
        }
        
        const result = await pool.request()
            .input('isim', sql.NVarChar, data.isim)
            .input('tip', sql.NVarChar, data.tip)
            .input('ip', sql.NVarChar, data.ip)
            .input('durum', sql.NVarChar, data.durum)
            .input('cpu', sql.Int, data.cpu || 0)
            .input('ram', sql.Int, data.ram || 0)
            .input('sicaklik', sql.Int, data.sicaklik || 0)
            .input('gecikme', sql.Int, data.gecikme || 0)
            .input('uptime', sql.NVarChar, data.uptime)
            .input('blok', sql.NVarChar, data.blok)
            .input('backbone', sql.Bit, data.backbone ? 1 : 0)
            .input('sistem', sql.NVarChar, data.sistem)
            .input('community', sql.NVarChar, data.community)
            .input('guncelleme', sql.NVarChar, data.guncelleme)
            .input('gecmis', sql.NVarChar, data.gecmis)
            .input('sonPasif', sql.NVarChar, data.sonPasif)
            .input('bagliOlduguSwitch', sql.NVarChar, bagliSwitch)
            .query(`
                INSERT INTO Cihazlar 
                (isim, tip, ip, durum, cpu, ram, sicaklik, gecikme, uptime, blok, backbone, sistem, commmunity, guncelleme, gecmis, sonPasif, bagliOlduguSwitch) 
                OUTPUT INSERTED.* VALUES 
                (@isim, @tip, @ip, @durum, @cpu, @ram, @sicaklik, @gecikme, @uptime, @blok, @backbone, @sistem, @community, @guncelleme, @gecmis, @sonPasif, @bagliOlduguSwitch)
            `);

        return res.status(201).json(result.recordset[0]);
    } catch (error) {
        console.error("Cihaz ekleme hatası:", error.message);
        return res.status(500).json({ message: "Cihaz kaydedilemedi" });
    }
});

// ALARM EKLEME
app.post('/api/alarmlar', async (req, res) => {
    try {
        const data = req.body;
        const pool = await getPool();

        const result = await pool.request()
            .input('cihaz_adi', sql.NVarChar, data.cihaz_adi)
            .input('seviye', sql.NVarChar, data.seviye)
            .input('mesaj', sql.NVarChar, data.mesaj)
            .input('tarih', sql.NVarChar, data.tarih)
            .input('zaman', sql.NVarChar, data.zaman)
            .input('aktif', sql.Bit, data.aktif = 0)
            .query(`INSERT INTO Alarmlar (cihaz_adi, mesaj, seviye, tarih, zaman, aktif) OUTPUT INSERTED.* VALUES (@cihaz_adi, @mesaj, @seviye, @tarih, @zaman, @aktif)`);

        return res.status(201).json(result.recordset[0]);
    } catch (error) {
        console.error("Alarm ekleme hatası:", error.message);
        return res.status(500).json({ message: "Alarm kaydedilemedi" });
    }
});

// ALARM SİLME
app.delete('/api/alarmlar/:id', async (req, res) => {
    try {
        const pool = await getPool();
        await pool.request()
            .input('id', sql.Int, req.params.id)
            .query(`DELETE FROM Alarmlar WHERE id=@id`);
            
        return res.status(200).json({ message: "Alarm başarıyla silindi" });
    } catch (error) {
        console.error("Alarm silme hatası:", error.message);
        return res.status(500).json({ message: "Alarm silinemedi" });
    }
});

// ALARM GÜNCELLEME
app.put('/api/alarmlar/:id', async (req, res) => {
    try {
        const pool = await getPool();
        await pool.request()
            .input('id', sql.Int, req.params.id)
            .input('aktif', sql.Bit, req.body.aktif ? 1 : 0) // React'ten gelen 0 değerini SQL'e yazar
            .query(`UPDATE Alarmlar SET aktif=@aktif WHERE id=@id`);
            
        return res.status(200).json({ message: "Alarm başarıyla güncellendi" });
    } catch (error) {
        console.error("Alarm güncelleme hatası:", error.message);
        return res.status(500).json({ message: "Alarm güncellenemedi" });
    }
});

// CİHAZ GÜNCELLEME
app.put('/api/cihazlar/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const data = req.body;
        const pool = await getPool();

        const bagliSwitch = (data.bagliOlduguSwitch && data.bagliOlduguSwitch.trim() !== '' && data.bagliOlduguSwitch !== 'Yok') 
                            ? data.bagliOlduguSwitch 
                            : null;

        await pool.request()
            .input('id', sql.Int, id)
            .input('isim', sql.NVarChar, data.isim)
            .input('tip', sql.NVarChar, data.tip)
            .input('ip', sql.NVarChar, data.ip)
            .input('durum', sql.NVarChar, data.durum)
            .input('cpu', sql.Int, data.cpu)
            .input('ram', sql.Int, data.ram)
            .input('sicaklik', sql.Int, data.sicaklik)
            .input('gecikme', sql.Int, data.gecikme)
            .input('uptime', sql.DateTime, data.uptime)
            .input('blok', sql.NVarChar, data.blok)
            .input('backbone', sql.Bit, data.backbone)
            .input('sistem', sql.NVarChar, data.sistem)
            .input('commmunity', sql.NVarChar, data.community)
            .input('guncelleme', sql.DateTime, data.guncelleme)
            .input('gecmis', sql.NVarChar, data.gecmis)
            .input('sonPasif', sql.DateTime, data.sonPasif)
            .input('bagliOlduguSwitch', sql.NVarChar, bagliSwitch)
            .query(`UPDATE Cihazlar 
                SET isim=@isim, tip=@tip, ip=@ip, durum=@durum, cpu=@cpu, ram=@ram, sicaklik=@sicaklik, gecikme=@gecikme, uptime=@uptime blok=@blok, backbone=@backbone, sistem=@sistem, commmunity=@commmunity, guncelleme=@guncelleme, gecmis=@gecmis, sonPasif=@sonPasif, bagliOlduguSwitch=@bagliOlduguSwitch WHERE id=@id`
            );

        return res.status(200).json({ message: "Cihaz başarıyla güncellendi" });
    } catch (error) {
        console.error("Cihaz güncelleme hatası:", error.message);
        return res.status(500).json({ message: "Cihaz güncellenemedi" });
    }
});

// CİHAZ SİLME
app.delete('/api/cihazlar/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const pool = await getPool();
        await pool.request()
            .input('id', sql.Int, id)
            .query(`DELETE FROM Cihazlar WHERE id=@id`);

        return res.status(200).json({ message: "Cihaz başarıyla silindi" });
    } catch (error) {
        console.error("Cihaz silme hatası:", error.message);
        return res.status(500).json({ message: "Cihaz silinemedi" });
    }
});

// YENİ BAĞLANTI EKLEME
app.post('/api/baglantilar', async (req, res) => {
    try {
        const { kaynak, hedef, kaynakPort, hedefPort, tip, durum } = req.body;
        const pool = await getPool();

        const result = await pool.request()
            .input('kaynak', sql.NVarChar, kaynak)
            .input('hedef', sql.NVarChar, hedef)
            .input('kaynakPort', sql.NVarChar, kaynakPort)
            .input('hedefPort', sql.NVarChar, hedefPort)
            .input('tip', sql.NVarChar, tip)
            .input('durum', sql.NVarChar, durum || 'Aktif')
            .query(`
                INSERT INTO Baglantilar (kaynak, hedef, kaynakPort, hedefPort, tip, durum) 
                OUTPUT INSERTED.* VALUES (@kaynak, @hedef, @kaynakPort, @hedefPort, @tip, @durum)
            `);

        return res.status(201).json(result.recordset[0]);
    } catch (error) {
        console.error("Bağlantı ekleme SQL hatası:", error.message);
        return res.status(500).json({ message: "Bağlantı kaydedilemedi." });
    }
});

app.delete('/api/baglantilar/:id', async (req, res) => {
    try {
        const pool = await getPool();
        await pool.request()
            .input('id', sql.Int, req.params.id)
            .query(`DELETE FROM Baglantilar WHERE id=@id`);

        return res.status(200).json({ message: "Bağlantı silindi" });
    } catch (error) {
        console.error("Bağlantı silme hatası:", error.message);
        return res.status(500).json({ message: "Bağlantı silinemedi" });
    }
});

// YENİ PORT EKLEME
app.post('/api/portlar', async (req, res) => {
    try {
        const data = req.body;
        const pool = await getPool();

        const temizHata = parseFloat(String(data.hata).replace('%', '')) || 0.00;

        const result = await pool.request()
            .input('cihaz', sql.NVarChar, data.cihaz_adi || data.cihaz)
            .input('port', sql.NVarChar, data.port)
            .input('tip', sql.NVarChar, data.tip)
            .input('mac', sql.NVarChar, data.mac || '00:00:00:00:00:00')
            .input('hiz', sql.NVarChar, data.hiz)
            .input('duplex', sql.NVarChar, data.duplex || 'Full')
            .input('vlan', sql.NVarChar, data.vlan || 'VLAN1')
            .input('durum', sql.NVarChar, data.durum || 'Aktif')
            .input('poedurum', sql.NVarChar, data.poedurum || 'Pasif')
            .input('admin', sql.NVarChar, data.admin || 'UP')
            .input('tx', sql.NVarChar, data.tx || '0 Mbps')
            .input('rx', sql.NVarChar, data.rx || '0 Mbps')
            .input('hata', sql.Decimal(5, 2), temizHata)
            .query(`
                INSERT INTO Portlar (cihaz, port, tip, mac, hiz, duplex, vlan, durum, poedurum, admin, tx, rx, hata) 
                OUTPUT INSERTED.* VALUES (@cihaz, @port, @tip, @mac, @hiz, @duplex, @vlan, @durum, @poedurum, @admin, @tx, @rx, @hata)
            `);

        return res.status(201).json(result.recordset[0]);
    } catch (error) {
        console.error("Port ekleme SQL hatası:", error.message);
        return res.status(500).json({ message: "Port kaydedilemedi." });
    }
});

// YENİ YEDEK EKLEME
app.post('/api/yedekler', async (req, res) => {
    try {
        const data = req.body;
        const pool = await getPool();

        const numericBoyut = parseFloat(String(data.boyut).replace(/[^0-9.]/g, '')) || 0.00;
        let islemTarihi = new Date().toISOString();

        const result = await pool.request()
            .input('tarih', sql.NVarChar, islemTarihi)
            .input('tip', sql.NVarChar, data.tip)
            .input('boyut', sql.Decimal, numericBoyut)
            .input('durum', sql.NVarChar, data.durum || 'Başarılı')
            .query(`
                INSERT INTO Yedekler (tarih, tip, boyut, durum) 
                OUTPUT INSERTED.* VALUES (@tarih, @tip, @boyut, @durum)
            `);

        return res.status(201).json(result.recordset[0]);
    } catch (error) {
        console.error("Yedek ekleme SQL hatası:", error.message);
        return res.status(500).json({ message: "Yedek kaydedilemedi." });
    }
});

app.delete('/api/yedekler/:id', async (req, res) => {
    try {
        const pool = await getPool();
        await pool.request()
            .input('id', sql.Int, req.params.id)
            .query(`DELETE FROM Yedekler WHERE id=@id`);

        return res.status(200).json({ message: "Yedek silindi" });
    } catch (error) {
        console.error("Yedek silme hatası:", error.message);
        return res.status(500).json({ message: "Yedek silinemedi" });
    }
});

// ==========================================
// LLDP / CDP KOMŞULUK KAYDI EKLEME (POST)
// ==========================================
app.post('/api/lldp', async (req, res) => {
    try {
        const data = req.body;
        const pool = await getPool();
        
        const result = await pool.request()
            .input('yerel_cihaz', sql.NVarChar, data.yerelCihaz)
            .input('yerel_port', sql.NVarChar, data.yerelPort)
            .input('komsu_cihaz', sql.NVarChar, data.komsCihaz)
            .input('komsu_port', sql.NVarChar, data.komsPort)
            .input('protokol', sql.NVarChar, data.protokol)
            .input('durum', sql.NVarChar, data.durum)
            .query(`
                INSERT INTO LLDP 
                (yerel_cihaz, yerel_port, komsu_cihaz, komsu_port, protokol, durum) 
                OUTPUT INSERTED.* VALUES 
                (@yerel_cihaz, @yerel_port, @komsu_cihaz, @komsu_port, @protokol, @durum)
            `);

        // Kaydedilen veriyi React'e geri döndür (ID'sini alabilmesi için)
        return res.status(201).json(result.recordset[0]);
    } catch (error) {
        console.error("LLDP ekleme hatası:", error.message);
        return res.status(500).json({ message: "LLDP (Komşuluk) kaydı eklenemedi." });
    }
});

app.post('/api/arp', async (req, res) => {
    try {
        const data = req.body;
        const pool = await getPool();
        
        const result = await pool.request()
            .input('ip_arp', sql.NVarChar, data.ip)
            .input('mac_arp', sql.NVarChar, data.mac)
            .input('arayuzvlan', sql.NVarChar, data.arayuzvlan)
            .input('arayuzPort', sql.NVarChar, data.arayuzPort || 'Manuel')
            .input('tip', sql.NVarChar, data.tip || 'Statik')
            .input('cihaz', sql.NVarChar, data.cihaz_adi)
            .query(`
                INSERT INTO ARP 
                (ip_arp, mac_arp, arayuzvlan, arayuzPort, tip, cihaz) 
                OUTPUT INSERTED.* VALUES 
                (@ip_arp, @mac_arp, @arayuzvlan, @arayuzPort, @tip, @cihaz)
            `);

        // Kaydedilen veriyi React'e geri döndür (ID'sini alabilmesi için)
        return res.status(201).json(result.recordset[0]);
    } catch (error) {
        console.error("ARP ekleme hatası:", error.message);
        return res.status(500).json({ message: "ARP (MAC) kaydı eklenemedi." });
    }
});



app.listen(PORT, () => {
    console.log(`Backend sunucusu http://localhost:${PORT} adresinde çalışıyor.`);
});
