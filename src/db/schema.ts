import { sql } from "drizzle-orm";
import {
  bigint,
  bigserial,
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

/* ───────────────────────────── Sign-in (Better Auth) ─────────────────────────────
 * Read and written only through Better Auth (src/lib/auth.ts) and its internal
 * staff module (src/lib/users.ts). `role` is an additional field the library reads.
 */

export const roleEnum = pgEnum("staff_role", ["owner", "admin", "editor"]);

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: roleEnum("role").notNull().default("editor"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [index("session_user_idx").on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("account_user_idx").on(t.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)],
);

export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

/* ───────────────────────────── Foundation ───────────────────────────── */

/** Small site-wide settings, one JSON value per key, each validated by a Zod schema in code. */
export const appSettings = pgTable("app_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Fixed-window counters for our own rate limits (forms, sign-in requests). */
export const rateLimitBuckets = pgTable(
  "rate_limit_buckets",
  {
    key: text("key").primaryKey(),
    count: integer("count").notNull().default(0),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("rate_limit_buckets_expires_idx").on(t.expiresAt)],
);

/** Who changed what in the admin. Shown on the dashboard. */
export const activityLog = pgTable(
  "activity_log",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    actorId: text("actor_id").references(() => user.id, { onDelete: "set null" }),
    actorName: text("actor_name").notNull(),
    action: text("action").notNull(),
    summary: text("summary").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("activity_log_created_idx").on(t.createdAt)],
);

/* ───────────────────────────── Conditions ───────────────────────────── */

export const mountainStatusEnum = pgEnum("mountain_status", [
  "open",
  "delayed",
  "closed-today",
  "preseason",
  "closed-for-season",
]);

export const surfaceEnum = pgEnum("snow_surface", [
  "powder",
  "packed-powder",
  "machine-groomed",
  "variable",
  "wind-packed",
  "hardpack",
  "spring",
]);

/** One row per published snow report. The newest row is "today's report"; the rest is history. */
export const snowReports = pgTable(
  "snow_reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    reportedAt: timestamp("reported_at", { withTimezone: true }).notNull().defaultNow(),
    mountainStatus: mountainStatusEnum("mountain_status").notNull().default("open"),
    statusNote: text("status_note"),
    newSnow24h: integer("new_snow_24h").notNull().default(0),
    newSnow48h: integer("new_snow_48h").notNull().default(0),
    newSnowSinceClose: integer("new_snow_since_close"),
    baseDepth: integer("base_depth").notNull(),
    seasonTotal: integer("season_total").notNull(),
    surface: surfaceEnum("surface"),
    summitTempF: integer("summit_temp_f"),
    baseTempF: integer("base_temp_f"),
    groomersChoice: text("groomers_choice"),
    roadConditions: text("road_conditions"),
    comments: text("comments"),
    authorId: text("author_id").references(() => user.id, { onDelete: "set null" }),
    authorName: text("author_name"),
    ...timestamps,
  },
  (t) => [
    index("snow_reports_reported_idx").on(t.reportedAt),
    check("snow_reports_inches_ck", sql`${t.newSnow24h} >= 0 AND ${t.newSnow48h} >= 0 AND ${t.baseDepth} >= 0 AND ${t.seasonTotal} >= 0`),
  ],
);

export const liftStatusEnum = pgEnum("lift_status", ["open", "closed", "hold", "scheduled"]);

export const lifts = pgTable("lifts", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  kind: text("kind").notNull(),
  status: liftStatusEnum("status").notNull().default("closed"),
  runsAtNight: boolean("runs_at_night").notNull().default(false),
  note: text("note"),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

export const difficultyEnum = pgEnum("trail_difficulty", ["beginner", "intermediate", "advanced", "expert"]);
export const trailKindEnum = pgEnum("trail_kind", ["trail", "park"]);

export const trails = pgTable(
  "trails",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull().unique(),
    kind: trailKindEnum("kind").notNull().default("trail"),
    /** Null until the mountain team sets it in the admin. */
    difficulty: difficultyEnum("difficulty"),
    /** Terrain park feature size: S, M, L, or XL. */
    parkSize: text("park_size"),
    liftId: uuid("lift_id").references(() => lifts.id, { onDelete: "set null" }),
    isOpen: boolean("is_open").notNull().default(false),
    isGroomed: boolean("is_groomed").notNull().default(false),
    litAtNight: boolean("lit_at_night").notNull().default(false),
    note: text("note"),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (t) => [index("trails_lift_idx").on(t.liftId)],
);

export const alertToneEnum = pgEnum("alert_tone", ["info", "powder", "caution", "closure"]);

/** Short banners shown across the top of every public page while active. */
export const alerts = pgTable(
  "alerts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    message: text("message").notNull(),
    tone: alertToneEnum("tone").notNull().default("info"),
    linkUrl: text("link_url"),
    linkLabel: text("link_label"),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull().defaultNow(),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    isActive: boolean("is_active").notNull().default(true),
    ...timestamps,
  },
  (t) => [index("alerts_active_idx").on(t.isActive, t.startsAt)],
);

