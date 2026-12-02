# Kampüs Etkinlikleri Backend — Sprint 10

Burcu Yalçın · C2221031010

Node.js, Express, MongoDB, Mongoose ve JWT kullanılarak geliştirilmiş REST API.

## Kullanılan teknolojiler

- Node.js
- Express
- MongoDB
- MongoDB Atlas
- Mongoose
- dotenv
- cors
- bcryptjs
- jsonwebtoken
- Postman
- Newman

## Dosya yapısı

```text
backend/
├── src/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── auth-controller.js
│   │   └── event-controller.js
│   ├── data/
│   │   └── seed-events.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── user-model.js
│   │   └── event-model.js
│   ├── routes/
│   │   ├── auth-routes.js
│   │   └── event-routes.js
│   ├── utils/
│   │   └── date.js
│   ├── app.js
│   ├── seed.js
│   └── server.js
├── requests/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Kurulum

```bash
npm install
```

.env dosyası mevcut değilse:

```bash
cp .env.example .env
```

Ortam değişkenleri:

```dotenv
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/kampus
JWT_SECRET=your_secret_here
JWT_EXPIRES_IN=1h
```

JWT_SECRET örnek değeri gerçek, rastgele üretilmiş bir anahtarla değiştirilmelidir.

MongoDB Atlas kullanılıyorsa gerçek bağlantı adresi yalnızca .env dosyasında tutulmalıdır.

JWT_SECRET tanımlı değilse sunucu başlatılmaz.

## Seed

```bash
npm run seed
```

Seed işlemleri:

1. Mevcut etkinlikleri temizler.
2. Mevcut kullanıcıları temizler.
3. Rastgele parola oluşturur.
4. Parolayı bcrypt ile hash'ler.
5. Seed kullanıcısını oluşturur.
6. Altı örnek etkinliği seed kullanıcısına bağlar.

Seed yalnızca test veya geliştirme veritabanında çalıştırılmalıdır.

## Sunucuyu başlatma

```bash
npm run dev
```

API adresi:

http://localhost:3000

## User modeli

| Alan | Tür | Özellik |
| --- | --- | --- |
| name | String | Zorunlu, trim |
| email | String | Zorunlu, unique, lowercase, trim |
| passwordHash | String | Zorunlu, bcrypt hash |
| createdAt | Date | Otomatik |
| updatedAt | Date | Otomatik |

passwordHash ve __v alanları User modelinin JSON dönüşümünde gizlenir.

## Event modeli

| Alan | Tür | Özellik |
| --- | --- | --- |
| title | String | Zorunlu, 3–100 karakter |
| category | String | Zorunlu, enum |
| capacity | Number | Minimum 0 |
| date | Date | Zorunlu |
| time | String | Varsayılan boş metin |
| location | String | Trim |
| description | String | Maksimum 500 karakter |
| owner | ObjectId | Zorunlu, User referansı |
| createdAt | Date | Otomatik |
| updatedAt | Date | Otomatik |

Geçerli kategoriler:

- Seminer
- Atölye
- Söyleşi
- Yarışma

API tarih formatı GG-AA-YYYY şeklindedir.

MongoDB içinde tarihler Date olarak saklanır.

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

## POST /auth/register

Örnek istek:

```json
{
  "name": "Test Kullanıcısı",
  "email": "test@ornek.com",
  "password": "deneme123"
}
```

Başarılı yanıt: 201 Created

```json
{
  "_id": "...",
  "name": "Test Kullanıcısı",
  "email": "test@ornek.com"
}
```

- Eksik alan: 400
- Altı karakterden kısa parola: 400
- Tekrarlanan e-posta: 409

Parola bcryptjs kullanılarak 10 maliyet değeri ile hash'lenir.

## POST /auth/login

Örnek istek:

```json
{
  "email": "test@ornek.com",
  "password": "deneme123"
}
```

Başarılı yanıt: 200 OK

```json
{
  "token": "...",
  "user": {
    "_id": "...",
    "name": "Test Kullanıcısı",
    "email": "test@ornek.com"
  }
}
```

Yanlış parola ve kayıtlı olmayan e-posta aynı hata yanıtını döndürür:

```json
{
  "error": {
    "message": "Invalid email or password"
  }
}
```

HTTP durum kodu: 401.

JWT payload içerisinde kullanıcının ID değeri sub alanında saklanır.

## GET /auth/me

İstek başlığı:

```text
Authorization: Bearer TOKEN
```

Geçerli token ile kullanıcı bilgileri 200 OK olarak döndürülür.

Aşağıdaki durumlarda 401 döner:

- Token bulunmaması
- Bearer önekinin bulunmaması
- Token'ın bozuk olması
- Token süresinin dolması
- Farklı secret ile imzalanması

## GET /events

Etkinlikleri tarihe göre sıralı getirir.

Arama:

```text
GET /events?search=atölye
```

Kategori filtreleme:

```text
GET /events?category=Atölye
```

Arama ve filtreleme birlikte:

```text
GET /events?search=atölye&category=Atölye
```

## GET /events/upcoming

Bugün ve sonrasındaki etkinlikleri tarih ve saat sırasına göre getirir.

GET istekleri token gerektirmez.

## POST /events

Geçerli JWT token gerektirir.

```json
{
  "title": "Git Atölyesi",
  "category": "Atölye",
  "date": "20-12-2026",
  "capacity": 30
}
```

Başarılı yanıt: 201 Created

Etkinliğin owner değeri req.user.id üzerinden belirlenir.

Body içerisinde gönderilen owner değeri dikkate alınmaz.

## PATCH /events/:id

Yalnızca etkinliğin sahibi güncelleme yapabilir.

Örnek:

```json
{
  "capacity": 55
}
```

Başarılı yanıt: 200 OK

Değiştirilemeyen alanlar:

- _id
- createdAt
- updatedAt
- __v
- owner

Boş body veya geçersiz veri için 400 döner.

## DELETE /events/:id

Yalnızca etkinliğin sahibi silme işlemi yapabilir.

Başarılı yanıt: 204 No Content

Yanıt gövdesi boştur.

## Sahiplik ve yetkilendirme

- Token bulunmayan istek: 401
- Başkasının etkinliğini değiştirme: 403
- Başkasının etkinliğini silme: 403
- Bulunamayan etkinlik: 404
- Kendi etkinliğini güncelleme: 200
- Kendi etkinliğini silme: 204

## Hata yanıtı

```json
{
  "error": {
    "message": "..."
  }
}
```

## Güvenlik

- Parolalar bcrypt hash olarak saklanır.
- passwordHash API yanıtlarında gösterilmez.
- JWT doğrulamasında jwt.verify kullanılır.
- JWT_SECRET yalnızca ortam değişkeninden okunur.
- Kod içerisinde yedek secret kullanılmaz.
- .env dosyası Git tarafından takip edilmez.
- Gerçek MongoDB Atlas bağlantı adresi repoya eklenmez.
- node_modules repoya eklenmez.

## Testler

Sprint 10 Postman koleksiyonu:

`requests/kampus-api.json`

Koleksiyon 20 HTTP isteği ve 30 otomatik test içerir.
Her çalıştırmada yeni e-postalar üretir; JWT token'larını
ve etkinlik ID'sini koleksiyon değişkenlerine kaydeder.

### Çalıştırma

Birinci terminal:

```bash
npm run seed
npm run dev
```

İkinci terminal:

```bash
newman run requests/kampus-api.json
```

### Test sonuçları

| Kontrol | Sonuç |
| --- | --- |
| HTTP istekleri | 20/20 |
| Assertions | 30/30 |
| Başarısız test | 0 |

Test raporu: `requests/run-results.json`

Newman tarafından oluşturulan rapordan JWT token'ları,
Authorization başlıkları ve hassas istek/yanıt verileri
kaldırılmıştır. Test istatistikleri korunmuştur.

### JWT yapılandırması

JWT_SECRET zorunludur ve ortam değişkeninden okunur.
Kod içerisinde yedek secret bulunmaz.

JWT_EXPIRES_IN tanımlanmamış veya boş bırakılmışsa
token geçerlilik süresi varsayılan olarak 1 saattir.