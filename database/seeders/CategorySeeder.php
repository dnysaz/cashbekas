<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Elektronik',
                'slug' => 'elektronik',
                'icon' => '📱',
                'sort_order' => 0,
                'children' => [
                    ['name' => 'Handphone', 'slug' => 'handphone', 'icon' => '📱', 'sort_order' => 0],
                    ['name' => 'Laptop & Komputer', 'slug' => 'laptop-komputer', 'icon' => '💻', 'sort_order' => 1],
                    ['name' => 'Tablet & iPad', 'slug' => 'tablet-ipad', 'icon' => '📟', 'sort_order' => 2],
                    ['name' => 'Kamera & Drone', 'slug' => 'kamera-drone', 'icon' => '📷', 'sort_order' => 3],
                    ['name' => 'Audio & Speaker', 'slug' => 'audio-speaker', 'icon' => '🔊', 'sort_order' => 4],
                    ['name' => 'TV & Video', 'slug' => 'tv-video', 'icon' => '📺', 'sort_order' => 5],
                    ['name' => 'Game & Konsol', 'slug' => 'game-konsol', 'icon' => '🎮', 'sort_order' => 6],
                    ['name' => 'Smartwatch & Wearable', 'slug' => 'smartwatch-wearable', 'icon' => '⌚', 'sort_order' => 7],
                    ['name' => 'Komponen Komputer', 'slug' => 'komponen-komputer', 'icon' => '🖥️', 'sort_order' => 8],
                    ['name' => 'Aksesoris Elektronik', 'slug' => 'aksesoris-elektronik', 'icon' => '🔌', 'sort_order' => 9],
                ],
            ],
            [
                'name' => 'Kendaraan',
                'slug' => 'kendaraan',
                'icon' => '🚗',
                'sort_order' => 1,
                'children' => [
                    ['name' => 'Mobil', 'slug' => 'mobil', 'icon' => '🚗', 'sort_order' => 0],
                    ['name' => 'Motor', 'slug' => 'motor', 'icon' => '🏍️', 'sort_order' => 1],
                    ['name' => 'Sepeda', 'slug' => 'sepeda', 'icon' => '🚲', 'sort_order' => 2],
                    ['name' => 'Helm & Riding Gear', 'slug' => 'helm-riding-gear', 'icon' => '⛑️', 'sort_order' => 3],
                    ['name' => 'Sparepart Kendaraan', 'slug' => 'sparepart-kendaraan', 'icon' => '🔧', 'sort_order' => 4],
                    ['name' => 'Aksesoris Kendaraan', 'slug' => 'aksesoris-kendaraan', 'icon' => '🔩', 'sort_order' => 5],
                    ['name' => 'Velg & Ban', 'slug' => 'velg-ban', 'icon' => '⚙️', 'sort_order' => 6],
                ],
            ],
            [
                'name' => 'Rumah Tangga',
                'slug' => 'rumah-tangga',
                'icon' => '🏠',
                'sort_order' => 2,
                'children' => [
                    ['name' => 'Furniture', 'slug' => 'furniture', 'icon' => '🪑', 'sort_order' => 0],
                    ['name' => 'Sofa & Kursi', 'slug' => 'sofa-kursi', 'icon' => '🛋️', 'sort_order' => 1],
                    ['name' => 'Meja & Lemari', 'slug' => 'meja-lemari', 'icon' => '🗄️', 'sort_order' => 2],
                    ['name' => 'Kasur & Tempat Tidur', 'slug' => 'kasur-tempat-tidur', 'icon' => '🛏️', 'sort_order' => 3],
                    ['name' => 'Peralatan Dapur', 'slug' => 'peralatan-dapur', 'icon' => '🍳', 'sort_order' => 4],
                    ['name' => 'Elektronik Rumah', 'slug' => 'elektronik-rumah', 'icon' => '🧊', 'sort_order' => 5],
                    ['name' => 'AC & Pendingin', 'slug' => 'ac-pendingin', 'icon' => '❄️', 'sort_order' => 6],
                    ['name' => 'Mesin Cuci', 'slug' => 'mesin-cuci', 'icon' => '🧺', 'sort_order' => 7],
                    ['name' => 'Dekorasi & Interior', 'slug' => 'dekorasi-interior', 'icon' => '🎨', 'sort_order' => 8],
                    ['name' => 'Peralatan Kebersihan', 'slug' => 'peralatan-kebersihan', 'icon' => '🧹', 'sort_order' => 9],
                    ['name' => 'Penerangan & Lampu', 'slug' => 'penerangan-lampu', 'icon' => '💡', 'sort_order' => 10],
                ],
            ],
            [
                'name' => 'Fashion',
                'slug' => 'fashion',
                'icon' => '👕',
                'sort_order' => 3,
                'children' => [
                    ['name' => 'Pria — Atasan', 'slug' => 'pria-atasan', 'icon' => '👔', 'sort_order' => 0],
                    ['name' => 'Pria — Bawahan', 'slug' => 'pria-bawahan', 'icon' => '👖', 'sort_order' => 1],
                    ['name' => 'Pria — Jaket & Outer', 'slug' => 'pria-jaket-outer', 'icon' => '🧥', 'sort_order' => 2],
                    ['name' => 'Wanita — Atasan', 'slug' => 'wanita-atasan', 'icon' => '👚', 'sort_order' => 3],
                    ['name' => 'Wanita — Bawahan', 'slug' => 'wanita-bawahan', 'icon' => '👗', 'sort_order' => 4],
                    ['name' => 'Wanita — Muslimah', 'slug' => 'wanita-muslimah', 'icon' => '🧕', 'sort_order' => 5],
                    ['name' => 'Wanita — Jaket & Outer', 'slug' => 'wanita-jaket-outer', 'icon' => '🧥', 'sort_order' => 6],
                    ['name' => 'Anak — Pakaian', 'slug' => 'anak-pakaian', 'icon' => '👶', 'sort_order' => 7],
                    ['name' => 'Sepatu Pria', 'slug' => 'sepatu-pria', 'icon' => '👞', 'sort_order' => 8],
                    ['name' => 'Sepatu Wanita', 'slug' => 'sepatu-wanita', 'icon' => '👠', 'sort_order' => 9],
                    ['name' => 'Tas Pria', 'slug' => 'tas-pria', 'icon' => '💼', 'sort_order' => 10],
                    ['name' => 'Tas Wanita', 'slug' => 'tas-wanita', 'icon' => '👜', 'sort_order' => 11],
                    ['name' => 'Jam Tangan', 'slug' => 'jam-tangan', 'icon' => '⌚', 'sort_order' => 12],
                    ['name' => 'Perhiasan & Emas', 'slug' => 'perhiasan-emas', 'icon' => '💍', 'sort_order' => 13],
                    ['name' => 'Aksesoris Fashion', 'slug' => 'aksesoris-fashion', 'icon' => '🎀', 'sort_order' => 14],
                ],
            ],
            [
                'name' => 'Bayi & Anak',
                'slug' => 'bayi-anak',
                'icon' => '🧸',
                'sort_order' => 4,
                'children' => [
                    ['name' => 'Pakaian Bayi', 'slug' => 'pakaian-bayi', 'icon' => '👶', 'sort_order' => 0],
                    ['name' => 'Pakaian Anak', 'slug' => 'pakaian-anak', 'icon' => '🧒', 'sort_order' => 1],
                    ['name' => 'Mainan Bayi', 'slug' => 'mainan-bayi', 'icon' => '🧸', 'sort_order' => 2],
                    ['name' => 'Mainan Edukasi', 'slug' => 'mainan-edukasi', 'icon' => '🧩', 'sort_order' => 3],
                    ['name' => 'Perlengkapan Bayi', 'slug' => 'perlengkapan-bayi', 'icon' => '🍼', 'sort_order' => 4],
                    ['name' => 'Stroller & Baby Carrier', 'slug' => 'stroller-baby-carrier', 'icon' => '👶', 'sort_order' => 5],
                    ['name' => 'Kursi & Meja Belajar', 'slug' => 'kursi-meja-belajar', 'icon' => '📚', 'sort_order' => 6],
                    ['name' => 'Buku Anak', 'slug' => 'buku-anak', 'icon' => '📖', 'sort_order' => 7],
                ],
            ],
            [
                'name' => 'Hobi & Olahraga',
                'slug' => 'hobi-olahraga',
                'icon' => '⚽',
                'sort_order' => 5,
                'children' => [
                    ['name' => 'Sepeda & Aksesoris', 'slug' => 'sepeda-aksesoris', 'icon' => '🚲', 'sort_order' => 0],
                    ['name' => 'Olahraga Gym & Fitness', 'slug' => 'olahraga-gym-fitness', 'icon' => '🏋️', 'sort_order' => 1],
                    ['name' => 'Olahraga Air & Renang', 'slug' => 'olahraga-air-renang', 'icon' => '🏊', 'sort_order' => 2],
                    ['name' => 'Olahraga Raket', 'slug' => 'olahraga-raket', 'icon' => '🏸', 'sort_order' => 3],
                    ['name' => 'Olahraga Bola', 'slug' => 'olahraga-bola', 'icon' => '⚽', 'sort_order' => 4],
                    ['name' => 'Camping & Outdoor', 'slug' => 'camping-outdoor', 'icon' => '🏕️', 'sort_order' => 5],
                    ['name' => 'Memancing', 'slug' => 'memancing', 'icon' => '🎣', 'sort_order' => 6],
                    ['name' => 'Buku & Novel', 'slug' => 'buku-novel', 'icon' => '📚', 'sort_order' => 7],
                    ['name' => 'Musik & Alat Musik', 'slug' => 'musik-alat-musik', 'icon' => '🎸', 'sort_order' => 8],
                    ['name' => 'Mainan & Action Figure', 'slug' => 'mainan-action-figure', 'icon' => '🎲', 'sort_order' => 9],
                    ['name' => 'Seni & Kerajinan', 'slug' => 'seni-kerajinan', 'icon' => '🎨', 'sort_order' => 10],
                    ['name' => 'Koleksi & Memorabilia', 'slug' => 'koleksi-memorabilia', 'icon' => '🏆', 'sort_order' => 11],
                ],
            ],
            [
                'name' => 'Koleksi & Antik',
                'slug' => 'koleksi-antik',
                'icon' => '🏺',
                'sort_order' => 6,
                'children' => [
                    ['name' => 'Barang Antik', 'slug' => 'barang-antik', 'icon' => '🏺', 'sort_order' => 0],
                    ['name' => 'Koin & Uang Kuno', 'slug' => 'koin-uang-kuno', 'icon' => '🪙', 'sort_order' => 1],
                    ['name' => 'Prangko & Kartu Pos', 'slug' => 'prangko-kartu-pos', 'icon' => '💌', 'sort_order' => 2],
                    ['name' => 'Karya Seni & Lukisan', 'slug' => 'karya-seni-lukisan', 'icon' => '🖼️', 'sort_order' => 3],
                    ['name' => 'Keramik & Porselen', 'slug' => 'keramik-porselen', 'icon' => '🍶', 'sort_order' => 4],
                    ['name' => 'Vintage & Retro', 'slug' => 'vintage-retro', 'icon' => '📻', 'sort_order' => 5],
                ],
            ],
            [
                'name' => 'Properti',
                'slug' => 'properti',
                'icon' => '🏢',
                'sort_order' => 7,
                'children' => [
                    ['name' => 'Rumah', 'slug' => 'rumah', 'icon' => '🏠', 'sort_order' => 0],
                    ['name' => 'Apartemen', 'slug' => 'apartemen', 'icon' => '🏢', 'sort_order' => 1],
                    ['name' => 'Tanah', 'slug' => 'tanah', 'icon' => '🌳', 'sort_order' => 2],
                    ['name' => 'Ruko & Kantor', 'slug' => 'ruko-kantor', 'icon' => '🏬', 'sort_order' => 3],
                    ['name' => 'Gudang', 'slug' => 'gudang', 'icon' => '🏭', 'sort_order' => 4],
                ],
            ],
            [
                'name' => 'Lainnya',
                'slug' => 'lainnya',
                'icon' => '📦',
                'sort_order' => 8,
                'children' => [
                    ['name' => 'Alat Kesehatan', 'slug' => 'alat-kesehatan', 'icon' => '💊', 'sort_order' => 0],
                    ['name' => 'Peralatan Kantor', 'slug' => 'peralatan-kantor', 'icon' => '📎', 'sort_order' => 1],
                    ['name' => 'Lain-lain', 'slug' => 'lain-lain', 'icon' => '📦', 'sort_order' => 2],
                ],
            ],
        ];

        foreach ($categories as $parentData) {
            $parent = Category::create([
                'name' => $parentData['name'],
                'slug' => $parentData['slug'],
                'icon' => $parentData['icon'],
                'sort_order' => $parentData['sort_order'],
            ]);

            foreach ($parentData['children'] as $childData) {
                Category::create([
                    'name' => $childData['name'],
                    'slug' => $childData['slug'],
                    'icon' => $childData['icon'],
                    'parent_id' => $parent->id,
                    'sort_order' => $childData['sort_order'],
                ]);
            }
        }
    }
}
