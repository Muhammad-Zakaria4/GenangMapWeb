<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Kecamatan;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PetaController extends Controller
{
    public function index(Request $request): Response
    {
        $kecamatan = Kecamatan::query()
            ->orderBy('nama')
            ->get(['id', 'nama']);

        $focusId = $request->integer('id') ?: null;

        return Inertia::render('Peta', [
            'kecamatanList' => $kecamatan,
            'focusId' => $focusId,
        ]);
    }
}

