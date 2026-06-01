<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>404 — Barangnya Laku Keras! — CashBekas</title>
    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=figtree:400,500,600,700&display=swap" rel="stylesheet" />
    @vite('resources/css/app.css')
</head>
<body class="font-sans antialiased bg-gray-50 min-h-screen flex flex-col">
    @include('errors.partials.navbar')

    <main class="flex-1 flex items-center justify-center pt-16">
        <div class="max-w-lg mx-auto px-4 py-16 text-center">
            <!-- Funny illustration -->
            <div class="mb-8">
                <div class="inline-flex items-center justify-center w-32 h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full">
                    <span class="text-6xl">🔍</span>
                </div>
            </div>

            <!-- Error code -->
            <h1 class="text-8xl font-black text-gray-200 mb-4">404</h1>

            <!-- Funny message -->
            <h2 class="text-2xl font-bold text-gray-800 mb-3">
                Halaman ini seperti barang bekas favoritmu...
            </h2>
            <p class="text-gray-500 text-lg leading-relaxed mb-8">
                <strong>Sudah laku!</strong> Entah memang tidak pernah ada, 
                atau sudah pindah alamat tanpa pamit. 😅
            </p>

            <div class="bg-white rounded-2xl border border-gray-200 p-6 mb-8">
                <p class="text-sm text-gray-500 italic">
                    "Barang yang kamu cari mungkin lagi dipeluk pemilik barunya. 
                    Coba cari barang lain yang lebih beruntung!"
                </p>
            </div>

            <!-- Button -->
            <a
                href="/"
                class="inline-flex items-center gap-2 px-6 py-3 bg-cyan-700 text-white font-semibold rounded-xl hover:bg-cyan-800 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-cyan-700/20"
            >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Kembali ke Beranda
            </a>
        </div>
    </main>

    @include('errors.partials.footer')
</body>
</html>
