export type TemplateRenderMode = 'overlay' | 'html_flow' | 'docx_flow';

export interface RenderPayload {
  values: Record<string, string>;
  photoDataUrl?: string | null;
}

export interface Env {
  DB: D1Database;
  PDF_BUCKET: R2Bucket;
  BROWSER?: unknown;
  PDF_RENDER_SERVICE_URL?: string;
  PDF_RENDER_SERVICE_TOKEN?: string;
  DOCX_RENDER_SERVICE_URL?: string;
  CF_ACCOUNT_ID?: string;
  CF_BROWSER_API_TOKEN?: string;
  APP_NAME: string;
  ENVIRONMENT: string;
  JWT_ISSUER: string;
  CORS_ORIGIN: string;
  ADMIN_API_PREFIX?: string;
  JWT_SECRET?: string;
  TURNSTILE_SECRET_KEY?: string;
  DEV_ALLOW_BYPASS_TURNSTILE?: string;
  DEV_ADMIN_BYPASS?: string;
  CLOUDFLARE_ACCESS_TEAM_DOMAIN?: string;
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
}

export interface UserRow {
  id: string;
  mobile: string;
  display_name: string;
  password_hash: string;
  password_salt: string;
  token_version: number;
  force_password_change: number;
  failed_login_count: number;
  locked_until: string | null;
  is_active: number;
  created_at: string;
  last_login_at: string | null;
}

export interface AdminUserRow {
  id: string;
  email: string;
  display_name: string;
  password_hash: string;
  password_salt: string;
  role: 'super_admin' | 'operator';
  is_active: number;
  created_at: string;
}

export interface JwtClaims {
  sub: string;
  kind: 'user' | 'admin';
  tv: number;
  role?: 'super_admin' | 'operator';
  mobile?: string;
  email?: string;
  iss: string;
  iat: number;
  exp: number;
}
