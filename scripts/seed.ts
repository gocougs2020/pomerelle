/**
 * pnpm db:seed               owners from ADMIN_EMAILS, then the starter content (once)
 * pnpm db:seed --owners-only owners only
 *
 * The starter content is what the old pomerelle.com showed in December 2026:
 * the lifts, trail and park names, the latest snow report, the old news posts,
 * and the night-skiing opener. Nothing is made up; fields the old site didn't
 * say (trail difficulty, grooming, surface) are left empty for staff to set.
 * It runs once per database (a marker in app_settings), so deleting a lift
 * later doesn't bring it back on the next deploy.
 */
import { randomUUID } from "node:crypto";
import { config } from "dotenv";
config({ path: ".env.local" });

const ownersOnly = process.argv.includes("--owners-only");

async function main() {
  const { db } = await import("../src/db");
  const schema = await import("../src/db/schema");
  const { zonedLocalToUtc } = await import("../src/lib/time");
  const { eq } = await import("drizzle-orm");

  const owners = (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim()).filter(Boolean);
  if (owners.length) {
    for (const raw of owners) {
      const email = raw.toLowerCase();
      const name = email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
      await db
        .insert(schema.user)
        .values({ id: randomUUID(), name, email, role: "owner", emailVerified: true })
        .onConflictDoUpdate({ target: schema.user.email, set: { role: "owner" } });
    }
    console.log(`Owners: ${owners.length} address(es) ensured.`);
  } else {
    console.log("ADMIN_EMAILS is empty: no owner accounts created.");
  }
  if (ownersOnly) return;

  const [marker] = await db.select().from(schema.appSettings).where(eq(schema.appSettings.key, "starter-content")).limit(1);
  if (marker) {
    console.log("Starter content was already loaded on", (marker.value as { at: string }).at);
    return;
  }

  const t = (local: string) => zonedLocalToUtc(local);

  await db.transaction(async (tx) => {
    const liftRows = await tx
      .insert(schema.lifts)
      .values([
        { name: "Triple 88", kind: "Triple chair", status: "open", runsAtNight: false, sortOrder: 1 },
        { name: "EZ Rider", kind: "Triple chair", status: "open", runsAtNight: true, sortOrder: 2 },
        { name: "Magic Carpet", kind: "Conveyor", status: "open", runsAtNight: true, sortOrder: 3 },
      ])
      .onConflictDoNothing()
      .returning({ id: schema.lifts.id });

    const trailNames = [
      "Stampede", "Rodeo", "Chute 9", "Lift Line", "Maverick", "Punch Bowl", "NSPS", "Bronc", "Instructor",
      "Fence Line", "Steer", "Bull", "Back Door", "Pony Express", "Barry's Run", "Colt", "Six Shooter", "Spud",
      "Ponderosa", "Yahoo", "Burrows Blvd", "Twin Lakes", "Buttermilk", "Milk", "Gulley", "Giddy Up", "Saddle",
      "Woody's Way", "Spur", "Spring Creek", "Cotton Tail",
    ];
    await tx
      .insert(schema.trails)
      .values([
        ...trailNames.map((name, i) => ({ name, kind: "trail" as const, isOpen: true, sortOrder: i + 1 })),
        { name: "Colt 45", kind: "park" as const, parkSize: "L", isOpen: true, sortOrder: 101 },
        { name: "Buttermilk Park", kind: "park" as const, parkSize: "M", isOpen: true, sortOrder: 102 },
        { name: "Pom-E-Rail Garden", kind: "park" as const, parkSize: "S", isOpen: true, sortOrder: 103 },
      ])
      .onConflictDoNothing();

    // The snow report the old site showed when it was copied (December 2026).
    await tx.insert(schema.snowReports).values({
      mountainStatus: "open",
      statusNote: "Open daily starting December 18. Night skiing starts Saturday, December 26.",
      newSnow24h: 5,
      newSnow48h: 5,
      newSnowSinceClose: 5,
      baseDepth: 25,
      seasonTotal: 62,
      surface: null,
      roadConditions:
        "Howell Canyon Road is plowed and sanded as needed. The road is currently dry. Snow tires, traction devices, or 4-wheel drive are always advised.",
      authorName: "Copied from the old website",
    });

    await tx.insert(schema.alerts).values({
      message: "Open every day starting December 18. Night skiing starts Saturday, December 26.",
      tone: "info",
      linkUrl: "/plan-your-visit#hours",
      linkLabel: "Hours",
      endsAt: t("2026-12-27T00:00"),
    });

    await tx.insert(schema.events).values([
      {
        slug: "night-skiing-opens",
        title: "Night skiing opens",
        summary: "The lights come on for the season. Night skiing runs Tuesday through Saturday, 4 pm to 9 pm.",
        body: "<p>Night skiing at Pomerelle has been a southern Idaho tradition since 1976. Starting Saturday, December 26, EZ Rider and the Magic Carpet run under the lights Tuesday through Saturday from 4 pm to 9 pm.</p>",
        kind: "night",
        startsAt: t("2026-12-26T16:00"),
        endsAt: t("2026-12-26T21:00"),
        location: "EZ Rider and the Magic Carpet",
        status: "published",
        everLive: true,
      },
      {
        slug: "free-learn-to-ski-or-ride-day",
        title: "Free Learn to Ski or Ride Day",
        summary: "For never-evers 7 and older: rental gear, a 1.5-hour group lesson, and a Magic Carpet ticket, free.",
        body: [
          "<p>Calling adventurous Idahoans who have never skied or snowboarded. Pomerelle teaches thousands of skiers and snowboarders each season and is known for some of Idaho's best learning terrain.</p>",
          "<p>Guests must be never-evers (never tried skiing or snowboarding) and at least 7 years old. Each guest gets:</p>",
          "<ul><li>A ski or snowboard equipment package</li><li>A 1.5-hour group lesson</li><li>A Magic Carpet ticket (doesn't include the chairlifts)</li></ul>",
          "<p>Check-in starts at 9:00 am at the ticket office. Lessons start at 10:30 am at the Magic Carpet. Registration ends at noon on the day or when it sells out.</p>",
          "<p>The rental, lesson, and ticket are free; the RFID card is $5. Every participant needs an RFID card to ride the Magic Carpet and pick up rental equipment.</p>",
        ].join(""),
        kind: "learn",
        startsAt: t("2026-12-12T09:00"),
        endsAt: t("2026-12-12T12:00"),
        location: "Ticket office, then the Magic Carpet",
        priceText: "Free ($5 RFID card)",
        registerUrl: "https://estore.pomerelle.com/products/free-learn-to-ski-or-board-day",
        status: "published",
        everLive: true,
      },
      {
        slug: "kids-day-race-2026",
        title: "Kids Day Race",
        summary: "Our annual alpine slalom race for young skiers and snowboarders, 12 and under, with awards and a raffle.",
        body: [
          "<p>Our annual Kids Day Competition is a fun alpine slalom race for our youth skiers and boarders.</p>",
          "<p>Registration was $35 per child in advance and $45 on race day if there was room. Every racer needed a season pass or a youth full-day lift ticket, and a $10 cash bib deposit.</p>",
          "<h3>Schedule</h3>",
          "<ul><li>8:30 to 10:00 am: registration and race packet pickup, bottom level of the lodge</li><li>11:00 am: snowboarders, all ages</li><li>12:00 pm: skiers 6 and under</li><li>1:00 pm: skiers 7 to 9</li><li>2:00 pm: skiers 10 to 12</li></ul>",
          "<p>Awards and a raffle for every competitor followed in the base area. Questions: call the ticket office at (208) 673-5599, ext. 2.</p>",
        ].join(""),
        kind: "race",
        startsAt: t("2026-02-28T08:30"),
        endsAt: t("2026-02-28T15:00"),
        location: "Buttermilk",
        priceText: "$35 in advance, $45 on race day",
        status: "published",
        everLive: true,
      },
    ]);

    const posts = await tx
      .insert(schema.posts)
      .values([
        {
          slug: "free-learn-to-ski-or-ride-day",
          title: "Free Learn to Ski or Ride Day",
          excerpt: "Never skied or snowboarded? On Saturday, December 12, your gear, lesson, and Magic Carpet ticket are on us.",
          body: [
            "<p>Calling adventurous Idahoans who have never skied or snowboarded. We have a little freebie for you.</p>",
            "<p>On Saturday, December 12, we're holding our annual Free Learn to Ski or Ride event at Pomerelle. We teach thousands of skiers and snowboarders each season and are known for some of Idaho's best learning terrain.</p>",
            "<p>Guests must be never-evers and 7 or older. You'll get a ski or snowboard equipment package, a 1.5-hour group lesson, and a Magic Carpet ticket (chairlifts not included).</p>",
            "<p>Check-in starts at 9:00 am at the ticket office; lessons start at 10:30 am at the Magic Carpet. The gear, lesson, and ticket are free; the RFID card you need is $5.</p>",
            '<p><a href="/events/free-learn-to-ski-or-ride-day">See the event details</a></p>',
          ].join(""),
          author: "Pomerelle",
          status: "published",
          publishAt: new Date("2026-12-08T21:34:40Z"),
          everLive: true,
        },
        {
          slug: "black-friday-sale",
          title: "Black Friday sale on ticket packs",
          excerpt: "Thankful for this mountain, and grateful for you. Savings on our transferable ticket packs this Thanksgiving weekend.",
          body: [
            "<p>Thankful for this mountain. Grateful for you.</p>",
            '<p>For the families who make Pomerelle a tradition, the friends who always say "one more run," and everyone who chooses to spend a little winter with us: thank you.</p>',
            "<p>This Thanksgiving weekend we're sharing a little appreciation with savings on our transferable ticket packs. Give them as a gift, split them with friends, or save them for your own mountain days.</p>",
            "<p>Winter's better up here. And it's better with you.</p>",
          ].join(""),
          author: "Pomerelle",
          status: "published",
          publishAt: new Date("2026-11-26T23:52:21Z"),
          everLive: true,
        },
        {
          slug: "season-pass-sale",
          title: "Season pass sale",
          excerpt: "More days, more nights, and no blackout dates. Early-bird passes were up to $120 off through September 30.",
          body: [
            "<p>A Pomerelle season pass means more days, more nights, and more chances to ski. We're open 7 days a week with night skiing 5 nights a week, and there are no blackout dates.</p>",
            "<h3>Early-bird sale (ended September 30)</h3>",
            "<ul><li>Ages 13+: $499</li><li>Youth 7 to 12: $349</li><li>Military: $459</li><li>Senior 70+: $259</li><li>Kids 6 and under: free</li></ul>",
            "<h3>Last-chance sale (ended October 31)</h3>",
            "<ul><li>Ages 13+: $539</li><li>Youth 7 to 12: $369</li><li>Military: $499</li><li>Senior 70+: $269</li><li>Kids 6 and under: free</li></ul>",
            "<p>Passes could be paid in full or in 3 payments: at purchase, October 15, and November 15. Passes must be paid in full before use.</p>",
            '<p><a href="/season-passes">See this season\'s pass prices</a></p>',
          ].join(""),
          author: "Pomerelle",
          status: "published",
          publishAt: new Date("2026-09-12T10:08:48Z"),
          everLive: true,
        },
        {
          slug: "kids-day-race-2026",
          title: "Kids Day Race, Saturday, February 28",
          excerpt: "Our annual slalom race for young skiers and boarders, with heats by age, awards, and a raffle.",
          body: '<p>Our annual Kids Day Competition is a fun alpine slalom race for our youth skiers and boarders. <a href="/events/kids-day-race-2026">See the schedule and details</a>.</p>',
          author: "Pomerelle",
          status: "published",
          publishAt: new Date("2026-02-22T01:49:39Z"),
          everLive: true,
        },
      ])
      .returning({ id: schema.posts.id, slug: schema.posts.slug });

    // Old post addresses (pomerelle.com/post/<slug>) that changed.
    const bySlug = Object.fromEntries(posts.map((p) => [p.slug, p.id]));
    await tx.insert(schema.slugRedirects).values([
      { collection: "news", fromSlug: "free-learn-to-ski-or-board-day", targetId: bySlug["free-learn-to-ski-or-ride-day"] },
      { collection: "news", fromSlug: "season-pass-sale-1-1-1", targetId: bySlug["season-pass-sale"] },
      { collection: "news", fromSlug: "kids-day-race-sat-feb-28th", targetId: bySlug["kids-day-race-2026"] },
    ]);

    await tx.insert(schema.appSettings).values({ key: "starter-content", value: { at: new Date().toISOString(), lifts: liftRows.length } });
  });
  console.log("Starter content loaded.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
