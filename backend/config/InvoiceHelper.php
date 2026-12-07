<?php
// backend/config/InvoiceHelper.php
// Single source of truth for validating an invoice payload and recomputing all money fields
// server-side. The client's subtotal / discount / tax / total / balance are NEVER trusted.

require_once __DIR__ . '/Validate.php';

class InvoiceHelper {
    public const STATUSES = ['draft', 'pending', 'paid', 'overdue', 'cancelled'];
    public const MAX_ITEMS = 200;

    private static function money(float $n): float {
        return round($n + 1e-9, 2);
    }

    /**
     * @param array $in       merged invoice data (existing row overlaid with request input)
     * @param array $rawItems line items (already merged/loaded by the caller)
     * @return array [$fields, $items]  ready to bind into INSERT/UPDATE statements
     * @throws ValidationException
     */
    public static function prepare(PDO $db, int $userId, array $in, array $rawItems, ?int $excludeInvoiceId = null): array {
        // ---- Business ownership -------------------------------------------------
        $businessId = (int)($in['business_id'] ?? 0);
        $b = $db->prepare('SELECT id, currency, currency_symbol FROM businesses WHERE id = ? AND user_id = ?');
        $b->execute([$businessId, $userId]);
        $business = $b->fetch();
        if (!$business) throw new ValidationException('Business profile not found.', 404);

        // ---- Identity / enums ---------------------------------------------------
        $invoiceNumber = Validate::clip($in['invoice_number'] ?? '', 100);
        if ($invoiceNumber === '') throw new ValidationException('Invoice number is required.');

        $dup = $db->prepare('SELECT id FROM invoices WHERE user_id = ? AND invoice_number = ? AND id <> ? LIMIT 1');
        $dup->execute([$userId, $invoiceNumber, $excludeInvoiceId ?? 0]);
        if ($dup->fetch()) {
            throw new ValidationException("Invoice number \"$invoiceNumber\" already exists. Please use a unique number.", 409);
        }

        $status = strtolower(trim((string)($in['status'] ?? 'pending')));
        if (!in_array($status, self::STATUSES, true)) {
            throw new ValidationException('Invalid status. Allowed: ' . implode(', ', self::STATUSES) . '.');
        }

        $template = Validate::clip($in['template'] ?? 'modern', 50) ?: 'modern';
        if (!preg_match('/^[a-z0-9_-]+$/i', $template)) $template = 'modern';

        $currency = strtoupper(Validate::clip($in['currency'] ?? '', 10)) ?: $business['currency'];
        if (!preg_match('/^[A-Z]{3,10}$/', $currency)) throw new ValidationException('Invalid currency code.');
        $currencySymbol = Validate::clip($in['currency_symbol'] ?? '', 10) ?: $business['currency_symbol'];

        // ---- Dates --------------------------------------------------------------
        $issueDate = Validate::date(($in['issue_date'] ?? '') !== '' ? $in['issue_date'] : date('Y-m-d'), 'Issue date');
        $dueRaw = $in['due_date'] ?? '';
        $dueDate = ($dueRaw !== '' && $dueRaw !== null)
            ? Validate::date($dueRaw, 'Due date')
            : date('Y-m-d', strtotime($issueDate . ' +14 days'));
        if ($dueDate < $issueDate) throw new ValidationException('Due date cannot be before the issue date.');

        // ---- Client (must belong to the same user) -------------------------------
        $clientId = !empty($in['client_id']) ? (int)$in['client_id'] : null;
        if ($clientId !== null) {
            $c = $db->prepare('SELECT id FROM clients WHERE id = ? AND user_id = ?');
            $c->execute([$clientId, $userId]);
            if (!$c->fetch()) throw new ValidationException('Selected client was not found.', 404);
        }

        // ---- Line items ---------------------------------------------------------
        if (count($rawItems) > self::MAX_ITEMS) {
            throw new ValidationException('An invoice can contain at most ' . self::MAX_ITEMS . ' line items.');
        }
        $items = [];
        $subtotal = 0.0;
        $idx = 0;
        foreach ($rawItems as $item) {
            if (!is_array($item)) continue;
            $desc = Validate::clip($item['description'] ?? '', 255);
            if ($desc === '') $desc = 'Item';
            $qty   = Validate::num($item['quantity']   ?? 1, 0, 1000000,    'Quantity', 1);
            $price = Validate::num($item['unit_price'] ?? 0, 0, 1000000000, 'Unit price', 0);
            $itemTax  = Validate::num($item['tax_rate'] ?? 0, 0, 100, 'Item tax rate', 0);
            $itemDisc = Validate::num($item['discount'] ?? 0, 0, 1000000000, 'Item discount', 0);
            $amount = self::money($qty * $price);
            $subtotal += $amount;
            $items[] = [
                'description' => $desc,
                'details'     => Validate::clip($item['details'] ?? '', 2000),
                'quantity'    => $qty,
                'unit_price'  => $price,
                'tax_rate'    => $itemTax,
                'discount'    => $itemDisc,
                'amount'      => $amount,
                'sort_order'  => $idx++,
            ];
        }
        $subtotal = self::money($subtotal);

        // ---- Discount / tax / shipping / total ----------------------------------
        $discountType = ($in['discount_type'] ?? 'percentage') === 'fixed' ? 'fixed' : 'percentage';
        $discountValue = Validate::num($in['discount_value'] ?? 0, 0, 1000000000, 'Discount', 0);
        if ($discountType === 'percentage' && $discountValue > 100) {
            throw new ValidationException('A percentage discount cannot exceed 100%.');
        }
        $discountAmount = $discountType === 'percentage'
            ? self::money($subtotal * $discountValue / 100)
            : self::money($discountValue);
        $discountAmount = min($discountAmount, $subtotal);          // can never exceed the subtotal

        $taxRate   = Validate::num($in['tax_rate'] ?? 0, 0, 100, 'Tax rate', 0);
        $taxable   = max(0.0, $subtotal - $discountAmount);
        $taxAmount = self::money($taxable * $taxRate / 100);
        $shipping  = self::money(Validate::num($in['shipping'] ?? 0, 0, 1000000000, 'Shipping', 0));
        $total     = self::money($taxable + $taxAmount + $shipping);

        // ---- Payments & status (kept consistent) --------------------------------
        $amountPaid = self::money(Validate::num($in['amount_paid'] ?? 0, 0, 1000000000000, 'Amount paid', 0));
        if ($status === 'paid') {
            $amountPaid = $total;                                    // "Paid" means fully paid
        } elseif ($status !== 'draft' && $status !== 'cancelled' && $total > 0 && $amountPaid >= $total) {
            $status = 'paid';                                        // fully paid via payments
        }
        $balanceDue = self::money(max(0.0, $total - $amountPaid));

        $today = date('Y-m-d');
        if ($status === 'pending' && $balanceDue > 0 && $dueDate < $today) $status = 'overdue';
        if ($status === 'overdue' && $dueDate >= $today)                    $status = 'pending';

        $fields = [
            'business_id'     => $businessId,
            'client_id'       => $clientId,
            'invoice_number'  => $invoiceNumber,
            'po_number'       => Validate::clip($in['po_number'] ?? '', 100),
            'issue_date'      => $issueDate,
            'due_date'        => $dueDate,
            'status'          => $status,
            'template'        => $template,
            'currency'        => $currency,
            'currency_symbol' => $currencySymbol,
            'client_name'     => Validate::clip($in['client_name'] ?? '', 191),
            'client_email'    => Validate::email(Validate::clip($in['client_email'] ?? '', 191), 'Client email'),
            'client_phone'    => Validate::clip($in['client_phone'] ?? '', 50),
            'client_address'  => Validate::clip($in['client_address'] ?? '', 1000),
            'client_tax_id'   => Validate::clip($in['client_tax_id'] ?? '', 100),
            'subtotal'        => $subtotal,
            'discount_type'   => $discountType,
            'discount_value'  => $discountValue,
            'discount_amount' => $discountAmount,
            'tax_rate'        => $taxRate,
            'tax_amount'      => $taxAmount,
            'shipping'        => $shipping,
            'total'           => $total,
            'amount_paid'     => $amountPaid,
            'balance_due'     => $balanceDue,
            'notes'           => Validate::clip($in['notes'] ?? '', 5000),
            'terms'           => Validate::clip($in['terms'] ?? '', 5000),
            'payment_details' => Validate::clip($in['payment_details'] ?? '', 2000),
            'signature_data'  => self::signature($in['signature_data'] ?? ''),
        ];
        return [$fields, $items];
    }

    /** Signature must be a small PNG/JPEG data URL (or empty). */
    private static function signature($v): string {
        $v = trim((string)($v ?? ''));
        if ($v === '') return '';
        if (strlen($v) > 700000 || !preg_match('~^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$~', $v)) {
            throw new ValidationException('Signature must be a PNG/JPEG image under 500 KB.');
        }
        return $v;
    }

    public static function insertItems(PDO $db, int $invoiceId, array $items): void {
        if (!$items) return;
        $stmt = $db->prepare('INSERT INTO invoice_items
            (invoice_id, description, details, quantity, unit_price, tax_rate, discount, amount, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
        foreach ($items as $it) {
            $stmt->execute([$invoiceId, $it['description'], $it['details'], $it['quantity'],
                $it['unit_price'], $it['tax_rate'], $it['discount'], $it['amount'], $it['sort_order']]);
        }
    }
}
