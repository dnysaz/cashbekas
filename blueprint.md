# 🏪 Cashbekas.com — Blueprint Project

> Marketplace jual beli barang bekas Indonesia
> Tech Stack: Laravel + Inertia + React + TypeScript + Tailwind CSS

---

## 📋 Visi

Platform jual beli barang bekas layaknya OLX / Facebook Marketplace, dengan fokus pada:
- Kemudahan penggunaan untuk semua kalangan
- Tampilan modern dan responsif
- Performa cepat & SEO friendly
- Biaya operasional rendah (terjangkau untuk skala Indonesia)

---

## 🧱 Tech Stack

| Layer | Teknologi |
|---|---|
| **Backend** | Laravel 11+ |
| **Frontend** | React + TypeScript + Inertia.js |
| **Styling** | Tailwind CSS + Headless UI |
| **Database**  Sqlite | MySQL / MariaDB |
| **Search Engine** | Laravel Scout + Meilisearch (self-hosted) |
| **Real-time Chat** | Laravel Reverb (WebSocket) |
| **File Storage** | AWS S3 / MinIO / Local |
| **Admin Panel** | Filament |
| **Auth** | Laravel Breeze / Jetstream + Socialite (Google) |
| **Payment** | Midtrans / Xendit (future) |
| **Queue** | Laravel Queue + Redis / Database |
| **Image Processing** | Intervention Image |
| **Deployment** | Laravel Forge / VPS (DigitalOcean $6) |

---

## 📁 Struktur Direktori

```
cashbekas.com/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Auth/
│   │   │   ├── ListingController.php
│   │   │   ├── CategoryController.php
│   │   │   ├── ChatController.php
│   │   │   ├── SearchController.php
│   │   │   ├── FavoriteController.php
│   │   │   └── ProfileController.php
│   │   ├── Requests/
│   │   │   ├── StoreListingRequest.php
│   │   │   └── UpdateListingRequest.php
│   │   └── Resources/
│   ├── Models/
│   │   ├── User.php
│   │   ├── Listing.php
│   │   ├── Category.php
│   │   ├── ListingImage.php
│   │   ├── Conversation.php
│   │   ├── Message.php
│   │   └── Favorite.php
│   ├── Services/
│   │   ├── ListingService.php
│   │   ├── ImageService.php
│   │   ├── SearchService.php
│   │   └── ChatService.php
│   └── Filament/
│       └── Resources/
│           ├── UserResource.php
│           ├── ListingResource.php
│           └── CategoryResource.php
├── database/
│   ├── migrations/
│   │   ├── 0001_create_users_table.php
│   │   ├── 0002_create_categories_table.php
│   │   ├── 0003_create_listings_table.php
│   │   ├── 0004_create_listing_images_table.php
│   │   ├── 0005_create_favorites_table.php
│   │   ├── 0006_create_conversations_table.php
│   │   ├── 0007_create_messages_table.php
│   │   └── 0008_add_search_indexes.php
│   └── seeders/
│       ├── CategorySeeder.php
│       └── ListingSeeder.php
├── resources/
│   └── js/
│       ├── Pages/
│       │   ├── Public/
│       │   │   ├── Home.tsx
│       │   │   ├── ListingDetail.tsx
│       │   │   ├── SearchResults.tsx
│       │   │   └── CategoryPage.tsx
│       │   ├── Auth/
│       │   │   └── ...
│       │   ├── Dashboard/
│       │   │   ├── MyListings.tsx
│       │   │   ├── CreateListing.tsx
│       │   │   ├── EditListing.tsx
│       │   │   ├── Favorites.tsx
│       │   │   └── Messages.tsx
│       │   └── Profile/
│       │       ├── EditProfile.tsx
│       │       └── PublicProfile.tsx
│       ├── Components/
│       │   ├── Listing/
│       │   │   ├── ListingCard.tsx
│       │   │   ├── ListingGrid.tsx
│       │   │   ├── ImageGallery.tsx
│       │   │   └── ListingForm.tsx
│       │   ├── Search/
│       │   │   ├── SearchBar.tsx
│       │   │   ├── FilterSidebar.tsx
│       │   │   └── CategoryFilter.tsx
│       │   ├── Chat/
│       │   │   ├── ChatWindow.tsx
│       │   │   ├── MessageBubble.tsx
│       │   │   └── ConversationList.tsx
│       │   └── UI/
│       │       ├── Button.tsx
│       │       ├── Input.tsx
│       │       ├── Modal.tsx
│       │       ├── Badge.tsx
│       │       ├── Avatar.tsx
│       │       └── Dropdown.tsx
│       └── Layouts/
│           ├── MainLayout.tsx
│           ├── AuthLayout.tsx
│           └── DashboardLayout.tsx
├── routes/
│   ├── web.php
│   ├── api.php
│   └── filament.php
├── config/
├── public/
├── tailwind.config.js
├── tsconfig.json
└── vite.config.js
```

