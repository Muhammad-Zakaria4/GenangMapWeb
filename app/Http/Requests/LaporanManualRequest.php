<?php

namespace App\Http\Requests;

use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LaporanManualRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'nama_pelapor' => ['required', 'string', 'max:120'],
            'kontak_pelapor' => ['nullable', 'string', 'max:100'],
            'nama_lokasi' => ['required', 'string', 'max:255'],
            'kecamatan_id' => ['required', 'integer', 'exists:kecamatan,id'],
            'koordinat' => [
                'required',
                'string',
                function (string $attribute, mixed $value, Closure $fail) {
                    $parsed = self::parseKoordinat((string) $value);
                    if ($parsed === null) {
                        $fail('Format koordinat harus "lat, lon", contoh: -3.3195, 114.5903.');

                        return;
                    }

                    [$lat, $lng] = $parsed;
                    if ($lat < -3.38 || $lat > -3.26 || $lng < 114.54 || $lng > 114.65) {
                        $fail('Koordinat harus berada di wilayah Kota Banjarmasin (lat -3.38 s.d. -3.26, lon 114.54 s.d. 114.65).');
                    }
                },
            ],
            'waktu_laporan' => ['required', 'date'],
            'tinggi_cm' => ['nullable', 'integer', 'min:0', 'max:500'],
            'prioritas' => ['nullable', Rule::in(['tinggi', 'sedang', 'rendah'])],
            'foto' => ['nullable', 'array', 'max:5'],
            'foto.*' => ['file', 'image', 'mimes:jpg,jpeg,png', 'max:5120'],
            'existing_fotos' => ['nullable', 'array', 'max:5'],
            'existing_fotos.*' => ['string'],
            'deskripsi' => ['required', 'string', 'max:300'],
        ];
    }

    public function messages(): array
    {
        return [
            'nama_pelapor.required' => 'Nama pelapor wajib diisi.',
            'nama_lokasi.required' => 'Lokasi / Jalan wajib diisi.',
            'kecamatan_id.required' => 'Kecamatan wajib dipilih.',
            'koordinat.required' => 'Koordinat wajib diisi.',
            'waktu_laporan.required' => 'Waktu laporan wajib diisi.',
            'tinggi_cm.integer' => 'Tinggi genangan harus berupa angka bulat (cm).',
            'foto.max' => 'Maksimal 5 foto lokasi.',
            'foto.*.image' => 'Semua file harus berupa gambar.',
            'foto.*.mimes' => 'Format foto harus JPG atau PNG.',
            'foto.*.max' => 'Ukuran setiap foto maksimal 5 MB.',
            'deskripsi.required' => 'Deskripsi wajib diisi.',
            'deskripsi.max' => 'Deskripsi maksimal 300 karakter.',
        ];
    }

    /**
     * @return array{0: float, 1: float}|null
     */
    public static function parseKoordinat(string $raw): ?array
    {
        $parts = array_map('trim', explode(',', $raw));
        if (count($parts) !== 2) {
            return null;
        }

        if (! is_numeric($parts[0]) || ! is_numeric($parts[1])) {
            return null;
        }

        return [(float) $parts[0], (float) $parts[1]];
    }
}

