<?php
// backend/config/Subscription.php
// Plans, limits, feature gating and Paystack helpers. The server is the single source of truth:
// the frontend only mirrors this for display, it can never grant itself access.
//
// Environment variables (all optional except the Paystack keys when taking real payments):
//   PAYSTACK_SECRET_KEY        sk_live_... / sk_test_...   (required for checkout + webhook)
//   SUBSCRIPTION_CURRENCY      NGN (default) | GHS | ZAR | KES | USD  - must be enabled on your Paystack account
//   PRO_PRICE_MONTHLY          price in MAJOR units, default 5000
//   PRO_PRICE_YEARLY           price in MAJOR units, default 50000
//   FREE_INVOICES_PER_MONTH    default 5
//   FREE_MAX_BUSINESSES        default 1
//   PRO_MAX_BUSINESSES         default 10
//   FRONTEND_URL               e.g. https://app.yourdomain.com (Paystack redirects the customer here)
//   PAYSTACK_BASE_URL          default https://api.paystack.co (only override for testing)

require_once __DIR__ . '/../middleware/Cors.php';

class Subscription {
    /** Templates that need a Pro plan. */
    public const PREMIUM_TEMPLATES = ['executive', 'creative', 'tech', 'compact'];
    public const FREE_TEMPLATES    = ['modern', 'classic'];
    public const INTERVALS         = ['monthly' => 30, 'yearly' => 365];   // billing interval => days of access

    private static function envInt(string $k, int $default): int {
        $v = getenv($k);
        return ($v !== false && $v !== '' && is_numeric($v)) ? max(0, (int)$v) : $default;
    }

    public static function currency(): string {
        $c = strtoupper((string)getenv('SUBSCRIPTION_CURRENCY'));
        return preg_match('/^[A-Z]{3}$/', $c) ? $c : 'NGN';
    }

    /** Price in MAJOR currency units for a billing interval. */
    public static function price(string $interval): int {
        return $interval === 'yearly'
            ? self::envInt('PRO_PRICE_YEARLY', 50000)
            : self::envInt('PRO_PRICE_MONTHLY', 5000);
    }

    public static function limits(string $plan): array {
        if ($plan === 'pro') {
            return [
                'invoices_per_month' => null,                          // unlimited
                'max_businesses'     => self::envInt('PRO_MAX_BUSINESSES', 10),
                'templates'          => array_merge(self::FREE_TEMPLATES, self::PREMIUM_TEMPLATES),
            ];
        }
        return [
            'invoices_per_month' => self::envInt('FREE_INVOICES_PER_MONTH', 5),
            'max_businesses'     => self::envInt('FREE_MAX_BUSINESSES', 1),
            'templates'          => self::FREE_TEMPLATES,
        ];
    }

    public static function paymentsConfigured(): bool {
        $k = (string)getenv('PAYSTACK_SECRET_KEY');
        return strlen($k) >= 10;
    }

    /** 'pro' while a paid period is running (admins always get Pro), otherwise 'free'. */
    public static function effectivePlan(array $user): string {
        if (!empty($user['is_admin'])) return 'pro';
        if (($user['plan'] ?? 'free') === 'pro' && !empty($user['plan_expires_at'])) {
            $exp = strtotime($user['plan_expires_at'] . ' UTC');
            if ($exp !== false && $exp > time()) return 'pro';
        }
        return 'free';
    }

    public static function status(PDO $db, array $user): array {
        $plan   = self::effectivePlan($user);
        $limits = self::limits($plan);
        $uid    = (int)$user['id'];

        $inv = $db->prepare('SELECT COUNT(*) FROM invoices WHERE user_id = ? AND created_at >= ?');
        $inv->execute([$uid, gmdate('Y-m-01 00:00:00')]);
        $biz = $db->prepare('SELECT COUNT(*) FROM businesses WHERE user_id = ?');
        $biz->execute([$uid]);

        $expires = !empty($user['is_admin']) ? null : ($user['plan_expires_at'] ?? null);
        $daysLeft = null;
        if ($plan === 'pro' && $expires) {
            $daysLeft = max(0, (int)ceil((strtotime($expires . ' UTC') - time()) / 86400));
        }
        return [
            'plan'               => $plan,
            'is_pro'             => $plan === 'pro',
            'expires_at'         => $expires,
            'days_left'          => $daysLeft,
            'was_pro'            => ($user['plan'] ?? 'free') === 'pro' && $plan === 'free',   // expired
            'limits'             => $limits,
            'premium_templates'  => self::PREMIUM_TEMPLATES,
            'usage'              => [
                'invoices_this_month' => (int)$inv->fetchColumn(),
                'businesses'          => (int)$biz->fetchColumn(),
            ],
        ];
    }

    // ------------------------------------------------------------------ enforcement

    private static function deny(string $feature, string $message): void {
        Cors::jsonResponse([
            'success' => false,
            'code'    => 'upgrade_required',
            'feature' => $feature,
            'message' => $message,
        ], 402);
    }

