<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            KecamatanSeeder::class,
            MasterTindakLanjutSeeder::class,
            AdminSeeder::class,
            GenanganSeeder::class,
            AreaGenanganSeeder::class,
        ]);
    }
}
