<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Kecamatan extends Model
{
    protected $table = 'kecamatan';

    protected $fillable = [
        'nama',
    ];

    /**
     * Titik genangan yang berada di kecamatan ini.
     */
    public function genangan(): HasMany
    {
        return $this->hasMany(Genangan::class, 'kecamatan_id');
    }
}

