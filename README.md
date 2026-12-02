# Kampüs Etkinlikleri

Burcu Yalçın · C2221031010

Canlı frontend: https://burcuyalcin-frontend.vercel.app

Fakültedeki seminer, atölye, söyleşi ve yarışmaları listeleyen kampüs etkinlik yönetim uygulaması.

## Kullanılan teknolojiler

- Frontend: React + TypeScript + Vite
- Backend: Node.js + Express
- Veritabanı: MongoDB + Mongoose
- Kimlik doğrulama: JWT
- Parola güvenliği: bcryptjs
- Test: Postman + Newman

## Proje yapısı

| Klasör | Açıklama | Durum |
| --- | --- | --- |
| frontend/ | React uygulaması | Sprint 4–6 |
| backend/ | REST API | Sprint 10 |

## Sprint 10 özellikleri

- Kullanıcı kaydı
- Kullanıcı girişi
- JWT token üretimi ve doğrulaması
- bcrypt ile parola hash'leme
- Benzersiz e-posta kontrolü
- Kullanıcı bilgilerinin güvenli biçimde döndürülmesi
- Token ile korunan POST, PATCH ve DELETE işlemleri
- Etkinlik sahipliği (owner)
- Yetkisiz işlemlerde 401 ve 403 yanıtları
- MongoDB ile kalıcı veri
- Etkinlik arama ve kategori filtreleme
- Yaklaşan etkinlikleri listeleme
- GG-AA-YYYY tarih formatı

## Frontend kurulumu

```bash
cd frontend
npm install
npm run dev
```

Adres: http://localhost:5173

## Backend kurulumu

```bash
cd backend
npm install
```

.env.example dosyasından yararlanarak bir .env dosyası oluşturun.

Ortam değişkenleri:

- PORT
- MONGODB_URI
- JWT_SECRET
- JWT_EXPIRES_IN

JWT_SECRET için uzun ve rastgele bir değer oluşturulmalıdır.

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Test veritabanını hazırlamak ve sunucuyu başlatmak için:

```bash
npm run seed
npm run dev
```

Seed işlemi mevcut kullanıcıları ve etkinlikleri silerek örnek verileri oluşturur.

Adres: http://localhost:3000

## API sözleşmesi

| Method | Endpoint | Token | Başarılı | Hata |
| --- | --- | --- | --- | --- |
| GET | /health | Hayır | 200 | - |
| POST | /auth/register | Hayır | 201 | 400, 409 |
| POST | /auth/login | Hayır | 200 | 401 |
| GET | /auth/me | Evet | 200 | 401 |
| GET | /events | Hayır | 200 | - |
| GET | /events?search=&category= | Hayır | 200 | - |
| GET | /events/upcoming | Hayır | 200 | - |
| GET | /events/:id | Hayır | 200 | 404 |
| POST | /events | Evet | 201 | 400, 401 |
| PATCH | /events/:id | Evet | 200 | 400, 401, 403, 404 |
| DELETE | /events/:id | Evet | 204 | 401, 403, 404 |

## Güvenlik

- Parolalar düz metin olarak saklanmaz.
- passwordHash API yanıtlarında gösterilmez.
- JWT_SECRET ortam değişkeninden okunur.
- Token doğrulamasında jwt.verify kullanılır.
- Etkinlik sahibi token üzerinden belirlenir.
- Kullanıcılar yalnızca kendi etkinliklerini güncelleyebilir ve silebilir.
- .env ve node_modules GitHub'a gönderilmez.

## Testler

Sprint 10 kayıt, giriş, JWT doğrulama ve etkinlik sahipliği
senaryoları Postman ve Newman ile test edilmiştir.

Test koleksiyonu: `backend/requests/kampus-api.json`

Backend çalışırken:

```bash
cd backend
newman run requests/kampus-api.json
```

Son test sonuçları:

- HTTP isteği: 20/20
- Başarılı test: 30/30
- Başarısız test: 0

Test raporu: `backend/requests/run-results.json`

Test raporundan hassas istek ve yanıt verileri kaldırılmıştır.

## Backend dokümantasyonu

[Backend README](backend/README.md)