---

## 🗄️ Database Design

### ERD (Core Tables)

```
users
├── id (PK)
├── name
├── email (unique)
├── phone (unique, nullable)
├── password
├── avatar (nullable)
├── location (nullable)
├── bio (nullable)
├── phone_verified_at (nullable)
├── role (enum: user, admin)
└── timestamps

categories
├── id (PK)
├── name
├── slug (unique)
├── description (nullable)
├── icon (nullable)
├── parent_id (FK → categories.id, nullable)
├── sort_order
└── timestamps

listings
├── id (PK)
├── user_id (FK → users.id)
├── category_id (FK → categories.id)
├── title
├── slug (unique)
├── description
├── price (decimal 12,2)
├── condition (enum: new, like_new, good, fair, damaged)
├── location
├── status (enum: active, sold, archived, pending)
├── is_negotiable (boolean)
├── views_count (integer, default 0)
├── whatsapp_link (nullable)
├── expires_at (datetime)
├── searchable (TS vector for Scout)
└── timestamps + soft_deletes

listing_images
├── id (PK)
├── listing_id (FK → listings.id)
├── path
├── thumbnail_path
├── alt_text (nullable)
├── sort_order
└── timestamps

favorites
├── id (PK)
├── user_id (FK → users.id)
├── listing_id (FK → listings.id)
└── timestamps
└── UNIQUE(user_id, listing_id)

conversations
├── id (PK)
├── listing_id (FK → listings.id, nullable)
├── buyer_id (FK → users.id)
├── seller_id (FK → users.id)
├── last_message_at (datetime)
└── timestamps

messages
├── id (PK)
├── conversation_id (FK → conversations.id)
├── sender_id (FK → users.id)
├── content (text)
├── is_read (boolean, default false)
└── timestamps
```

---

## 🎯 Fitur & Halaman

### 1. Halaman Publik (Tanpa Login)

| Halaman | Deskripsi |
|---|---|
| **Home** | Hero + kategori populer + listing terbaru + featured |
| **Search Results** | Grid listing + filter sidebar (kategori, lokasi, harga, kondisi) |
| **Listing Detail** | Galeri gambar, info barang, profil penjual, tombol chat/WA |
| **Category Page** | Semua listing dalam satu kategori dengan sub-kategori |
| **Public Profile** | Lihat profil penjual & semua listing-nya |

### 2. Auth & Profil

| Fitur | Detail |
|---|---|
| Register | Email + password + nama + no telepon |
| Login | Email/password atau Google OAuth |
| Verifikasi Email | Wajib sebelum pasang iklan |
| Edit Profil | Foto, bio, lokasi, ganti password |
| Lupa Password | Reset via email |

### 3. Fitur Utama

#### 📸 Pasang Iklan
- Form multi-step: kategori → detail barang → foto → konfirmasi
- Upload multiple foto (max 10) dengan preview & drag-and-drop
- Crop & compress otomatis (Intervention Image)
- Pilih kondisi barang (baru/like baru/bagus/cukup/rusak)
- Tentukan harga + opsi nego
- Listing aktif selama 30 hari, bisa diperpanjang

