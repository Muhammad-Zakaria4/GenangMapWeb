<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreLaporanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nama_lokasi' => ['required', 'string', 'max:255'],
            'lat' => ['required', 'numeric', 'between:-3.38,-3.26'],
            'lng' => ['required', 'numeric', 'between:114.54,114.65'],
            'foto' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png', 'max:5120'],
            'deskripsi' => ['required', 'string', 'max:300'],
            'website' => ['nullable', 'max:0'],
        ];
    }

    public function messages(): array
    {
        return [
            'nama_lokasi.required' => 'Lokasi wajib diisi.',
            'nama_lokasi.max' => 'Lokasi maksimal 255 karakter.',
            'lat.required' => 'Koordinat lintang (Lat) wajib diisi.',
            'lat.numeric' => 'Koordinat lintang harus berupa angka.',
            'lat.between' => 'Koordinat lintang harus berada di wilayah Kota Banjarmasin (-3.38 sampai -3.26).',
            'lng.required' => 'Koordinat bujur (Lon) wajib diisi.',
            'lng.numeric' => 'Koordinat bujur harus berupa angka.',
            'lng.between' => 'Koordinat bujur harus berada di wilayah Kota Banjarmasin (114.54 sampai 114.65).',
            'foto.required' => 'Foto genangan wajib diunggah.',
            'foto.image' => 'File yang diunggah harus berupa gambar.',
            'foto.mimes' => 'Format foto harus JPG atau PNG.',
            'foto.max' => 'Ukuran foto maksimal 5 MB.',
            'deskripsi.required' => 'Deskripsi kejadian wajib diisi.',
            'deskripsi.max' => 'Deskripsi maksimal 300 karakter.',
            'website.max' => 'Pengiriman tidak valid.',
        ];
    }
}

