<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>419 — Sesinya Habis! — CashBekas</title>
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
                <div class="inline-flex items-center justify-center w-32 h-32 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-full">
                    <span class="text-6xl">⏰</span>
                </div>
            </div>

            <!-- Error code -->
            <h1 class="text-8xl font-black text-gray-200 mb-4">419</h1>

            <!-- Funny message -->
            <h2 class="text-2xl font-bold text-gray-800 mb-3">
                Sesi kamu sudah habis!
            </h2>
            <p class="text-gray-500 text-lg leading-relaxed mb-8">
                Kayak masa garansi barang bekas — <strong>sudah kedaluwarsa!</strong> 😅
                Yuk login ulang biar bisa lanjut belanja.
            </p>

            <div class="bg-white rounded-2xl border border-gray-200 p-6 mb-8">
                <p class="text-sm text-gray-500 italic">
                    "Tenang, keranjang belanja kamu aman kok. 
                    Cuma perlu login ulang biar kami ingat kalau ini kamu."
                </p>
            </div>

            <!-- Buttons -->
            <div class="flex items-center justify-center gap-3">
                <a
                    href="{{ route('login') }}"
                    class="inline-flex items-center gap-2 px-6 py-3 bg-cyan-700 text-white font-semibold rounded-xl hover:bg-cyan-800 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-cyan-700/20"
                >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                    </svg>
                    Login Ulang
                </a>
                <a
                    href="/"
                    class="inline-flex items-center gap-2 px-6 py-3 bg-white text-gray-700 font-semibold rounded-xl border border-gray-200 hover:bg-gray-50 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Ke Beranda
                </a>
            </div>
        </div>
    </main>

    @include('errors.partials.footer')
</body>
</html>
