<?php

declare(strict_types=1);

namespace AhmadHosting\Trash\Actions;

use AhmadHosting\Trash\Bin;
use Pterodactyl\Contracts\Files\CreatesDirectories;
use Pterodactyl\Contracts\Files\DeletesFiles;
use Pterodactyl\Contracts\Files\RenamesFiles;
use Pterodactyl\Models\Server;
use Throwable;

final class MoveToTrash implements DeletesFiles
{
    public function __construct(private readonly DeletesFiles $inner) {}

    public function delete(Server $server, ?string $root, array $files): void
    {
        $moves = [];
        $permanent = [];
        $now = (int) (microtime(true) * 1000);

        foreach (array_values($files) as $i => $file) {
            $path = Bin::clean(($root ?? '/') . '/' . $file);

            // Isi Trash (atau folder Trash itu sendiri) dihapus sungguhan.
            if ($path === '' || $path === Bin::DIR || str_starts_with($path, Bin::DIR . '/')) {
                $permanent[] = $file;

                continue;
            }

            $moves[] = ['from' => $path, 'to' => Bin::DIR . '/' . Bin::name($path, $now + $i)];
        }

        if ($moves !== []) {
            $rename = app(RenamesFiles::class);
            try {
                $rename->rename($server, '/', $moves);
            } catch (Throwable) {
                // Biasanya folder .trash belum ada. Kalau tetap gagal, error diteruskan dan tidak ada yang dihapus.
                try {
                    app(CreatesDirectories::class)->create($server, Bin::DIR, '/');
                } catch (Throwable) {
                }
                $rename->rename($server, '/', $moves);
            }
        }

        if ($permanent !== []) {
            $this->inner->delete($server, $root, $permanent);
        }
    }
}
