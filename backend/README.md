# Neziz Invoice Generator - PHP Backend (VPS Deployment Guide)

This is the standalone PHP REST API for the **Neziz Invoice Generator PWA**.

---

## Quick Local Run

To start the built-in PHP development server:

```bash
cd backend
php -S 127.0.0.1:8000 router.php
```

> Always pass `router.php`: PHP's built-in server ignores `.htaccess`, and the router is what blocks
> access to `database/` (SQLite DB + JWT secret) and `config/`.

The database automatically initializes upon first run (using SQLite in `backend/database/database.sqlite`).

### Creating the first admin
There is **no default admin account**. Either:
- set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10+ chars) environment variables before the first run, or
- register a normal user, set `ADMIN_SETUP_KEY` (16+ chars) and call `POST /api/admin/make-first-admin.php`
  with `{"email": "...", "setup_key": "..."}`, then delete that file.

---

## Deploying to your VPS (Apache / Nginx)

### Prerequisites on VPS
- PHP 7.4 or 8.0+ (with `pdo_sqlite` or `pdo_mysql`, `gd` or `fileinfo` enabled)
- Web server (Nginx or Apache)

### Option A: Using SQLite (Zero Config)
1. Upload the `backend/` directory to your VPS (e.g. `/var/www/invoice-api`).
2. Make sure PHP has write permissions to `database/` and `uploads/`:
   ```bash
   sudo chown -R www-data:www-data /var/www/invoice-api/database /var/www/invoice-api/uploads
   sudo chmod -R 775 /var/www/invoice-api/database /var/www/invoice-api/uploads
   ```

### Option B: Using MySQL
Set the following environment variables in your virtual host or PHP-FPM pool:
```env
DB_DRIVER=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=neziz_invoices
DB_USER=your_user
DB_PASS=your_password
JWT_SECRET=your_super_secret_key_here
```

### Nginx Configuration Sample (`/etc/nginx/sites-available/invoice-api.conf`)
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;
    root /var/www/invoice-api;
    index index.php;

    location / {
        try_files $uri $uri/ /index.php?$args;
    }

    location ~ \.php$ {
        include snippets/fastcgi-php.conf;
        fastcgi_pass unix:/var/run/php/php8.2-fpm.sock;
        fastcgi_param HTTP_AUTHORIZATION $http_authorization;
    }

    location ~ /\. {
        deny all;
    }
}
```


---

## Subscriptions (Paystack)

Set these environment variables on your VPS (in your Nginx/PHP-FPM pool or Apache vhost) to enable paid Pro subscriptions:

```env
PAYSTACK_SECRET_KEY=sk_live_your_secret_key
FRONTEND_URL=https://app.yourdomain.com
ALLOWED_ORIGINS=https://app.yourdomain.com
SUBSCRIPTION_CURRENCY=NGN
PRO_PRICE_MONTHLY=5000
PRO_PRICE_YEARLY=50000
FREE_INVOICES_PER_MONTH=5
FREE_MAX_BUSINESSES=1
PRO_MAX_BUSINESSES=10
```

In your **Paystack Dashboard → Settings → API Keys & Webhooks**, set the **Webhook URL** to:

```text
https://api.yourdomain.com/api/subscription/webhook.php
```
