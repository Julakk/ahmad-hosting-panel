<?php

use AhmadHosting\Players\Http\Controllers\PlayersController;
use Illuminate\Support\Facades\Route;

// GET /api/client/servers/{server}/extensions/ahmad-players
// Tanpa izin khusus: datanya sama dengan yang terlihat di daftar server SA-MP.
Route::get('/', PlayersController::class)->name('players');
