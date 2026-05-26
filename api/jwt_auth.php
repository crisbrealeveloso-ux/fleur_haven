<?php
/**
 * Fleur Haven — JWT Authentication Helper
 * Pure PHP implementation (no external libraries needed).
 *
 * Usage:
 *   require_once __DIR__ . '/jwt_auth.php';
 *   $token  = JwtAuth::issue($userId, $email, $name);   // on login
 *   $claims = JwtAuth::verify($token);                  // returns array or null
 *   $claims = JwtAuth::fromRequest();                   // reads Bearer header or cookie
 *
 * Token lifetime: 7 days (configurable via JWT_TTL).
 */

// ── CONFIGURATION ────────────────────────────────────────────────────────────
// Change JWT_SECRET to a long random string in production!
// You can also put it in a .env / config file outside the web root.
define('JWT_SECRET', 'FleurHaven_S3cr3t_JWT_K3y_Change_In_Prod_2026!');
define('JWT_TTL',    60 * 60 * 24 * 7);   // 7 days in seconds
define('JWT_ISSUER', 'fleur-haven');
define('JWT_COOKIE', 'fleur_jwt');

class JwtAuth {

    // ── Base64Url helpers ─────────────────────────────────────────────────────
    private static function b64Encode(string $data): string {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private static function b64Decode(string $data): string {
        $pad = strlen($data) % 4;
        if ($pad) $data .= str_repeat('=', 4 - $pad);
        return base64_decode(strtr($data, '-_', '+/'));
    }

    // ── Issue a signed JWT ────────────────────────────────────────────────────
    public static function issue(int $userId, string $email, string $name): string {
        $now = time();

        $header  = self::b64Encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
        $payload = self::b64Encode(json_encode([
            'iss'   => JWT_ISSUER,
            'iat'   => $now,
            'exp'   => $now + JWT_TTL,
            'sub'   => $userId,
            'email' => $email,
            'name'  => $name,
        ]));

        $sig = self::b64Encode(hash_hmac('sha256', "$header.$payload", JWT_SECRET, true));
        return "$header.$payload.$sig";
    }

    // ── Verify & decode a JWT; returns claims array or null on failure ─────────
    public static function verify(string $token): ?array {
        $parts = explode('.', $token);
        if (count($parts) !== 3) return null;

        [$header, $payload, $sig] = $parts;

        $expectedSig = self::b64Encode(hash_hmac('sha256', "$header.$payload", JWT_SECRET, true));
        if (!hash_equals($expectedSig, $sig)) return null;   // tampered

        $claims = json_decode(self::b64Decode($payload), true);
        if (!$claims) return null;

        if (($claims['exp'] ?? 0) < time())  return null;   // expired
        if (($claims['iss'] ?? '') !== JWT_ISSUER) return null;

        return $claims;
    }

    // ── Read token from Authorization: Bearer <token>  OR  cookie ────────────
    public static function fromRequest(): ?array {
        // 1. Authorization header
        $authHeader = $_SERVER['HTTP_AUTHORIZATION']
                   ?? apache_request_headers()['Authorization']
                   ?? '';
        if (preg_match('/^Bearer\s+(.+)$/i', $authHeader, $m)) {
            return self::verify($m[1]);
        }

        // 2. Cookie fallback (same-site requests)
        $cookie = $_COOKIE[JWT_COOKIE] ?? '';
        if ($cookie) return self::verify($cookie);

        return null;
    }

    // ── Set HttpOnly cookie (call after issuing on login) ─────────────────────
    public static function setCookie(string $token): void {
        setcookie(JWT_COOKIE, $token, [
            'expires'  => time() + JWT_TTL,
            'path'     => '/',
            'httponly' => true,
            'samesite' => 'Lax',
            // 'secure' => true,  // uncomment when serving over HTTPS
        ]);
    }

    // ── Clear the cookie on logout ────────────────────────────────────────────
    public static function clearCookie(): void {
        setcookie(JWT_COOKIE, '', [
            'expires'  => time() - 3600,
            'path'     => '/',
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
    }

    // ── Helper: respond with 401 and die ─────────────────────────────────────
    public static function requireAuth(): array {
        $claims = self::fromRequest();
        if (!$claims) {
            http_response_code(401);
            echo json_encode(['success' => false, 'message' => 'Unauthorized. Please log in.']);
            exit;
        }
        return $claims;
    }
}
?>
