<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>500 — Server Kelelahan! — CashBekas</title>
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
                <div class="inline-flex items-center justify-center w-32 h-32 bg-gradient-to-br from-red-50 to-red-100 rounded-full">
                    <span class="text-6xl">☕</span>
                </div>
            </div>

            <!-- Error code -->
            <h1 class="text-8xl font-black text-gray-200 mb-4">500</h1>

            <!-- Funny message -->
            <h2 class="text-2xl font-bold text-gray-800 mb-3">
                Server kami lagi error!
            </h2>
            <p class="text-gray-500 text-lg leading-relaxed mb-8">
                Sepertinya kena tumpahan kopi, atau lagi ngambek. ☕😤<br>
                <strong>Tim teknis kami sudah tahu dan sedang buru-buru memperbaiki!</strong>
            </p>

            <div class="bg-white rounded-2xl border border-gray-200 p-6 mb-8">
                <p class="text-sm text-gray-500 italic">
                    "Server kami tuh kayak barang bekas — kadang perlu 
                    diutak-atik dulu biar jalan lagi. Sabar ya, bentar lagi!"
                </p>
            </div>

            <!-- Button -->
            <div class="flex items-center justify-center gap-3">
                <a
                    href="/"
                    class="inline-flex items-center gap-2 px-6 py-3 bg-cyan-700 text-white font-semibold rounded-xl hover:bg-cyan-800 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-cyan-700/20"
                >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Coba Lagi
                </a>
                <a
                    href="/"
                    class="inline-flex items-center gap-2 px-6 py-3 bg-white text-gray-700 font-semibold rounded-xl border border-gray-200 hover:bg-gray-50 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Kembali ke Beranda
                </a>
            </div>
        </div>
    </main>

    @include('errors.partials.footer')
</body>
</html>
