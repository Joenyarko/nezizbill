<?php
// backend/config/jwt.php

class JWTHandler {
    private static $alg = 'HS256';
    private static $cachedSecret = null;

    /**
     * Secret resolution order:
     *   1. JWT_SECRET environment variable (recommended on the VPS)
     *   2. A random 256-bit key auto-generated once and stored in database/jwt_secret.key
     * There is NO hard-coded fallback: a source-code constant would let anyone forge tokens.
     */
    private static function secret(): string {
        $env = getenv('JWT_SECRET');
        if ($env && strlen($env) >= 16) return $env;
        if (self::$cachedSecret) return self::$cachedSecret;

        $file = __DIR__ . '/../database/jwt_secret.key';
        if (is_file($file)) {
            $s = trim((string)file_get_contents($file));
            if (strlen($s) >= 32) return self::$cachedSecret = $s;
        }
        $dir = dirname($file);
        if (!is_dir($dir)) @mkdir($dir, 0775, true);
        $s = bin2hex(random_bytes(32));
        if (@file_put_contents($file, $s, LOCK_EX) === false) {
            throw new RuntimeException('Cannot persist JWT secret. Set JWT_SECRET or make database/ writable.');
        }
        @chmod($file, 0600);
        return self::$cachedSecret = $s;
    }

    private static function base64UrlEncode($data) {
        return str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($data));
    }

    private static function base64UrlDecode($data) {
        $remainder = strlen($data) % 4;
        if ($remainder) {
            $data .= str_repeat('=', 4 - $remainder);
        }
        return base64_decode(str_replace(['-', '_'], ['+', '/'], $data), true);
    }

    public static function generateToken($payload, $expirySeconds = 2592000) { // Default 30 days
        $header = json_encode(['typ' => 'JWT', 'alg' => self::$alg]);
        $payload['iat'] = time();
        $payload['exp'] = time() + $expirySeconds;
        $payloadJson = json_encode($payload);

        $base64UrlHeader = self::base64UrlEncode($header);
        $base64UrlPayload = self::base64UrlEncode($payloadJson);

        $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, self::secret(), true);
        return $base64UrlHeader . "." . $base64UrlPayload . "." . self::base64UrlEncode($signature);
    }

    public static function validateToken($token) {
        $parts = explode('.', (string)$token);
        if (count($parts) !== 3) return false;

        list($header64, $payload64, $signature64) = $parts;

        $header = json_decode((string)self::base64UrlDecode($header64), true);
        if (!is_array($header) || ($header['alg'] ?? '') !== self::$alg) return false;

        $signature = self::base64UrlDecode($signature64);
        if ($signature === false || $signature === '') return false;
        $expectedSignature = hash_hmac('sha256', $header64 . "." . $payload64, self::secret(), true);
        if (!hash_equals($expectedSignature, $signature)) return false;

        $payload = json_decode((string)self::base64UrlDecode($payload64), true);
        if (!is_array($payload)) return false;

        // exp is mandatory
        if (!isset($payload['exp']) || !is_numeric($payload['exp']) || $payload['exp'] < time()) return false;

        return $payload;
    }
}
