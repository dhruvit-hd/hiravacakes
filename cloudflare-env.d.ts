declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BUCKET?: R2Bucket;
    ORDERMITRA_OWNER_EMAIL?: string;
  }
}