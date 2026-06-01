<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">

        <title inertia>{{ config('app.name', 'CashBekas') }}</title>

        <!-- SEO Meta Tags (overridden by Inertia per-page) -->
        <meta name="description" content="Tempat jual beli barang bekas terpercaya di Indonesia." />
        <meta name="keywords" content="jual beli, barang bekas, second hand, marketplace indonesia" />

        <!-- Open Graph -->
        <meta property="og:title" content="{{ config('app.name', 'CashBekas') }}" />
        <meta property="og:description" content="Tempat jual beli barang bekas terpercaya di Indonesia." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="{{ url()->current() }}" />
        <meta property="og:site_name" content="{{ config('app.name', 'CashBekas') }}" />

        <!-- Twitter Card -->
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="{{ config('app.name', 'CashBekas') }}" />
        <meta name="twitter:description" content="Tempat jual beli barang bekas terpercaya di Indonesia." />

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />

        <!-- Analytics / Third-party Scripts -->
        @if(!empty($page['props']['analyticsCode']))
            {!! $page['props']['analyticsCode'] !!}
        @endif

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/Pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
