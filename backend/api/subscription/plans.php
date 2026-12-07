<?php
// backend/api/subscription/plans.php  (public) - plans, prices and which templates are premium.
require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../config/Subscription.php';

Cors::handle();

Cors::jsonResponse([
    'success' => true,
    'data' => [
        'currency'           => Subscription::currency(),
        'payments_enabled'   => Subscription::paymentsConfigured(),
        'premium_templates'  => Subscription::PREMIUM_TEMPLATES,
        'plans' => [
            'free' => ['name' => 'Free', 'limits' => Subscription::limits('free')],
            'pro'  => [
                'name'   => 'Pro',
                'limits' => Subscription::limits('pro'),
                'prices' => [
                    'monthly' => Subscription::price('monthly'),
                    'yearly'  => Subscription::price('yearly'),
                ],
            ],
        ],
    ],
]);
