<?php
// backend/config/RateLimiter.php
// DB-backed sliding-window limiter (works on SQLite and MySQL).

class RateLimiter {
    /** True when $bucket already has >= $max hits inside the last $windowSec seconds. */
    public static function isLimited(PDO $db, string $bucket, int $max, int $windowSec): bool {
        $stmt = $db->prepare('SELECT COUNT(*) FROM rate_limits WHERE bucket = ? AND created_at > ?');
        $stmt->execute([$bucket, time() - $windowSec]);
        return (int)$stmt->fetchColumn() >= $max;
    }

    public static function hit(PDO $db, string $bucket): void {
        $db->prepare('INSERT INTO rate_limits (bucket, created_at) VALUES (?, ?)')->execute([$bucket, time()]);
        if (random_int(1, 100) === 1) { // opportunistic cleanup
            $db->prepare('DELETE FROM rate_limits WHERE created_at < ?')->execute([time() - 86400]);
        }
    }

    public static function clear(PDO $db, string $bucket): void {
        $db->prepare('DELETE FROM rate_limits WHERE bucket = ?')->execute([$bucket]);
    }

    public static function clientIp(): string {
        return substr($_SERVER['REMOTE_ADDR'] ?? 'unknown', 0, 64);
    }
}
