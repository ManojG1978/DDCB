declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    DDCB_OWNER?: string;
    BUCKET?: R2Bucket;
  }
}
