<?php

declare(strict_types=1);

namespace AhmadHosting\Players\Services;

/** Query UDP SA-MP: opcode i (info), d (pemain + ping), c (pemain saja). */
class SampQuery
{
    public function __construct(private string $host, private int $port, private float $timeout = 1.5) {}

    public function info(): array
    {
        $body = $this->ask('i');
        if ($body === null || strlen($body) < 5) {
            return ['online' => false];
        }

        $offset = 0;
        $password = $this->number($body, $offset, 1);
        $players = $this->number($body, $offset, 2);
        $max = $this->number($body, $offset, 2);
        $hostname = $this->text($body, $offset, 4);
        $gamemode = $this->text($body, $offset, 4);
        $language = $this->text($body, $offset, 4);

        // SA-MP tidak mengirim daftar nama kalau pemainnya lebih dari 100.
        $list = [];
        if ($players > 0 && $players <= 100) {
            $list = $this->players();
        }

        return [
            'online' => true,
            'password' => $password === 1,
            'players' => $players,
            'max' => $max,
            'hostname' => $hostname,
            'gamemode' => $gamemode,
            'language' => $language,
            'list' => $list,
        ];
    }

    private function players(): array
    {
        $detailed = true;
        $body = $this->ask('d');
        if ($body === null) {
            $detailed = false;
            $body = $this->ask('c');
        }
        if ($body === null || strlen($body) < 2) {
            return [];
        }

        $offset = 0;
        $count = $this->number($body, $offset, 2);
        $list = [];
        for ($i = 0; $i < $count && $offset < strlen($body); $i++) {
            $id = $detailed ? $this->number($body, $offset, 1) : null;
            $name = $this->text($body, $offset, 1);
            $score = $this->number($body, $offset, 4);
            $score = $score > 0x7FFFFFFF ? $score - 0x100000000 : $score;
            $ping = $detailed ? $this->number($body, $offset, 4) : null;
            $list[] = ['id' => $id, 'name' => $name, 'score' => $score, 'ping' => $ping];
        }

        return $list;
    }

    private function ask(string $opcode): ?string
    {
        $ip = gethostbyname($this->host);
        if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4) === false) {
            return null;
        }

        $socket = @stream_socket_client("udp://{$ip}:{$this->port}", $code, $message, $this->timeout);
        if ($socket === false) {
            return null;
        }

        try {
            stream_set_timeout($socket, (int) $this->timeout, (int) (fmod($this->timeout, 1) * 1_000_000));
            $header = 'SAMP' . pack('C4', ...array_map('intval', explode('.', $ip))) . pack('v', $this->port) . $opcode;
            fwrite($socket, $header);
            $reply = @stream_socket_recvfrom($socket, 65535);

            if (!is_string($reply) || strlen($reply) < 11 || !str_starts_with($reply, 'SAMP') || $reply[10] !== $opcode) {
                return null;
            }

            return substr($reply, 11);
        } finally {
            fclose($socket);
        }
    }

    /** Angka little-endian sepanjang 1, 2, atau 4 byte; 0 kalau datanya terpotong. */
    private function number(string $data, int &$offset, int $size): int
    {
        $part = substr($data, $offset, $size);
        $offset += $size;

        return strlen($part) === $size ? unpack([1 => 'C', 2 => 'v', 4 => 'V'][$size], $part)[1] : 0;
    }

    private function text(string $data, int &$offset, int $lengthSize): string
    {
        $length = $this->number($data, $offset, $lengthSize);
        $value = substr($data, $offset, min($length, 256));
        $offset += $length;

        return mb_convert_encoding($value, 'UTF-8', 'Windows-1252');
    }
}
