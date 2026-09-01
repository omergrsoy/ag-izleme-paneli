# Merkezi-Ag-Izleme-ve-Topoloji-Yonetim-Sistemi

React tabanlı ağ izleme arayüzü ve SQL Server kullanan Express API'si.

## Kurulum

1. Backend yapılandırmasını oluşturun:

   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```

2. `backend/.env` dosyasındaki `DB_USER`, `DB_PASSWORD`, `DB_SERVER` ve `DB_NAME` değerlerini kendi SQL Server bilgilerinizle doldurun. Bu dosya Git'e eklenmez.

3. İki terminalde servisleri başlatın:

   ```powershell
   cd backend
   npm start
   ```

   ```powershell
   npm start
   ```

Arayüz varsayılan olarak `http://localhost:3001/api` adresindeki API'ye bağlanır. Başka bir adres kullanmak için kökte `.env.example` dosyasını `.env` olarak kopyalayıp `REACT_APP_API_URL` değerini değiştirin.

## API kaynakları

`GET /api/health` API ve veritabanı bağlantı durumunu döndürür.

Arayüzün kullandığı veri kaynakları şunlardır:

- `/api/cihazlar`
- `/api/portlar`
- `/api/baglantilar`
- `/api/lldp`
- `/api/arp`
- `/api/alarmlar`
- `/api/loglar`
- `/api/yedekler`
- `/api/ayarlar`

Her kaynak backend tarafında sabit bir tablo adına eşlenir; istemcinin tablo adı göndermesine izin verilmez. SQL Server'da karşılık gelen tabloların bu isimlerle bulunması gerekir: `Cihazlar`, `Portlar`, `Baglantilar`, `LLDP`, `ARP`, `Alarmlar`, `Loglar`, `Yedekler`, `Ayarlar`.

## Davranış

İstemci tüm API isteklerini `src/services/api.js` üzerinden yönetir. Bir tablo veya endpoint kullanılamıyorsa diğer veriler yine yüklenir; panel üstünde hangi kaynağın yüklenemediği ve **Yeniden dene** düğmesi görünür.

## Doğrulama

```powershell
npm run build
```
