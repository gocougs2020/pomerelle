/**
 * Prices as published on pomerelle.com in December 2026 (2026–27 season).
 * Tax is not included unless a note says so. When prices change, edit them
 * here; they appear on the tickets, passes, lessons, and rentals pages.
 */

export type PriceRow = { label: string; detail?: string; online?: string; window?: string; price?: string };

export const dayTickets: { heading: string; hours: string; rows: PriceRow[] }[] = [
  {
    heading: "Full day",
    hours: "9 am to 4 pm",
    rows: [
      { label: "Ages 13 and up", online: "$58", window: "$73" },
      { label: "Youth 7 to 12", online: "$45", window: "$60" },
      { label: "Senior 70+", online: "$35", window: "$50" },
      { label: "Military", online: "$53", window: "$68" },
      { label: "Kids 6 and under", online: "Free", window: "$15" },
      { label: "Magic Carpet only", online: "$28", window: "$43" },
    ],
  },
  {
    heading: "Half day",
    hours: "12:30 to 4 pm",
    rows: [
      { label: "Ages 13 and up", online: "$50", window: "$65" },
      { label: "Youth 7 to 12", online: "$40", window: "$55" },
      { label: "Kids 6 and under", online: "Free", window: "$15" },
    ],
  },
  {
    heading: "Night",
    hours: "4 to 9 pm, Tuesday through Saturday",
    rows: [
      { label: "Night, all ages", online: "$30", window: "$45" },
      { label: "Day and night (9 am to 9 pm), all ages", online: "$64", window: "$79" },
    ],
  },
];

export const seasonPasses: PriceRow[] = [
  { label: "Ages 13 and up", price: "$619" },
  { label: "Military", price: "$559" },
  { label: "Youth 7 to 12", price: "$399" },
  { label: "Senior 70+", price: "$299" },
  { label: "Kids 6 and under", price: "Free", detail: "RFID card sold separately if needed" },
];

export const ticketPacks = [
  { label: "Classic 10", detail: "10 transferable full-day tickets", adult: "$499", youth: "$389" },
  { label: "Classy 5", detail: "5 transferable full-day tickets", adult: "$265", youth: "$199" },
];

export const passProtection = {
  price: "$25",
  schedule: [
    { when: "Before the season begins", refund: "100% refund" },
    { when: "Opening day to December 31", refund: "75% credit" },
    { when: "January 1 to 31", refund: "50% credit" },
    { when: "February 1 to 28", refund: "25% credit" },
    { when: "March 1 to the end of the season", refund: "No credit" },
  ],
  deadline: "March 1, 2027",
};

export const lessons = {
  group: [
    { label: "Group lesson (1.5 hours), ages 7+", price: "$55" },
    { label: "Group lesson plus rental package, ages 7+", price: "$75" },
  ],
  private: [
    { label: "Private lesson (1 hour), all ages", price: "$95" },
    { label: "Private lesson for 2, same ability, ages 7+", price: "$140" },
    { label: "Private lesson for 3, same ability, ages 7+", price: "$190" },
  ],
  ladiesDay: "$219",
};

export const rentals: { heading: string; rows: PriceRow[] }[] = [
  {
    heading: "Skis",
    rows: [
      { label: "Ski package", detail: "Skis, boots, poles, and helmet", price: "$35" },
      { label: "Ski rental plus group lesson", detail: "Saves $15", price: "$75" },
      { label: "Skis only", price: "$25" },
      { label: "Ski boots only", price: "$15" },
      { label: "Poles only", price: "$15" },
    ],
  },
  {
    heading: "Snowboards",
    rows: [
      { label: "Snowboard package", detail: "Board, boots, and helmet", price: "$35" },
      { label: "Snowboard rental plus group lesson", detail: "Saves $15", price: "$75" },
      { label: "Snowboard only", price: "$25" },
      { label: "Snowboard boots only", price: "$15" },
    ],
  },
  {
    heading: "Kids 6 and under",
    rows: [
      { label: "Ski package", detail: "Skis, boots, poles, and helmet", price: "$15" },
      { label: "Snowboard package", detail: "Board, boots, and helmet", price: "$15" },
    ],
  },
  {
    heading: "Other rentals",
    rows: [
      { label: "Helmet", price: "$15" },
      { label: "Snowshoes", price: "$15" },
    ],
  },
  {
    heading: "Tune, wax, and repair",
    rows: [
      { label: "Full tune", price: "$50" },
      { label: "Hot wax", price: "$30" },
      { label: "Quick wax", price: "$15" },
    ],
  },
];

export const RFID_CARD = "$5";

/** How much less each day or night ticket costs online than at the window (see dayTickets). */
export const ONLINE_SAVINGS = "$15";
