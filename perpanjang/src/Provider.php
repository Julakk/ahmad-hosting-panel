<?php

declare(strict_types=1);

namespace AhmadHosting\Perpanjang;

use Pterodactyl\Extensions\ExtensionProvider;
use Pterodactyl\Services\Extensions\ExtensionSettingDefinition;
use Pterodactyl\Services\Extensions\ExtensionSettingsDefinition;

class Provider extends ExtensionProvider
{
    public function register(): void {}

    public function boot(): void
    {
        $this->registerSettings(new ExtensionSettingsDefinition($this->settings(), [
            ExtensionSettingDefinition::make('discord_url', 'discord_url', '', ['nullable', 'url:https', 'max:255'])
                ->label('Link invite Discord')
                ->help('Dipakai tombol Perpanjang, contoh: https://discord.gg/xxxx')
                ->normalizeUsing(fn (mixed $value): string => (string) ($value ?? ''))
                ->frontend()
                ->frontendType('string'),
            ExtensionSettingDefinition::make('phpmyadmin_url', 'phpmyadmin_url', '', ['nullable', 'url:https', 'max:255'])
                ->label('Alamat phpMyAdmin')
                ->help('Dipakai tombol di halaman Databases. Kosong = tombol disembunyikan.')
                ->normalizeUsing(fn (mixed $value): string => (string) ($value ?? ''))
                ->frontend()
                ->frontendType('string'),
            ExtensionSettingDefinition::make('warn_days', 'warn_days', 7, ['nullable', 'integer', 'min:1', 'max:60'])
                ->label('Peringatan mulai (hari)')
                ->help('Warna berubah kuning kalau sisa hari sudah segini atau kurang.')
                ->field('number')
                ->normalizeUsing(fn (mixed $value): int => (int) ($value ?? 7))
                ->frontend()
                ->frontendType('number'),
        ]));
    }
}