/* ───────────────────────────── Events & news ───────────────────────────── */

export const publishStatusEnum = pgEnum("publish_status", ["draft", "published"]);
export const eventKindEnum = pgEnum("event_kind", [
  "race",
  "learn",
  "family",
  "night",
  "community",
  "deal",
]);

export const events = pgTable(
  "events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    body: text("body").notNull().default(""),
    kind: eventKindEnum("kind").notNull().default("family"),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    allDay: boolean("all_day").notNull().default(false),
    location: text("location"),
    priceText: text("price_text"),
    registerUrl: text("register_url"),
    imageUrl: text("image_url"),
    imageAlt: text("image_alt"),
    status: publishStatusEnum("status").notNull().default("draft"),
    everLive: boolean("ever_live").notNull().default(false),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    ...timestamps,
  },
  (t) => [index("events_status_starts_idx").on(t.status, t.startsAt)],
);

export const posts = pgTable(
  "posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    excerpt: text("excerpt").notNull(),
    body: text("body").notNull().default(""),
    author: text("author"),
    imageUrl: text("image_url"),
    imageAlt: text("image_alt"),
    status: publishStatusEnum("status").notNull().default("draft"),
    publishAt: timestamp("publish_at", { withTimezone: true }).notNull().defaultNow(),
    everLive: boolean("ever_live").notNull().default(false),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    ...timestamps,
  },
  (t) => [index("posts_status_publish_idx").on(t.status, t.publishAt)],
);

/** Old slugs of events and news posts that were live, so shared links keep working. */
export const slugRedirects = pgTable(
  "slug_redirects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    collection: text("collection", { enum: ["events", "news"] }).notNull(),
    fromSlug: text("from_slug").notNull(),
    targetId: uuid("target_id").notNull(),
    hits: integer("hits").notNull().default(0),
    lastHitAt: timestamp("last_hit_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [uniqueIndex("slug_redirects_from_idx").on(t.collection, t.fromSlug)],
);

/* ───────────────────────────── Leads ───────────────────────────── */

export const leadKindEnum = pgEnum("lead_kind", ["contact", "group", "job"]);
export const leadStatusEnum = pgEnum("lead_status", ["new", "contacted", "closed"]);

export const leads = pgTable(
  "leads",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: leadKindEnum("kind").notNull(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    message: text("message").notNull(),
    details: jsonb("details").$type<Record<string, string>>().notNull().default({}),
    page: text("page"),
    source: text("source"),
    suspectedSpam: boolean("suspected_spam").notNull().default(false),
    spamSignals: jsonb("spam_signals").$type<Record<string, unknown>>().notNull().default({}),
    emailed: boolean("emailed").notNull().default(false),
    notifyError: text("notify_error"),
    status: leadStatusEnum("status").notNull().default("new"),
    adminNotes: text("admin_notes"),
    ...timestamps,
  },
  (t) => [
    index("leads_created_idx").on(t.createdAt),
    index("leads_kind_status_idx").on(t.kind, t.status),
    index("leads_email_idx").on(t.email),
  ],
);

/* ───────────────────────────── Redirects ───────────────────────────── */

export const redirects = pgTable("redirects", {
  id: uuid("id").primaryKey().defaultRandom(),
  fromPath: text("from_path").notNull().unique(),
  destination: text("destination").notNull(),
  permanent: boolean("permanent").notNull().default(true),
  enabled: boolean("enabled").notNull().default(true),
  note: text("note"),
  hits: integer("hits").notNull().default(0),
  lastHitAt: timestamp("last_hit_at", { withTimezone: true }),
  ...timestamps,
});

/* ───────────────────────────── Site traffic (anonymous) ───────────────────────────── */

export const pageViews = pgTable(
  "page_views",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    /** "view" for page views; key actions: "call", "buy", "directions". */
    kind: text("kind").notNull().default("view"),
    path: text("path").notNull(),
    referrerHost: text("referrer_host"),
    utmSource: text("utm_source"),
    utmMedium: text("utm_medium"),
    utmCampaign: text("utm_campaign"),
    device: text("device").notNull(),
    country: text("country"),
    region: text("region"),
    visitorHash: text("visitor_hash").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("page_views_created_idx").on(t.createdAt),
    index("page_views_path_created_idx").on(t.path, t.createdAt),
  ],
);

export const analyticsSalts = pgTable("analytics_salts", {
  day: date("day").primaryKey(),
  salt: text("salt").notNull(),
});
