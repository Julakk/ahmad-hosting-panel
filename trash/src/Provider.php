<?php

declare(strict_types=1);

namespace AhmadHosting\Trash;

use AhmadHosting\Trash\Actions\MoveToTrash;
use Pterodactyl\Contracts\Files\DeletesFiles;
use Pterodactyl\Extensions\ExtensionProvider;

class Provider extends ExtensionProvider
{
    public function register(): void {}

    public function boot(): void
    {
        // Semua penghapusan file lewat panel dialihkan ke folder .trash.
        $this->wrapAction(DeletesFiles::class, fn (DeletesFiles $inner): DeletesFiles => new MoveToTrash($inner));
        $this->registerServerApiRoutes($this->extensionPath('routes', 'server.php'));
    }
}
