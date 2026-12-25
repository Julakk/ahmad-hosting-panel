<?php

declare(strict_types=1);

namespace AhmadHosting\Players\Http\Controllers;

use AhmadHosting\Players\Services\SampQuery;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Pterodactyl\Models\Server;

class PlayersController
{
    public function __invoke(Server $server): JsonResponse
    {
        // Alamat selalu diambil dari allocation server itu sendiri, tidak bisa diisi dari browser.
        $allocation = $server->allocation;
        $host = $allocation->ip === '0.0.0.0' ? $server->node->fqdn : $allocation->ip;

        $data = Cache::remember(
            "ahmad-players:{$server->uuid}:{$host}:{$allocation->port}",
            10,
            fn (): array => (new SampQuery($host, (int) $allocation->port))->info(),
        );

        return new JsonResponse($data);
    }
}