    public static function requireTemplate(array $user, string $template): void {
        $template = strtolower(trim($template));
        if (in_array($template, self::PREMIUM_TEMPLATES, true) && self::effectivePlan($user) !== 'pro') {
            self::deny('template', 'The "' . ucfirst($template) . '" template is a Pro feature. Upgrade to use it.');
        }
    }

    public static function requireInvoiceQuota(PDO $db, array $user): void {
        $limit = self::limits(self::effectivePlan($user))['invoices_per_month'];
        if ($limit === null) return;
        $st = $db->prepare('SELECT COUNT(*) FROM invoices WHERE user_id = ? AND created_at >= ?');
        $st->execute([(int)$user['id'], gmdate('Y-m-01 00:00:00')]);
        if ((int)$st->fetchColumn() >= $limit) {
            self::deny('invoices', "You've reached the free limit of {$limit} invoices this month. Upgrade to Pro for unlimited invoices.");
        }
    }

    public static function requireBusinessQuota(PDO $db, array $user): void {
        $max = self::limits(self::effectivePlan($user))['max_businesses'];
        $st = $db->prepare('SELECT COUNT(*) FROM businesses WHERE user_id = ?');
        $st->execute([(int)$user['id']]);
        if ((int)$st->fetchColumn() >= $max) {
            $plan = self::effectivePlan($user);
            self::deny('businesses', $plan === 'pro'
                ? "You've reached the maximum of {$max} business profiles."
                : "The free plan includes {$max} business profile. Upgrade to Pro to manage more businesses.");
        }
    }

    // ------------------------------------------------------------------ payments

    /**
     * Mark a pending payment as paid and extend the user's Pro period - exactly once.
     * Amount and currency reported by Paystack must match what we stored at checkout.
     * @return string 'activated' | 'already' | 'mismatch' | 'unknown'
     */
    public static function activatePayment(PDO $db, string $reference, int $paidAmount, string $paidCurrency): string {
        $p = $db->prepare('SELECT * FROM payments WHERE reference = ?');
        $p->execute([$reference]);
        $pay = $p->fetch();
        if (!$pay) return 'unknown';
        if ($pay['status'] === 'success') return 'already';
        if ((int)$pay['amount'] !== $paidAmount || strcasecmp($pay['currency'], $paidCurrency) !== 0) {
            $db->prepare("UPDATE payments SET status = 'failed' WHERE id = ? AND status = 'pending'")->execute([$pay['id']]);
            error_log("[Neziz API] Payment amount/currency mismatch for {$reference}");
            return 'mismatch';
        }

        $db->beginTransaction();
        try {
            // Atomic claim: only one request/webhook can flip pending -> success
            $claim = $db->prepare("UPDATE payments SET status = 'success', paid_at = CURRENT_TIMESTAMP WHERE id = ? AND status <> 'success'");
            $claim->execute([$pay['id']]);
            if ($claim->rowCount() !== 1) { $db->rollBack(); return 'already'; }

            $u = $db->prepare('SELECT plan, plan_expires_at FROM users WHERE id = ?');
            $u->execute([$pay['user_id']]);
            $row = $u->fetch();
            $base = time();
            if ($row && ($row['plan'] ?? '') === 'pro' && !empty($row['plan_expires_at'])) {
                $cur = strtotime($row['plan_expires_at'] . ' UTC');
                if ($cur !== false && $cur > $base) $base = $cur;      // renew early: stack on top of remaining time
            }
            $days = self::INTERVALS[$pay['billing_interval']] ?? 30;
            $newExp = gmdate('Y-m-d H:i:s', $base + $days * 86400);
            $db->prepare("UPDATE users SET plan = 'pro', plan_expires_at = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
               ->execute([$newExp, $pay['user_id']]);
            $db->commit();
            return 'activated';
        } catch (Throwable $e) {
            if ($db->inTransaction()) $db->rollBack();
            throw $e;
        }
    }

    /** Minimal Paystack REST client. Returns decoded JSON or throws RuntimeException. */
    public static function paystack(string $method, string $path, ?array $body = null): array {
        $key = (string)getenv('PAYSTACK_SECRET_KEY');
        if (strlen($key) < 10) throw new RuntimeException('Payments are not configured.');
        $base = rtrim((string)(getenv('PAYSTACK_BASE_URL') ?: 'https://api.paystack.co'), '/');

        $ch = curl_init($base . $path);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CUSTOMREQUEST  => $method,
            CURLOPT_TIMEOUT        => 20,
            CURLOPT_CONNECTTIMEOUT => 8,
            CURLOPT_HTTPHEADER     => ['Authorization: Bearer ' . $key, 'Content-Type: application/json', 'Accept: application/json'],
        ]);
        if ($body !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body));
        $raw = curl_exec($ch);
        $err = curl_error($ch);
        curl_close($ch);
        if ($raw === false) throw new RuntimeException('Payment provider unreachable: ' . $err);
        $json = json_decode($raw, true);
        if (!is_array($json)) throw new RuntimeException('Invalid response from payment provider.');
        return $json;
    }

    public static function frontendUrl(): string {
        $u = rtrim((string)getenv('FRONTEND_URL'), '/');
        return preg_match('~^https?://[A-Za-z0-9.\-]+(:\d+)?$~', $u) ? $u : 'http://localhost:5173';
    }
}
