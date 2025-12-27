# Şehit Erkan Er Çalışma Platformu

Modern, profesyonel ve responsive okul web sitesi. Bootstrap 5 ile geliştirilmiştir.

## Özellikler

### 🎨 Tasarım
- **Bootstrap 5** ile profesyonel tasarım
- **Responsive** (Mobil uyumlu)
- **Animasyonlar:** Fade in/out, Swoosh efektleri
- **2 Tema:** Açık (Mavi-Beyaz), Karanlık (Mavi-Siyah)

### 📱 Menüler
- **OKULUMUZ:** Haberler, Sınav Tarihleri, Öğretmenler, Tanıtım, Kurallar
- **DERSLER:** 7 ders (İnkılap, Matematik, Sosyal, Fen, Türkçe, İngilizce, Din)
- **LGS ÇALIŞMA:** LGS kaynakları
- **YÖNETİM:** Duyurular, İdare
- **EKSTRA:** Tatil Günleri, LGS SAYAÇ, İstiklal Marşı, Gençliğe Hitabe, Kodlama
- **TEKNİK:** Asent Studios, Destek, Credits
- **AYARLAR:** Sağdan açılır panel ile tema değiştirme

### 🎯 Ana Sayfa Carousel
- Otomatik dönen slayt gösterisi
- Admin resim ve metin ekleyebilir
- 3 varsayılan slayt

### ⏱️ Geri Sayım Sayaçları
- Sömestr Tatili (19 Ocak 2026)
- Ara Tatil (16 Mart 2026)
- Yaz Tatili (21 Haziran 2026)
- LGS Sınavı (14 Haziran 2026) - Tatil Günleri ve LGS SAYAÇ sayfalarında
- Canlı güncelleme (her saniye)

### 🔐 Admin Paneli
- **Email:** m.eymen.gursu@gmail.com
- Admin girişi yapınca + butonları görünür
- İçerik ekleme: Metin, Resim, Video linki
- Firebase ile veri yönetimi

## Kurulum

### 1. Firebase Kurulumu

1. https://console.firebase.google.com/ adresine git
2. "Add project" ile yeni proje oluştur
3. Web uygulaması ekle (</> ikonu)
4. Firebase config bilgilerini kopyala
5. `js/firebase.js` dosyasındaki config'i güncelle

### 2. Firebase Servislerini Aktifleştir

**Firestore Database:**
- Firestore Database → Create database
- Test mode seçin
- Enable tıklayın

**Storage:**
- Storage → Get started
- Test mode seçin
- Done tıklayın

**Authentication:**
- Authentication → Get started
- Email/Password aktif edin
- Save tıklayın

### 3. Admin Kullanıcı Oluştur

1. `index.html` dosyasını tarayıcıda aç
2. F12 → Console
3. Şu komutu çalıştır:
```javascript
createAdminUser('m.eymen.gursu@gmail.com', 'güçlü_bir_şifre')
```

## Kullanım

### Ziyaretçi Olarak:
- Menülerden sayfaları görüntüle
- Carousel'i izle
- Geri sayım sayaçlarını kontrol et
- İstiklal Marşı ve Gençliğe Hitabe'yi oku

### Admin Olarak:
1. Sağ üstteki "Giriş Yap" butonuna tıkla
2. Email ve şifreni gir
3. + butonları belir
4. İçerik ekle:
   - **Carousel'e slayt ekle**
   - **Haberlere içerik ekle**
   - **Derse içerik ekle** (sınıf seçerek)

### Ayarlar:
1. AYARLAR butonuna tıkla (sağ üst menüden)
2. Sağdan swoosh efektiyle açılan panelde tema seç:
   - **Açık Tema:** Mavi-Beyaz (dairesel gösterim)
   - **Karanlık Tema:** Mavi-Siyah (dairesel gösterim)
3. Tema kaydedilir (sayfa yenilenince hatırlar)
4. Paneli kapatmak için X butonuna veya dışarı tıkla

## Dosya Yapısı

```
Okul Proje Web/
├── index.html          # Ana sayfa
├── README.md           # Bu dosya
├── css/
│   └── style.css      # Tüm stiller
├── js/
│   ├── main.js        # Ana JavaScript
│   └── firebase.js    # Firebase işlemleri
└── images/            # Yüklenen resimler (Firebase)
```

## Teknolojiler

- **HTML5**
- **CSS3** (Animasyonlar, Dark Mode)
- **JavaScript** (ES6+)
- **Bootstrap 5.3.2**
- **Bootstrap Icons**
- **Firebase** (Authentication, Firestore, Storage)

## Öğrenme Notları

### HTML
- Bootstrap Grid Sistemi
- Dropdown Menüler
- Modal Popup'lar
- Carousel (Slayt)

### CSS
- CSS Variables (Tema sistemi)
- Keyframe Animasyonlar
- Dark Mode
- Media Queries (Responsive)

### JavaScript
- Event Listeners
- DOM Manipulation
- LocalStorage
- Async/Await (Firebase)
- Geri Sayım Algoritması
- Bootstrap API

### Firebase
- Authentication
- Firestore (NoSQL Database)
- Storage (Resim yükleme)

## Sorun Giderme

### Ayarlar çalışmıyor?
1. Tarayıcı konsolunu aç (F12)
2. Hata var mı kontrol et
3. Sayfayı yenile (Ctrl+F5)

### Giriş yapamıyorum?
1. Firebase Authentication aktif mi?
2. Email/Password doğru mu?
3. Admin kullanıcı oluşturuldu mu?

### + butonlar görünmüyor?
1. Giriş yaptın mı?
2. Email: m.eymen.gursu@gmail.com mi?
3. Başka email ile giriş yaparsan + butonlar görünmez

### Resim yüklenmiyor?
1. Firebase Storage aktif mi?
2. Dosya boyutu çok büyük mü? (max 5MB)
3. Dosya formatı PNG/JPG mu?

## Credits

### Geliştiriciler
- **MEHMET EYMEN G.** (Baş Scripter)
- **ERHAN G.** (Baş Scripter)
- ESAT G. (Yardımcı Scripter)
- KUSCUK (Yardımcı Scripter)

### Testers
- TOPRAK U.
- EMİR K.

### Proje Öncüleri
- Önder
- Sinan
- Erhan GÜRSU
- İbrahim Ergen (Müdür)

---

**© 2024 Şehit Erkan Er Çalışma Platformu - Tüm Hakları Saklıdır**

**Developed by Asent Studios**