#### 🔍 Search & Filter
- Full-text search (Meilisearch) — cepat & typo-tolerant
- Filter: kategori, lokasi, rentang harga, kondisi, urutan (terbaru/termurah/termahal/paling dilihat)
- Autocomplete suggestions

#### 💬 Chat
- Real-time chat via Laravel Reverb (WebSocket)
- Notifikasi pesan baru
- Daftar percakapan
- Fitur: typing indicator, read receipt, share listing link

#### ⭐ Favorit
- Simpan listing favorit
- Halaman khusus "Favorit Saya"

### 4. Admin Panel (Filament)

| Fitur | Detail |
|---|---|
| Manajemen User | Lihat, ban, hapus user |
| Manajemen Listing | Approve, reject, featured, hapus |
| Manajemen Kategori | CRUD kategori & sub-kategori |
| Laporan | Statistik listing, user, views |
| Pengaturan | Site settings, dll |

---

## 🚀 Deployment Plan

### Tahap 1 — Development (Lokal)
```
composer create-project laravel/laravel cashbekas.com
composer require inertiajs/inertia-laravel
npm install react react-dom typescript @inertiajs/react
npm install tailwindcss @headlessui/react @heroicons/react
```

### Tahap 2 — Production (VPS $6/bln)
| Service | Pilihan |
|---|---|
| **VPS** | DigitalOcean $6 / NeoVPS / Hosting lokal |
| **Database** | MySQL/MariaDB di VPS |
| **Search** | Meilisearch (self-hosted di VPS) |
| **Queue** | Database driver (mulai) → Redis (nanti) |
| **WebSocket** | Laravel Reverb (self-hosted) |
| **Storage** | Local (mulai) → S3/MinIO (nanti) |
| **CDN** | Cloudflare (free tier) |

### Estimasi Biaya Bulanan (Awal)
| Item | Biaya |
|---|---|
| VPS DigitalOcean $6 | ~Rp100.000 |
| Domain cashbekas.com | ✅ Sudah punya |
| SMTP (Mailtrap free / Resend) | Rp0 - Rp50.000 |
| Cloudflare (free tier) | Rp0 |
| **Total** | **~Rp100.000 - Rp150.000/bln** |

---

## 📅 Timeline Pengembangan

| Fase | Minggu | Target |
|---|---|---|
| **Fase 1** | 1-2 | Setup Laravel + Inertia + Auth + Kategori + Halaman Publik |
| **Fase 2** | 3-4 | Fitur Pasang Iklan + Upload Gambar + Search Engine |
| **Fase 3** | 5 | Fitur Chat Real-time + Favorit |
| **Fase 4** | 6 | Admin Panel (Filament) + Polish + Deployment |
| **Fase 5** | 7+ | QA, Bug Fixes, Feedback |

---

## 🔧 Aturan Kode & Konvensi

### Backend (Laravel)
- Gunakan **Service Layer** untuk business logic (jangan di controller)
- Validasi via **Form Request**
- Gunakan **Resource/Collection** untuk API response
- Naming: camelCase untuk method, snake_case untuk DB & file
- Semua query berat wajib pakai **chunk/cursor** atau queue

### Frontend (React/TypeScript)
- Strict TypeScript — minimal `any`
- Gunakan **functional components** + hooks
- State management: Inertia shared props + React Context (jika perlu)
- Naming: PascalCase untuk komponen, camelCase untuk fungsi/variabel
- Setiap page component di `Pages/`, reusable di `Components/`

### Git
- `main` — production
- `develop` — development
- `feature/*` — fitur baru
- `fix/*` — bug fixes

---

## 📝 Catatan Tambahan

- SEO: Pastikan setiap halaman listing punya meta tags + Open Graph
- Performance: Lazy load gambar, cache halaman publik, pagination
- Security: Rate limiting, CSRF (built-in Laravel), validasi upload file
- Mobile: Responsive design dari awal, PWA nanti
- Monetasi (future): Iklan premium, featured listing, top-up saldo

---

> **Dibuat:** 27 Mei 2026
> **Tech Stack:** Laravel + Inertia + React + TypeScript + Tailwind CSS
> **Inspirasi:** OLX, Facebook Marketplace, Shopify
