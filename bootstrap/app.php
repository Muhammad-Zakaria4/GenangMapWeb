<?php

use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Auth\Middleware\RedirectIfAuthenticated;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            HandleInertiaRequests::class,
        ]);

        // Pengguna yang sudah login dan membuka /login diarahkan ke dashboard admin,
        // bukan ke Beranda (/), agar alur autentikasi konsisten.
        RedirectIfAuthenticated::redirectUsing(fn () => '/admin');
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
