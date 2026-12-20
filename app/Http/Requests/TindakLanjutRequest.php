<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TindakLanjutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        $isUpdate = $this->route('tindakLanjut') !== null;

        $rules = [
            'penyebab_dugaan' => ['required', 'string', 'max:255'],
            'jenis_tindak_lanjut' => ['required', 'string', 'max:255'],
            'prioritas' => ['required', Rule::in(['tinggi', 'sedang', 'rendah'])],
            'penanggung_jawab' => ['required', 'string', 'max:255'],
            'instansi' => ['required', 'string', 'max:255'],
            'status' => ['required', Rule::in(['masuk-prioritas', 'dalam-tindak-lanjut', 'monitoring', 'selesai'])],
            'catatan_admin' => ['nullable', 'string', 'max:300'],
            'foto' => ['nullable', 'array', 'max:5'],
            'foto.*' => ['file', 'image', 'mimes:jpg,jpeg,png', 'max:5120'],
            'existing_fotos' => ['nullable', 'array', 'max:5'],
            'existing_fotos.*' => ['string'],
        ];

        if (! $isUpdate) {
            $rules['genangan_id'] = [
                'required',
                'integer',
                Rule::exists('genangan', 'id')->where('status', 'terverifikasi'),
                Rule::unique('tindak_lanjut', 'genangan_id'),
            ];
        }

        return $rules;
    }

    public function messages(): array
    {
        return [
            'genangan_id.required' => 'Laporan terverifikasi wajib dipilih.',
            'genangan_id.exists' => 'Laporan yang dipilih belum terverifikasi atau tidak ditemukan.',
            'genangan_id.unique' => 'Laporan ini sudah memiliki tindak lanjut.',
            'penyebab_dugaan.required' => 'Penyebab dugaan wajib dipilih.',
            'jenis_tindak_lanjut.required' => 'Jenis tindak lanjut wajib dipilih.',
            'prioritas.required' => 'Prioritas wajib dipilih.',
            'penanggung_jawab.required' => 'Penanggung jawab wajib dipilih.',
            'instansi.required' => 'Instansi wajib dipilih.',
            'status.required' => 'Status tindak lanjut wajib dipilih.',
            'catatan_admin.max' => 'Catatan maksimal 300 karakter.',
            'foto.max' => 'Maksimal 5 foto.',
            'foto.*.image' => 'Semua file harus berupa gambar.',
            'foto.*.mimes' => 'Format foto harus JPG atau PNG.',
            'foto.*.max' => 'Ukuran setiap foto maksimal 5 MB.',
        ];
    }
}

