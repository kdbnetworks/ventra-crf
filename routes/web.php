<?php

use Illuminate\Support\Facades\Route;

// O simulador da CRF: a mesma página do build offline, servida pelo Vite da aplicação.
Route::view('/', 'simulador')->name('simulador');
