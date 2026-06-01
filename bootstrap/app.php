<?php

use Dotenv\Dotenv;
use Inertia\Inertia;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\HttpException;
use App\Http\Middleware\AdminMiddleware;

// Force-override system-level env vars with .env values
// (Laravel uses createImmutable by default, so system vars take precedence)
if (env('MAIL_MAILER')) {
    // Only override if .env actually has mail config set
    $appEnv = Dotenv::createMutable(dirname(__DIR__));
    $appEnv->load();
}

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->alias([
            'admin' => AdminMiddleware::class,
        ]);

        $middleware->encryptCookies(except: [
            'cashbekas_lokasi',
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*'),
        );

        $exceptions->render(function (HttpException $e, Request $request) {
            if ($request->is('api/*')) {
                return;
            }

            $status = $e->getStatusCode();

            if (in_array($status, [403, 404, 419, 429, 500, 503], true)) {
                if ($request->header('X-Inertia')) {
                    return Inertia::render('Error', [
                        'status' => $status,
                        'auth' => ['user' => $request->user()],
                    ])
                        ->toResponse($request)
                        ->setStatusCode($status);
                }
            }
        });
    })->create();
