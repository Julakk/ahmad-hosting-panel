<?php

declare(strict_types=1);

namespace AhmadHosting\Trash;

/** Format nama di .trash: "<waktu ms>~<path asal di-URL-encode>", sama dengan script lama. */
final class Bin
{
    public const string DIR = '.trash';

    public const int DAYS = 7;

    /** Rapikan path relatif terhadap folder server: buang "", "." dan "..". */
    public static function clean(string $path): string
    {
        $parts = [];
        foreach (explode('/', $path) as $part) {
            if ($part === '..') {
                array_pop($parts);
            } elseif ($part !== '' && $part !== '.') {
                $parts[] = $part;
            }
        }

        return implode('/', $parts);
    }

    public static function name(string $path, int $time): string
    {
        $encoded = rawurlencode('/' . $path);
        if (strlen($encoded) > 200) {
            $encoded = substr(rawurlencode('/' . basename($path)), 0, 200);
        }

        return $time . '~' . $encoded;
    }

    /** @return array{original: string, deleted: ?int} */
    public static function parse(string $name): array
    {
        if (preg_match('/^(\d+)~(.+)$/s', $name, $m) === 1) {
            return ['original' => self::clean(rawurldecode($m[2])), 'deleted' => (int) $m[1]];
        }

        return ['original' => $name, 'deleted' => null];
    }
}
