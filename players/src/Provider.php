<?php

declare(strict_types=1);

namespace AhmadHosting\Players;

use Pterodactyl\Extensions\ExtensionProvider;

class Provider extends ExtensionProvider
{
    public function register(): void {}

    public function boot(): void
    {
        $this->registerServerApiRoutes($this->extensionPath('routes', 'server.php'));
    }
}
