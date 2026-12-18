import { storeLinks } from "@/content/store";

export type NavGroup = { label: string; href: string; links: { label: string; href: string; note?: string }[] };

/** The site map, shared by the header menu and the footer. */
export const navGroups: NavGroup[] = [
  {
    label: "Snow report",
    href: "/conditions",
    links: [
      { label: "Snow report and weather", href: "/conditions" },
      { label: "Trail map", href: "/trail-map" },
      { label: "Terrain parks", href: "/terrain-parks" },
    ],
  },
  {
    label: "The mountain",
    href: "/the-mountain",
    links: [
      { label: "About the mountain", href: "/the-mountain" },
      { label: "Plan your visit", href: "/plan-your-visit" },
      { label: "Rentals", href: "/rentals" },
    ],
  },
  {
    label: "Tickets",
    href: "/tickets",
    links: [
      { label: "Lift tickets", href: "/tickets" },
      { label: "Season passes", href: "/season-passes" },
      { label: "School program", href: "/school-groups" },
    ],
  },
  {
    label: "Lessons",
    href: "/lessons",
    links: [
      { label: "Group and private lessons", href: "/lessons" },
      { label: "Ladies Day", href: "/lessons#ladies-day" },
    ],
  },
  {
    label: "Events",
    href: "/events",
    links: [
      { label: "Events", href: "/events" },
      { label: "News", href: "/news" },
    ],
  },
];

export const secondaryLinks = [
  { label: "Contact", href: "/contact" },
  { label: "Work here", href: "/jobs" },
  { label: "Privacy", href: "/privacy" },
];

export const buyTicketsHref = storeLinks.tickets;
