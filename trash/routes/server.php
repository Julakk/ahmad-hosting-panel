<?php

use AhmadHosting\Trash\Http\Controllers\TrashController;
use Illuminate\Support\Facades\Route;

Route::get('/', [TrashController::class, 'index'])->name('index');
Route::post('/restore', [TrashController::class, 'restore'])->name('restore');
Route::post('/delete', [TrashController::class, 'destroy'])->name('delete');
