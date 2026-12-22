<?php

use App\Http\Controllers\Admin\AdminPetaController;
use App\Http\Controllers\Admin\AreaGenanganController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\LaporanController;
use App\Http\Controllers\Admin\PengaturanController;
use App\Http\Controllers\Admin\StatistikController;
use App\Http\Controllers\Admin\TindakLanjutController;
use App\Http\Controllers\Admin\VerifikasiController;
use App\Http\Controllers\Api\AreaGenanganGeoJsonController;
use App\Http\Controllers\Api\GenanganGeoJsonController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Public\BerandaController;
use App\Http\Controllers\Public\DaftarGenanganController;
use App\Http\Controllers\Public\LaporkanController;
use App\Http\Controllers\Public\PetaController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', [BerandaController::class, 'index']);
Route::get('/peta', [PetaController::class, 'index']);
Route::get('/daftar-genangan', [DaftarGenanganController::class, 'index']);
Route::get('/laporkan', [LaporkanController::class, 'create']);
Route::post('/laporkan', [LaporkanController::class, 'store'])->middleware('throttle:5,1');
Route::inertia('/edukasi', 'Edukasi');
Route::inertia('/aplikasi', 'Aplikasi');

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'create'])->name('login');
    Route::post('/login', [AuthController::class, 'store'])->middleware('throttle:10,1');
});

Route::post('/logout', [AuthController::class, 'destroy'])->middleware('auth');

Route::middleware('auth')->prefix('admin')->group(function () {
    Route::get('/', [DashboardController::class, 'index']);
    Route::get('/peta', [AdminPetaController::class, 'index']);
    Route::get('/api/csrf-token', fn () => response()
        ->json(['token' => csrf_token()])
        ->header('Cache-Control', 'no-store, private'));
    Route::get('/api/genangan', [AdminPetaController::class, 'geojson']);
    Route::get('/api/area-genangan', [AreaGenanganController::class, 'index']);
    Route::post('/api/area-genangan', [AreaGenanganController::class, 'store']);
    Route::put('/api/area-genangan/{areaGenangan}', [AreaGenanganController::class, 'update']);
    Route::delete('/api/area-genangan/{areaGenangan}', [AreaGenanganController::class, 'destroy']);
    Route::post('/api/area-genangan/import', [AreaGenanganController::class, 'importGeoJson']);
    Route::get('/verifikasi', [VerifikasiController::class, 'index']);
    Route::post('/verifikasi/{genangan}/setujui', [VerifikasiController::class, 'approve']);
    Route::post('/verifikasi/{genangan}/tolak', [VerifikasiController::class, 'reject']);

    Route::get('/laporan/tambah', [LaporanController::class, 'create']);
    Route::post('/laporan', [LaporanController::class, 'store']);
    Route::get('/laporan/{genangan}/ubah', [LaporanController::class, 'edit']);
    Route::put('/laporan/{genangan}', [LaporanController::class, 'update']);
    Route::delete('/laporan/{genangan}', [LaporanController::class, 'destroy']);
    Route::get('/tindak-lanjut', [TindakLanjutController::class, 'index']);
    Route::get('/tindak-lanjut/tambah', [TindakLanjutController::class, 'create']);
    Route::post('/tindak-lanjut', [TindakLanjutController::class, 'store']);
    Route::get('/tindak-lanjut/{tindakLanjut}', [TindakLanjutController::class, 'show'])->whereNumber('tindakLanjut');
    Route::get('/tindak-lanjut/{tindakLanjut}/ubah', [TindakLanjutController::class, 'edit'])->whereNumber('tindakLanjut');
    Route::put('/tindak-lanjut/{tindakLanjut}', [TindakLanjutController::class, 'update'])->whereNumber('tindakLanjut');
    Route::post('/tindak-lanjut/{tindakLanjut}/selesai', [TindakLanjutController::class, 'complete'])->whereNumber('tindakLanjut');
    Route::delete('/tindak-lanjut/{tindakLanjut}', [TindakLanjutController::class, 'destroy'])->whereNumber('tindakLanjut');
    Route::get('/statistik', [StatistikController::class, 'index']);
    Route::get('/pengaturan', [PengaturanController::class, 'edit']);
    Route::put('/pengaturan', [PengaturanController::class, 'update']);
});

Route::inertia('/_komponen-admin', 'Admin/KomponenAdmin')->middleware('auth');

Route::get('/api/genangan', [GenanganGeoJsonController::class, 'index']);
Route::get('/api/area-genangan', [AreaGenanganGeoJsonController::class, 'index']);

Route::get('/_komponen', function () {
    return Inertia::render('Komponen');
});
