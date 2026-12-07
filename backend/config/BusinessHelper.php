<?php
// backend/config/BusinessHelper.php
require_once __DIR__ . '/Validate.php';

class BusinessHelper {
    /** Validate + normalise a business payload (used by create & update). */
    public static function sanitize(array $in, string $fallbackEmail = ''): array {
        $name = Validate::clip($in['name'] ?? '', 191);
        if ($name === '') throw new ValidationException('Business name is required.');

        $currency = strtoupper(Validate::clip($in['currency'] ?? 'GHS', 10)) ?: 'GHS';
        if (!preg_match('/^[A-Z]{3,10}$/', $currency)) throw new ValidationException('Invalid currency code.');

        // logo_url may be a normal URL/path or a small raster data-URL; never javascript:/svg data
        $logo = trim((string)($in['logo_url'] ?? ''));
        if ($logo !== '') {
            $isData = (bool)preg_match('~^data:image/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$~', $logo);
            $isUrl  = (bool)preg_match('~^(https?://|/)[^\s<>"\']+$~i', $logo);
            if (!($isData || $isUrl) || strlen($logo) > 2500000) {
                throw new ValidationException('Logo must be an http(s) URL, a path, or a PNG/JPEG/WEBP image.');
            }
        }

        $sig = trim((string)($in['digital_signature'] ?? ''));
        if ($sig !== '' && (strlen($sig) > 700000 || !preg_match('~^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$~', $sig))) {
            throw new ValidationException('Signature must be a PNG/JPEG image under 500 KB.');
        }

        return [
            'name'                  => $name,
            'motto'                 => Validate::clip($in['motto'] ?? '', 255),
            'description'           => Validate::clip($in['description'] ?? '', 5000),
            'logo_url'              => $logo,
            'primary_color'         => Validate::hexColor($in['primary_color'] ?? '', '#2563EB'),
            'secondary_color'       => Validate::hexColor($in['secondary_color'] ?? '', '#1E40AF'),
            'email'                 => Validate::email(Validate::clip($in['email'] ?? $fallbackEmail, 191), 'Business email'),
            'phone'                 => Validate::clip($in['phone'] ?? '', 50),
            'address'               => Validate::clip($in['address'] ?? '', 1000),
            'city'                  => Validate::clip($in['city'] ?? '', 100),
            'state'                 => Validate::clip($in['state'] ?? '', 100),
            'zip_code'              => Validate::clip($in['zip_code'] ?? '', 30),
            'country'               => Validate::clip($in['country'] ?? '', 100),
            'tax_id'                => Validate::clip($in['tax_id'] ?? '', 100),
            'currency'              => $currency,
            'currency_symbol'       => Validate::clip($in['currency_symbol'] ?? 'GH₵', 10) ?: 'GH₵',
            'bank_name'             => Validate::clip($in['bank_name'] ?? '', 150),
            'bank_account_name'     => Validate::clip($in['bank_account_name'] ?? '', 150),
            'bank_account_number'   => Validate::clip($in['bank_account_number'] ?? '', 100),
            'bank_routing_or_swift' => Validate::clip($in['bank_routing_or_swift'] ?? '', 100),
            'payment_terms'         => Validate::clip($in['payment_terms'] ?? '', 2000),
            'digital_signature'     => $sig,
        ];
    }
}
