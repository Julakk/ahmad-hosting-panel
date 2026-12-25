<?php

declare(strict_types=1);

namespace AhmadHosting\Trash\Http\Controllers;

use AhmadHosting\Trash\Bin;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Pterodactyl\Contracts\Files\DeletesFiles;
use Pterodactyl\Contracts\Files\ListsDirectories;
use Pterodactyl\Contracts\Files\RenamesFiles;
use Pterodactyl\Exceptions\Http\Connection\DaemonConnectionException;
use Pterodactyl\Models\Server;

class TrashController
{
    public function index(Request $request, Server $server): JsonResponse
    {
        abort_unless($request->user()->can('file.read', $server), 403);

        $items = $this->items($server);
        $limit = (int) (microtime(true) * 1000) - Bin::DAYS * 86_400_000;
        $expired = array_values(array_filter($items, fn (array $i): bool => $i['deleted'] !== null && $i['deleted'] < $limit));

        if ($expired !== []) {
            app(DeletesFiles::class)->delete($server, '/' . Bin::DIR, array_column($expired, 'name'));
            $items = array_values(array_filter($items, fn (array $i): bool => !in_array($i, $expired, true)));
        }

        usort($items, fn (array $a, array $b): int => $b['deleted'] <=> $a['deleted']);

        return new JsonResponse(['days' => Bin::DAYS, 'items' => $items]);
    }

    public function restore(Request $request, Server $server): JsonResponse
    {
        abort_unless($request->user()->can('file.update', $server), 403);
        $name = $request->validate(['name' => ['required', 'string']])['name'];
        $item = collect($this->items($server))->firstWhere('name', $name);
        abort_if($item === null || $item['original'] === '', 404);

        // Jangan menimpa file yang sudah ada di tempat asalnya.
        $folder = dirname($item['original']);
        $taken = collect($this->list($server, $folder === '.' ? '/' : '/' . $folder))->contains('name', basename($item['original']));
        if ($taken) {
            return new JsonResponse(['message' => 'Sudah ada file dengan nama itu di tempat asalnya.'], 409);
        }

        app(RenamesFiles::class)->rename($server, '/', [['from' => Bin::DIR . '/' . $item['name'], 'to' => $item['original']]]);

        return new JsonResponse(['restored' => $item['original']]);
    }

    public function destroy(Request $request, Server $server): JsonResponse
    {
        abort_unless($request->user()->can('file.delete', $server), 403);
        $names = $request->validate(['names' => ['required', 'array', 'min:1'], 'names.*' => ['required', 'string']])['names'];

        // Hanya nama yang memang ada di Trash, jadi tidak bisa dipakai menghapus file lain.
        $valid = array_values(array_intersect($names, array_column($this->items($server), 'name')));
        if ($valid !== []) {
            app(DeletesFiles::class)->delete($server, '/' . Bin::DIR, $valid);
        }

        return new JsonResponse(['deleted' => count($valid)]);
    }

    private function items(Server $server): array
    {
        return array_map(fn (array $entry): array => [
            'name' => $entry['name'],
            'folder' => !($entry['file'] ?? true),
            'size' => $entry['size'] ?? 0,
            ...Bin::parse($entry['name']),
        ], $this->list($server, '/' . Bin::DIR));
    }

    private function list(Server $server, string $directory): array
    {
        try {
            return app(ListsDirectories::class)->list($server, $directory);
        } catch (DaemonConnectionException $exception) {
            // 404 = folder belum ada. Error lain diteruskan supaya tidak tampil "kosong" palsu.
            if ($exception->getStatusCode() === 404) {
                return [];
            }

            throw $exception;
        }
    }
}
