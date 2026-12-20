<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateProfilRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PengaturanController extends Controller
{
    public function edit(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('Admin/Pengaturan', [
            'profil' => [
                'name' => $user->name ?? '',
                'username' => $user->username ?? '',
                'email' => $user->email ?? '',
                'no_telepon' => $user->no_telepon ?? '',
                'jabatan' => $user->jabatan ?? '',
                'instansi' => $user->instansi ?? '',
                'alamat' => $user->alamat ?? '',
                'kota' => $user->kota ?? '',
                'kode_pos' => $user->kode_pos ?? '',
                'negara' => $user->negara ?? '',
            ],
        ]);
    }

    public function update(UpdateProfilRequest $request): RedirectResponse
    {
        $user = $request->user();
        $user->update($request->validated());

        return back()->with('success', 'Perubahan profil berhasil disimpan.');
    }
}

