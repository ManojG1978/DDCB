declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    DDCB_OWNER?: string;
    DDCB_ENABLE_PAID?: string;
    OPENAI_API_KEY?: string;
    ANTHROPIC_API_KEY?: string;
    BUCKET?: R2Bucket;
  }
}
