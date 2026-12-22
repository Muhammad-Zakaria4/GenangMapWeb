<?php

namespace Tests\Feature;

use App\Models\AreaGenangan;
use App\Models\Genangan;
use App\Models\Kecamatan;
use App\Models\TindakLanjut;
use App\Models\User;
use Carbon\Carbon;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class GenanganTest extends TestCase
{
    use RefreshDatabase;

    private function buatKecamatan(): Kecamatan
    {
        return Kecamatan::query()->create(['nama' => 'Banjarmasin Tengah']);
    }

    public function test_admin_csrf_refresh_endpoint_returns_a_private_uncached_session_token(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = User::query()->where('email', env('ADMIN_EMAIL'))->firstOrFail();

        $this->actingAs($admin)
            ->getJson('/admin/api/csrf-token')
            ->assertOk()
            ->assertJsonStructure(['token'])
            ->assertHeader('Cache-Control', 'no-store, private');

        $this->app['auth']->guard()->logout();
        $this->getJson('/admin/api/csrf-token')->assertUnauthorized();
    }

    public function test_admin_can_update_polygon_name_information_and_geometry_via_put(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = User::query()->where('email', env('ADMIN_EMAIL'))->firstOrFail();
        $kecamatan = Kecamatan::query()->firstOrFail();
        $area = AreaGenangan::query()->create([
            'nama_area' => 'Area awal',
            'kecamatan_id' => $kecamatan->id,
            'tingkat' => 'ringan',
            'tinggi_cm' => 15,
            'status' => 'aktif',
            'keterangan' => 'Keterangan awal',
            'geometry' => [
                'type' => 'Polygon',
                'coordinates' => [[
                    [114.5, -3.3],
                    [114.51, -3.3],
                    [114.51, -3.31],
                    [114.5, -3.3],
                ]],
            ],
        ]);
        $updatedGeometry = [
            'type' => 'Polygon',
            'coordinates' => [[
                [114.5, -3.3],
                [114.52, -3.3],
                [114.52, -3.31],
                [114.5, -3.3],
            ]],
        ];

        $this->actingAs($admin)
            ->putJson("/admin/api/area-genangan/{$area->id}", [
                'nama_area' => 'Area diperbarui',
                'kecamatan_id' => $kecamatan->id,
                'tingkat' => 'sedang',
                'tinggi_cm' => 45,
                'status' => 'aktif',
                'keterangan' => 'Informasi terbaru',
                'geometry' => $updatedGeometry,
            ])
            ->assertOk()
            ->assertJsonPath('feature.properties.nama_area', 'Area diperbarui')
            ->assertJsonPath('feature.properties.keterangan', 'Informasi terbaru');

        $this->assertSame('Area diperbarui', $area->fresh()->nama_area);
        $this->assertSame($updatedGeometry, $area->fresh()->geometry);
        $this->assertSame('sedang', $area->fresh()->tingkat);
        $this->assertSame(45, $area->fresh()->tinggi_cm);

        $this->actingAs($admin)
            ->putJson("/admin/api/area-genangan/{$area->id}", [
                'nama_area' => 'Area diperbarui lagi',
                'kecamatan_id' => $kecamatan->id,
                'tingkat' => 'berat',
                'tinggi_cm' => 80,
                'status' => 'aktif',
                'keterangan' => 'Perubahan kedua',
                'geometry' => $updatedGeometry,
            ])
            ->assertOk()
            ->assertJsonPath('feature.properties.nama_area', 'Area diperbarui lagi');

        $this->assertSame('Area diperbarui lagi', $area->fresh()->nama_area);
        $this->assertSame('berat', $area->fresh()->tingkat);
    }

    public function test_perhitungan_tingkat_otomatis_termasuk_batas_30_dan_70(): void
    {
        $kecamatan = $this->buatKecamatan();

        $kasus = [
            [null, null],
            [0, 'ringan'],
            [29, 'ringan'],
            [30, 'sedang'],
            [50, 'sedang'],
            [70, 'sedang'],
            [71, 'berat'],
        ];

        foreach ($kasus as $index => [$tinggiCm, $expectedTingkat]) {
            $genangan = Genangan::query()->create([
                'nama_lokasi' => "Lokasi Uji {$index}",
                'kecamatan_id' => $kecamatan->id,
                'lat' => -3.3195,
                'lng' => 114.5903,
                'tinggi_cm' => $tinggiCm,
                'deskripsi' => 'Uji perhitungan tingkat otomatis.',
                'status' => $tinggiCm === null ? 'menunggu' : 'terverifikasi',
                'sumber' => 'warga',
            ]);

            $this->assertSame(
                $expectedTingkat,
                $genangan->tingkat,
                "Gagal untuk tinggi_cm=" . var_export($tinggiCm, true)
            );
        }
    }

    public function test_perhitungan_tingkat_diperbarui_saat_tinggi_cm_diubah(): void
    {
        $kecamatan = $this->buatKecamatan();

        $genangan = Genangan::query()->create([
            'nama_lokasi' => 'Jl. Lambung Mangkurat',
            'kecamatan_id' => $kecamatan->id,
            'lat' => -3.3204,
            'lng' => 114.5902,
            'tinggi_cm' => null,
            'deskripsi' => 'Laporan awal warga.',
            'status' => 'menunggu',
            'sumber' => 'warga',
        ]);

        $this->assertNull($genangan->tingkat);

        $genangan->update(['tinggi_cm' => 30, 'status' => 'terverifikasi']);
        $this->assertSame('sedang', $genangan->fresh()->tingkat);

        $genangan->update(['tinggi_cm' => 71]);
        $this->assertSame('berat', $genangan->fresh()->tingkat);

        $genangan->update(['tinggi_cm' => 29]);
        $this->assertSame('ringan', $genangan->fresh()->tingkat);
    }

    public function test_kode_otomatis_urut_per_hari_dan_scope_aktif(): void
    {
        Carbon::setTestNow(Carbon::create(2026, 12, 20, 9, 0, 0, 'Asia/Makassar'));

        $kecamatan = $this->buatKecamatan();

        $aktif = Genangan::query()->create([
            'nama_lokasi' => 'Jl. Sudirman',
            'kecamatan_id' => $kecamatan->id,
            'lat' => -3.3182,
            'lng' => 114.5914,
            'tinggi_cm' => 25,
            'deskripsi' => 'Genangan ringan.',
            'status' => 'terverifikasi',
            'sumber' => 'admin',
        ]);

        $menunggu = Genangan::query()->create([
            'nama_lokasi' => 'Jl. Pangeran Samudera',
            'kecamatan_id' => $kecamatan->id,
            'lat' => -3.3189,
            'lng' => 114.5879,
            'tinggi_cm' => null,
            'deskripsi' => 'Menunggu verifikasi.',
            'status' => 'menunggu',
            'sumber' => 'warga',
        ]);

        $selesai = Genangan::query()->create([
            'nama_lokasi' => 'Jl. Cempaka',
            'kecamatan_id' => $kecamatan->id,
            'lat' => -3.3176,
            'lng' => 114.5854,
            'tinggi_cm' => 15,
            'deskripsi' => 'Sudah surut.',
            'status' => 'selesai',
            'sumber' => 'admin',
        ]);

        $this->assertSame('GM-261220-001', $aktif->kode);
        $this->assertSame('GM-261220-002', $menunggu->kode);
        $this->assertSame('GM-261220-003', $selesai->kode);

        $daftarAktif = Genangan::query()->aktif()->pluck('id')->all();
        $this->assertSame([$aktif->id], $daftarAktif);

        $aktif->updated_at = Carbon::now('Asia/Makassar')->subMinutes(15);
        $this->assertStringContainsString('lalu', $aktif->waktu_relatif);

        Carbon::setTestNow();
    }

    public function test_seeder_menghasilkan_jumlah_data_sesuai_design(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->assertSame(5, Kecamatan::query()->count());
        $this->assertSame(1, User::query()->where('email', env('ADMIN_EMAIL'))->count());

        $this->assertSame(14, Genangan::query()->aktif()->count());
        $this->assertSame(5, Genangan::query()->aktif()->where('tingkat', 'berat')->count());
        $this->assertSame(6, Genangan::query()->aktif()->where('tingkat', 'sedang')->count());
        $this->assertSame(3, Genangan::query()->aktif()->where('tingkat', 'ringan')->count());
        $this->assertSame(1, Genangan::query()->where('status', 'selesai')->count());

        $this->assertSame(
            2,
            Genangan::query()->where('status', 'menunggu')->where('sumber', 'warga')->count()
        );
    }

    public function test_endpoint_api_genangan_hanya_mengembalikan_titik_terverifikasi(): void
    {
        $kecamatan = $this->buatKecamatan();

        Genangan::query()->create([
            'nama_lokasi' => 'Jl. Terverifikasi',
            'kecamatan_id' => $kecamatan->id,
            'lat' => -3.3195,
            'lng' => 114.5903,
            'tinggi_cm' => 45,
            'deskripsi' => 'Titik aktif terverifikasi.',
            'status' => 'terverifikasi',
            'sumber' => 'admin',
        ]);

        Genangan::query()->create([
            'nama_lokasi' => 'Jl. Menunggu',
            'kecamatan_id' => $kecamatan->id,
            'lat' => -3.3201,
            'lng' => 114.5910,
            'tinggi_cm' => null,
            'deskripsi' => 'Belum diverifikasi.',
            'status' => 'menunggu',
            'sumber' => 'warga',
        ]);

        $response = $this->getJson('/api/genangan');

        $response->assertOk()
            ->assertJsonPath('type', 'FeatureCollection')
            ->assertJsonCount(1, 'features')
            ->assertJsonPath('features.0.properties.nama_lokasi', 'Jl. Terverifikasi')
            ->assertJsonPath('features.0.properties.tingkat', 'sedang');
    }

    public function test_halaman_beranda_menampilkan_statistik_dan_laporan_terbaru(): void
    {
        $this->seed(DatabaseSeeder::class);

        $response = $this->get('/');

        $response->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Beranda')
                ->where('stats.aktif', 14)
                ->where('stats.berat', 5)
                ->where('stats.sedang', 6)
                ->where('stats.ringan', 3)
                ->has('mapItems', 14)
                ->has('latestReport.deskripsi')
                ->where('latestUpdateWita', fn ($val) => str_contains((string) $val, 'WITA'))
            );
    }

    public function test_halaman_peta_mengirim_kecamatan_dan_focus_id(): void
    {
        $this->seed(DatabaseSeeder::class);

        $response = $this->get('/peta?id=5');

        $response->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Peta')
                ->has('kecamatanList', 5)
                ->where('focusId', 5)
            );
    }

    public function test_halaman_daftar_genangan_mendukung_filter_dan_paginasi_server(): void
    {
        $this->seed(DatabaseSeeder::class);

        // Mode awal sesuai Frame B: 6 kartu
        $this->get('/daftar-genangan')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('DaftarGenangan')
                ->has('items.data', 6)
                ->where('items.total', 14)
                ->has('kecamatanList', 5)
            );

        // Filter tingkat berat + mode penuh (maksimal 5 data berat)
        $this->get('/daftar-genangan?tingkat=berat&semua=1')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('DaftarGenangan')
                ->has('items.data', 5)
                ->where('items.total', 5)
                ->where('filters.tingkat', 'berat')
            );

        // Pencarian nama jalan
        $this->get('/daftar-genangan?q=Sudirman')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('DaftarGenangan')
                ->where('items.total', 1)
                ->where('items.data.0.nama_lokasi', 'Jl. Jenderal Sudirman')
            );
    }

    public function test_laporan_warga_tersimpan_dengan_foto_dan_status_menunggu(): void
    {
        $this->seed(DatabaseSeeder::class);
        Storage::fake('public');

        $this->get('/laporkan')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Laporkan'));

        $foto = UploadedFile::fake()->image('banjir.jpg', 640, 480);

        $response = $this->post('/laporkan', [
            'nama_lokasi' => 'Jl. Pramuka Simpang Tiga',
            'lat' => -3.3340,
            'lng' => 114.6200,
            'foto' => $foto,
            'deskripsi' => 'Air menggenang setinggi mata kaki di pertigaan.',
            'website' => '',
        ]);

        $response->assertRedirect()
            ->assertSessionHas('success')
            ->assertSessionHas('kode');

        $laporan = Genangan::query()
            ->where('nama_lokasi', 'Jl. Pramuka Simpang Tiga')
            ->firstOrFail();

        $this->assertSame('menunggu', $laporan->status);
        $this->assertSame('warga', $laporan->sumber);
        $this->assertNull($laporan->tinggi_cm);
        $this->assertNull($laporan->tingkat);
        $this->assertNotNull($laporan->foto_path);
        Storage::disk('public')->assertExists($laporan->foto_path);
    }

    public function test_validasi_laporan_warga_menolak_koordinat_luar_banjarmasin_dan_honeypot(): void
    {
        $this->seed(DatabaseSeeder::class);
        Storage::fake('public');

        $response = $this->post('/laporkan', [
            'nama_lokasi' => 'Lokasi Luar Kota',
            'lat' => -6.2000,
            'lng' => 106.8166,
            'foto' => UploadedFile::fake()->create('dokumen.pdf', 100, 'application/pdf'),
            'deskripsi' => str_repeat('a', 301),
            'website' => 'https://spam.example.com',
        ]);

        $response->assertSessionHasErrors([
            'lat',
            'lng',
            'foto',
            'deskripsi',
            'website',
        ]);
    }

    public function test_halaman_statis_edukasi_dan_aplikasi_dapat_diakses(): void
    {
        $this->get('/edukasi')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Edukasi'));

        $this->get('/aplikasi')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Aplikasi'));
    }

    public function test_rute_admin_dilindungi_auth_dan_login_logout_berfungsi(): void
    {
        $this->seed(DatabaseSeeder::class);

        // Tamu diarahkan ke /login untuk semua rute /admin
        $this->get('/admin/peta')->assertRedirect('/login');
        $this->get('/admin/verifikasi')->assertRedirect('/login');
        $this->get('/admin/tindak-lanjut')->assertRedirect('/login');
        $this->get('/admin/statistik')->assertRedirect('/login');
        $this->get('/admin/pengaturan')->assertRedirect('/login');
        $this->get('/admin')->assertRedirect('/login');
        $this->post('/logout')->assertRedirect('/login');

        // Halaman login tampil
        $this->get('/login')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Auth/Login'));

        // Login gagal jika kata sandi salah
        $this->post('/login', [
            'email' => env('ADMIN_EMAIL'),
            'password' => 'salah',
        ])->assertSessionHasErrors('email');
        $this->assertGuest();

        // Login berhasil
        $this->post('/login', [
            'email' => env('ADMIN_EMAIL'),
            'password' => env('ADMIN_PASSWORD'),
        ])->assertRedirect('/admin');
        $this->assertAuthenticated();

        // Semua 6 rute admin dapat diakses setelah login
        $this->get('/admin')->assertOk()->assertInertia(fn ($p) => $p->component('Admin/Dashboard'));
        $this->get('/admin/peta')->assertOk()->assertInertia(fn ($p) => $p->component('Admin/Peta'));
        $this->get('/admin/verifikasi')->assertOk()->assertInertia(fn ($p) => $p->component('Admin/Verifikasi'));
        $this->get('/admin/tindak-lanjut')->assertOk()->assertInertia(fn ($p) => $p->component('Admin/TindakLanjut'));
        $this->get('/admin/statistik')->assertOk()->assertInertia(fn ($p) => $p->component('Admin/Statistik'));
        $this->get('/admin/pengaturan')->assertOk()->assertInertia(fn ($p) => $p->component('Admin/Pengaturan'));

        // Logout POST mengakhiri sesi
        $this->post('/logout')->assertRedirect('/');
        $this->assertGuest();
    }

    public function test_halaman_login_terbuka_untuk_tamu_dan_mengarahkan_admin_ke_dashboard(): void
    {
        $this->seed(DatabaseSeeder::class);

        // Tamu bebas membuka halaman login tanpa redirect
        $this->get('/login')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Auth/Login'));

        // Kredensial salah tetap menampilkan error tanpa mengubah akun
        $this->post('/login', [
            'email' => env('ADMIN_EMAIL'),
            'password' => 'kata-sandi-salah',
        ])->assertSessionHasErrors('email');
        $this->assertGuest();

        // Login berhasil langsung menuju dashboard admin
        $this->post('/login', [
            'email' => env('ADMIN_EMAIL'),
            'password' => env('ADMIN_PASSWORD'),
        ])->assertRedirect('/admin');
        $this->assertAuthenticated();

        $this->get('/admin')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Admin/Dashboard'));

        // Buka /login saat sudah login -> dashboard, bukan Beranda
        $this->get('/login')->assertRedirect('/admin');

        // Setelah logout, /login dapat dibuka kembali
        $this->post('/logout')->assertRedirect('/');
        $this->assertGuest();
        $this->get('/login')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Auth/Login'));
    }

    public function test_halaman_komponen_admin_hanya_untuk_admin_login(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = User::query()->where('email', env('ADMIN_EMAIL'))->firstOrFail();

        $this->get('/_komponen-admin')->assertRedirect('/login');

        $this->actingAs($admin)
            ->get('/_komponen-admin')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Admin/KomponenAdmin'));
    }

    public function test_dashboard_admin_menampilkan_statistik_grafik_prioritas_dan_aktivitas(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = User::query()->where('email', env('ADMIN_EMAIL'))->firstOrFail();

        $this->actingAs($admin)
            ->get('/admin')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Dashboard')
                ->where('stats.total.value', 17)
                ->where('stats.menunggu.value', 2)
                ->where('stats.tindakLanjut.value', 14)
                ->where('stats.selesai.value', 1)
                ->where('rentang', '7hari')
                ->has('chartData', 7)
                ->has('prioritasItems', 2)
                ->has('aktivitasTerbaru', 5)
            );

        $this->actingAs($admin)
            ->get('/admin?rentang=30hari')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('rentang', '30hari')
                ->has('chartData', 30)
            );

        $this->actingAs($admin)
            ->get('/admin?rentang=12bulan')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('rentang', '12bulan')
                ->has('chartData', 12)
            );
    }

    public function test_peta_admin_dan_endpoint_geojson_berisi_semua_titik(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = User::query()->where('email', env('ADMIN_EMAIL'))->firstOrFail();

        $this->get('/admin/api/genangan')->assertRedirect('/login');

        $this->actingAs($admin)
            ->get('/admin/peta')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Peta')
                ->has('kecamatanList', 5)
            );

        $this->actingAs($admin)
            ->getJson('/admin/api/genangan')
            ->assertOk()
            ->assertJsonPath('type', 'FeatureCollection')
            ->assertJsonCount(17, 'features');
    }

    public function test_verifikasi_laporan_menampilkan_daftar_menyetujui_dan_menolak(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = User::query()->where('email', env('ADMIN_EMAIL'))->firstOrFail();

        $laporan = Genangan::query()->where('status', 'menunggu')->orderBy('id')->get();
        $this->assertCount(2, $laporan);

        $pertama = $laporan[0];
        $kedua = $laporan[1];

        // Belum dipilih -> selectedReport null
        $this->actingAs($admin)
            ->get('/admin/verifikasi')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Verifikasi')
                ->where('pendingTotal', 2)
                ->where('selectedReport', null)
                ->has('items.data', 2)
            );

        // Dipilih lewat ?laporan=ID
        $this->actingAs($admin)
            ->get("/admin/verifikasi?laporan={$pertama->id}")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('selectedReport.id', $pertama->id)
            );

        // Validasi setujui wajib tinggi_cm dan prioritas
        $this->actingAs($admin)
            ->post("/admin/verifikasi/{$pertama->id}/setujui", [])
            ->assertSessionHasErrors(['tinggi_cm', 'prioritas']);

        // Setujui laporan pertama
        $this->actingAs($admin)
            ->post("/admin/verifikasi/{$pertama->id}/setujui", [
                'tinggi_cm' => 75,
                'prioritas' => 'tinggi',
                'catatan_admin' => 'Tim segera meluncur.',
            ])
            ->assertRedirect('/admin/verifikasi');

        $pertama->refresh();
        $this->assertSame('terverifikasi', $pertama->status);
        $this->assertSame('berat', $pertama->tingkat);
        $this->assertSame('tinggi', $pertama->prioritas);
        $this->assertSame($admin->id, $pertama->verified_by);
        $this->assertNotNull($pertama->verified_at);
        $this->assertDatabaseHas('riwayat_status', [
            'genangan_id' => $pertama->id,
            'status' => 'diverifikasi',
        ]);

        // Tolak laporan kedua (catatan opsional)
        $this->actingAs($admin)
            ->post("/admin/verifikasi/{$kedua->id}/tolak", [
                'catatan_admin' => null,
            ])
            ->assertRedirect('/admin/verifikasi');

        $kedua->refresh();
        $this->assertSame('ditolak', $kedua->status);
        $this->assertDatabaseHas('riwayat_status', [
            'genangan_id' => $kedua->id,
            'status' => 'ditolak',
        ]);
    }

    public function test_prioritas_dashboard_hanya_memuat_laporan_menunggu_dan_memilih_berdasarkan_id(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = User::query()->where('email', env('ADMIN_EMAIL'))->firstOrFail();
        $expectedIds = Genangan::query()
            ->where('status', 'menunggu')
            ->orderByDesc('tinggi_cm')
            ->latest('updated_at')
            ->take(3)
            ->pluck('id')
            ->all();

        $this->actingAs($admin)
            ->get('/admin')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Dashboard')
                ->where('prioritasItems', fn ($items) => collect($items)->pluck('id')->all() === $expectedIds)
            );

        $selectedId = $expectedIds[0];
        $this->actingAs($admin)
            ->get("/admin/verifikasi?laporan={$selectedId}")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('selectedReport.id', $selectedId)
                ->where('selectedReportState', null)
                ->where('items.data.0.id', $selectedId)
            );
    }

    public function test_verifikasi_menjelaskan_laporan_prioritas_yang_sudah_diproses_atau_tidak_ditemukan(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = User::query()->where('email', env('ADMIN_EMAIL'))->firstOrFail();
        $processed = Genangan::query()->where('status', 'terverifikasi')->firstOrFail();

        $this->actingAs($admin)
            ->get("/admin/verifikasi?laporan={$processed->id}")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('selectedReport', null)
                ->where('selectedReportState.status', 'terverifikasi')
                ->where('selectedReportState.statusLabel', 'Terverifikasi')
            );

        $this->actingAs($admin)
            ->get('/admin/verifikasi?laporan=999999')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('selectedReport', null)
                ->where('selectedReportState.status', 'tidak_ditemukan')
            );
    }

    public function test_admin_dapat_input_ubah_dan_hapus_laporan_manual_dengan_validasi_koordinat(): void
    {
        $this->seed(DatabaseSeeder::class);
        Storage::fake('public');

        $admin = User::query()->where('email', env('ADMIN_EMAIL'))->firstOrFail();
        $kecamatan = Kecamatan::query()->firstOrFail();

        // Akses tanpa login ditolak
        $this->get('/admin/laporan/tambah')->assertRedirect('/login');
        $this->post('/admin/laporan', [])->assertRedirect('/login');

        // Validasi koordinat di luar Banjarmasin ditolak
        $this->actingAs($admin)
            ->post('/admin/laporan', [
                'nama_pelapor' => 'Budi Santoso',
                'nama_lokasi' => 'Jl. Luar Kota',
                'kecamatan_id' => $kecamatan->id,
                'koordinat' => '-6.2000, 106.8166',
                'waktu_laporan' => '2026-12-20T09:00',
                'deskripsi' => 'Uji koordinat.',
            ])
            ->assertSessionHasErrors('koordinat');

        // Simpan laporan manual dengan 2 foto
        $foto1 = UploadedFile::fake()->image('foto1.jpg', 800, 600);
        $foto2 = UploadedFile::fake()->image('foto2.png', 800, 600);

        $this->actingAs($admin)
            ->post('/admin/laporan', [
                'nama_pelapor' => 'Budi Santoso',
                'kontak_pelapor' => '08123456789',
                'nama_lokasi' => 'Jl. Lambung Mangkurat No. 10',
                'kecamatan_id' => $kecamatan->id,
                'koordinat' => '-3.3195, 114.5903',
                'waktu_laporan' => '2026-12-20T09:15',
                'tinggi_cm' => 55,
                'prioritas' => 'sedang',
                'foto' => [$foto1, $foto2],
                'deskripsi' => 'Laporan diterima lewat telepon posko.',
            ])
            ->assertRedirect('/admin/verifikasi');

        $manual = Genangan::query()
            ->where('nama_lokasi', 'Jl. Lambung Mangkurat No. 10')
            ->firstOrFail();

        $this->assertSame('manual', $manual->metode_laporan);
        $this->assertSame('menunggu', $manual->status);
        $this->assertSame('sedang', $manual->tingkat);
        $this->assertCount(2, $manual->foto_paths);
        Storage::disk('public')->assertExists($manual->foto_paths[0]);
        Storage::disk('public')->assertExists($manual->foto_paths[1]);

        // Ubah laporan
        $this->actingAs($admin)
            ->get("/admin/laporan/{$manual->id}/ubah")
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Admin/FormLaporan'));

        $this->actingAs($admin)
            ->put("/admin/laporan/{$manual->id}", [
                'nama_pelapor' => 'Budi Santoso',
                'kontak_pelapor' => '08123456789',
                'nama_lokasi' => 'Jl. Lambung Mangkurat No. 10 (Revisi)',
                'kecamatan_id' => $kecamatan->id,
                'koordinat' => '-3.3195, 114.5903',
                'waktu_laporan' => '2026-12-20T09:30',
                'tinggi_cm' => 80,
                'prioritas' => 'tinggi',
                'existing_fotos' => [$manual->foto_paths[0]],
                'deskripsi' => 'Ketinggian air naik menjadi 80 cm.',
            ])
            ->assertRedirect("/admin/verifikasi?laporan={$manual->id}");

        $manual->refresh();
        $this->assertSame('berat', $manual->tingkat);
        $this->assertCount(1, $manual->foto_paths);

        // Hapus laporan beserta fotonya dari storage
        $sisaFoto = $manual->foto_paths[0];
        $this->actingAs($admin)
            ->delete("/admin/laporan/{$manual->id}")
            ->assertRedirect('/admin/verifikasi');

        $this->assertDatabaseMissing('genangan', ['id' => $manual->id]);
        Storage::disk('public')->assertMissing($sisaFoto);
    }

    public function test_tindak_lanjut_daftar_detail_tandai_selesai_dan_hapus(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = User::query()->where('email', env('ADMIN_EMAIL'))->firstOrFail();

        // Daftar default 5 per halaman dari total 6 seeded
        $this->actingAs($admin)
            ->get('/admin/tindak-lanjut')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/TindakLanjut')
                ->where('stats.total', 6)
                ->where('stats.dalamTindakLanjut', 2)
                ->where('stats.monitoring', 2)
                ->where('stats.selesai', 1)
                ->has('items.data', 5)
                ->where('items.total', 6)
            );

        // Filter prioritas tinggi
        $this->actingAs($admin)
            ->get('/admin/tindak-lanjut?prioritas=tinggi')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('items.total', 3)
            );

        // Detail tindak lanjut yang belum selesai -> tampil "Belum selesai" di linimasa
        $aktif = TindakLanjut::query()->where('status', 'dalam-tindak-lanjut')->firstOrFail();
        $this->actingAs($admin)
            ->get("/admin/tindak-lanjut/{$aktif->id}")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/DetailTindakLanjut')
                ->where('tindakLanjut.id', $aktif->id)
                ->where('laporan.metode_laporan', 'Online')
                ->where('laporan.aplikasi', 'Situs Web')
                ->where('riwayat', fn ($list) => collect($list)->contains('time', 'Belum selesai'))
            );

        // Tandai selesai -> ubah status tindak lanjut, laporan, dan tulis riwayat_status
        $this->actingAs($admin)
            ->post("/admin/tindak-lanjut/{$aktif->id}/selesai")
            ->assertRedirect("/admin/tindak-lanjut/{$aktif->id}");

        $aktif->refresh();
        $this->assertSame('selesai', $aktif->status);
        $this->assertSame('selesai', $aktif->genangan->status);
        $this->assertDatabaseHas('riwayat_status', [
            'genangan_id' => $aktif->genangan_id,
            'status' => 'selesai',
        ]);

        // Hapus tindak lanjut
        $this->actingAs($admin)
            ->delete("/admin/tindak-lanjut/{$aktif->id}")
            ->assertRedirect('/admin/tindak-lanjut');

        $this->assertDatabaseMissing('tindak_lanjut', ['id' => $aktif->id]);
    }

    public function test_admin_form_tindak_lanjut_tambah_ubah_hapus_dan_satu_laporan_satu_tindak_lanjut(): void
    {
        $this->seed(DatabaseSeeder::class);
        Storage::fake('public');

        $admin = User::query()->where('email', env('ADMIN_EMAIL'))->firstOrFail();

        // Akses tanpa login ditolak
        $this->get('/admin/tindak-lanjut/tambah')->assertRedirect('/login');
        $this->post('/admin/tindak-lanjut', [])->assertRedirect('/login');

        // Ambil satu laporan terverifikasi yang belum punya tindak lanjut
        $targetGenangan = Genangan::query()
            ->where('status', 'terverifikasi')
            ->whereDoesntHave('tindakLanjut')
            ->firstOrFail();

        $this->actingAs($admin)
            ->get('/admin/tindak-lanjut/tambah')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/FormTindakLanjut')
                ->has('masterOptions.penyebab', 1)
                ->has('masterOptions.jenis', 1)
                ->has('masterOptions.instansi', 1)
                ->has('masterOptions.penanggungJawab', 1)
            );

        $foto = UploadedFile::fake()->image('tl1.jpg', 800, 600);

        // Simpan tindak lanjut baru
        $this->actingAs($admin)
            ->post('/admin/tindak-lanjut', [
                'genangan_id' => $targetGenangan->id,
                'penyebab_dugaan' => 'Drainase penuh & curah hujan tinggi',
                'jenis_tindak_lanjut' => 'Pembersihan & Normalisasi Drainase',
                'prioritas' => 'tinggi',
                'penanggung_jawab' => 'Tim 01 Lapangan',
                'instansi' => 'Dinas PUPR Kota Banjarmasin',
                'status' => 'dalam-tindak-lanjut',
                'catatan_admin' => 'Tim mulai pengerukan.',
                'foto' => [$foto],
            ])
            ->assertRedirect('/admin/tindak-lanjut');

        $tl = TindakLanjut::query()->where('genangan_id', $targetGenangan->id)->firstOrFail();
        $this->assertCount(1, $tl->foto_paths);
        Storage::disk('public')->assertExists($tl->foto_paths[0]);
        $this->assertDatabaseHas('riwayat_status', [
            'genangan_id' => $targetGenangan->id,
            'status' => 'proses',
        ]);

        // Satu laporan hanya boleh punya satu tindak lanjut
        $this->actingAs($admin)
            ->post('/admin/tindak-lanjut', [
                'genangan_id' => $targetGenangan->id,
                'penyebab_dugaan' => 'Drainase penuh & curah hujan tinggi',
                'jenis_tindak_lanjut' => 'Pembersihan & Normalisasi Drainase',
                'prioritas' => 'sedang',
                'penanggung_jawab' => 'Tim 01 Lapangan',
                'instansi' => 'Dinas PUPR Kota Banjarmasin',
                'status' => 'monitoring',
            ])
            ->assertSessionHasErrors('genangan_id');

        // Ubah tindak lanjut menjadi monitoring
        $this->actingAs($admin)
            ->get("/admin/tindak-lanjut/{$tl->id}/ubah")
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Admin/FormTindakLanjut'));

        $this->actingAs($admin)
            ->put("/admin/tindak-lanjut/{$tl->id}", [
                'penyebab_dugaan' => 'Drainase penuh & curah hujan tinggi',
                'jenis_tindak_lanjut' => 'Pembersihan & Normalisasi Drainase',
                'prioritas' => 'sedang',
                'penanggung_jawab' => 'Tim 01 Lapangan',
                'instansi' => 'Dinas PUPR Kota Banjarmasin',
                'status' => 'monitoring',
                'catatan_admin' => 'Air mulai surut.',
                'existing_fotos' => $tl->foto_paths,
            ])
            ->assertRedirect("/admin/tindak-lanjut/{$tl->id}");

        $tl->refresh();
        $this->assertSame('monitoring', $tl->status);

        // Hapus tindak lanjut -> foto tindak lanjut terhapus, tetapi laporan genangan tetap ada
        $fotoPath = $tl->foto_paths[0];
        $this->actingAs($admin)
            ->delete("/admin/tindak-lanjut/{$tl->id}")
            ->assertRedirect('/admin/tindak-lanjut');

        $this->assertDatabaseMissing('tindak_lanjut', ['id' => $tl->id]);
        $this->assertDatabaseHas('genangan', ['id' => $targetGenangan->id]);
        Storage::disk('public')->assertMissing($fotoPath);
    }

    public function test_halaman_admin_statistik_dilindungi_auth_dan_mengembalikan_data_database(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = User::query()->where('email', env('ADMIN_EMAIL', 'admin@genangmap.banjarmasin.go.id'))->firstOrFail();

        $this->get('/admin/statistik')->assertRedirect('/login');

        $this->actingAs($admin)
            ->get('/admin/statistik')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Statistik')
                ->has('stats.total.value')
                ->has('stats.menunggu.value')
                ->has('stats.tindakLanjut.value')
                ->has('stats.selesai.value')
                ->has('laporanPerHari', 7)
                ->has('trenTinggi.series', 7)
                ->has('trenTinggi.rataMingguIni')
                ->has('trenTinggi.rataMingguLalu')
                ->has('perKecamatan', 5)
                ->has('distribusi.items', 3)
                ->where('distribusi.periode', 'bulan-ini')
            );
    }

    public function test_halaman_admin_pengaturan_dan_validasi_update_profil(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = User::query()->where('email', env('ADMIN_EMAIL', 'admin@genangmap.banjarmasin.go.id'))->firstOrFail();
        $userLain = User::factory()->create(['email' => 'akun-lain@example.test']);

        $this->get('/admin/pengaturan')->assertRedirect('/login');

        $this->actingAs($admin)
            ->get('/admin/pengaturan')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Pengaturan')
                ->where('profil.email', $admin->email)
            );

        // Validasi menolak email duplikat, format telepon salah, dan kode pos tidak 5 digit
        $this->actingAs($admin)
            ->put('/admin/pengaturan', [
                'name' => 'Admin Uji',
                'email' => $userLain->email,
                'no_telepon' => 'abc',
                'kode_pos' => '123',
            ])
            ->assertSessionHasErrors(['email', 'no_telepon', 'kode_pos']);

        // Update valid tersimpan
        $this->actingAs($admin)
            ->put('/admin/pengaturan', [
                'name' => 'Admin Uji',
                'username' => 'admin.uji',
                'email' => $admin->email,
                'no_telepon' => '0511-0001234',
                'jabatan' => 'Pengelola Data',
                'instansi' => 'Instansi Uji',
                'alamat' => 'Jl. Contoh No. 1',
                'kota' => 'Banjarmasin',
                'kode_pos' => '70111',
                'negara' => 'Indonesia',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('users', [
            'id' => $admin->id,
            'name' => 'Admin Uji',
            'username' => 'admin.uji',
            'no_telepon' => '0511-0001234',
            'kode_pos' => '70111',
        ]);
    }
}
