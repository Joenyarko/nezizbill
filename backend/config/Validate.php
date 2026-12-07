<?php
// backend/config/Validate.php
// Small shared validation helpers + a typed exception whose code is the HTTP status.

class ValidationException extends Exception {
    public function __construct(string $message, int $status = 400) {
        parent::__construct($message, $status);
    }
}

class Validate {
    /** Trim + hard-limit a free-text value. Never returns null. */
    public static function clip($v, int $max): string {
        $v = trim((string)($v ?? ''));
        return mb_strlen($v) > $max ? mb_substr($v, 0, $max) : $v;
    }

    /** Numeric input within [min, max]. null/'' => $default. */
    public static function num($v, float $min, float $max, string $field, float $default = 0.0): float {
        if ($v === null || $v === '') return $default;
        if (is_bool($v) || !is_numeric($v)) {
            throw new ValidationException("$field must be a valid number.");
        }
        $f = (float)$v;
        if (!is_finite($f) || $f < $min || $f > $max) {
            throw new ValidationException("$field must be between $min and $max.");
        }
        return $f;
    }

    /** Strict YYYY-MM-DD calendar date. */
    public static function date($v, string $field): string {
        $v = trim((string)$v);
        $d = DateTime::createFromFormat('!Y-m-d', $v);
        if (!$d || $d->format('Y-m-d') !== $v) {
            throw new ValidationException("$field must be a valid date (YYYY-MM-DD).");
        }
        return $v;
    }

    /** #RGB / #RRGGBB / #RRGGBBAA only (these values end up inside inline CSS). */
    public static function hexColor($v, string $default): string {
        $v = trim((string)($v ?? ''));
        return preg_match('/^#[0-9a-fA-F]{3,8}$/', $v) ? $v : $default;
    }

    public static function email(string $v, string $field = 'Email'): string {
        if ($v !== '' && !filter_var($v, FILTER_VALIDATE_EMAIL)) {
            throw new ValidationException("$field is not a valid email address.");
        }
        return $v;
    }
}
