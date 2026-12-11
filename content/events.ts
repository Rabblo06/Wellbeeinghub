/**
 * DEMONSTRATION DATA. Events, venues and availability are invented.
 * "spacesLeft" is fixed demo data: booking does not reduce it (there is no database).
 */
import type { CategoryId } from "./categories.ts";

export type HubEvent = {
  slug: string;
  title: string;
  category: CategoryId;
  serviceSlug: string; // which service this event belongs to
  date: string; // YYYY-MM-DD
  start: string; // 24-hour HH:MM
  end: string;
  location: string;
  summary: string;
  description: string;
  bring: string;
  access: string;
  capacity: number;
  spacesLeft: number;
  image: string;
  imageAlt: string;
};

type Template = Omit<HubEvent, "slug" | "date" | "spacesLeft">;

const yoga: Template = {
  title: "Community Yoga",
  category: "physical",
  serviceSlug: "gentle-movement",
  start: "10:00",
  end: "11:00",
  location: "Main Hall, Wellnest Hub",
  summary: "An easygoing class with a seated option for every movement.",
  description:
    "Start the week with gentle stretching and breathing. Our instructor shows a seated and a standing version of each movement, so you can choose what feels right on the day.",
  bring: "Comfortable clothes and a bottle of water. Mats and chairs are provided.",
  access: "Step-free entrance, accessible toilet and hearing loop.",
  capacity: 20,
  image: "/images/community-yoga.jpg",
  imageAlt: "A woman leading a seated yoga class",
};

const mindfulness: Template = {
  title: "Mindfulness Workshop",
  category: "mental",
  serviceSlug: "mindfulness",
  start: "18:00",
  end: "19:30",
  location: "Garden Room, Wellnest Hub",
  summary: "Practise simple ways to steady your breathing and quieten a busy mind.",
  description:
    "A calm evening trying three short exercises, with time to talk about what worked. You do not need any experience, and you never have to share anything you would rather keep to yourself.",
  bring: "Nothing at all. Wear whatever you are comfortable sitting in.",
  access: "Step-free entrance and accessible toilet.",
  capacity: 12,
  image: "/images/mindfulness.jpg",
  imageAlt: "A person meditating beside calm water",
};

const coffee: Template = {
  title: "Social Coffee Morning",
  category: "social",
  serviceSlug: "coffee-mornings",
  start: "10:30",
  end: "12:00",
  location: "Hub Café, Wellnest Hub",
  summary: "Free drinks, good company and a host to welcome you in.",
  description:
    "Come for a chat. Our host will meet you at the door and find you a table. It is a relaxed way to get to know people who live near you.",
  bring: "Just yourself. A friend is welcome too.",
  access: "Step-free entrance, accessible toilet and a quiet seating area.",
  capacity: 30,
  image: "/images/coffee-morning.jpg",
  imageAlt: "Coffee and biscuits shared across a wooden table",
};

const familyDay: Template = {
  title: "Family Wellbeing Day",
  category: "family",
  serviceSlug: "family-support",
  start: "11:00",
  end: "15:00",
  location: "Pavilion, Hollow Park",
  summary: "Games, crafts and friendly advice for the whole family.",
  description:
    "Drop in at any time during the day. There are outdoor games, a craft table, healthy snacks and family workers on hand if you have a question.",
  bring: "Warm layers. Part of the day is outdoors.",
  access: "Level paths to the pavilion and an accessible toilet.",
  capacity: 60,
  image: "/images/family-day.jpg",
  imageAlt: "A family running through a sunny park",
};

const walking: Template = {
  title: "Community Walking Group",
  category: "physical",
  serviceSlug: "walking-group",
  start: "10:00",
  end: "11:15",
  location: "Meet at the Wellnest Hub entrance",
  summary: "A flat two-mile stroll through Hollow Park with a rest halfway.",
  description:
    "Walk and talk at a comfortable pace. A volunteer leads from the front and another stays at the back. We finish where we started.",
  bring: "A coat, sturdy shoes and water.",
  access: "Flat tarmac paths, suitable for wheelchairs and pushchairs.",
  capacity: 25,
  image: "/images/autumn-path.jpg",
  imageAlt: "A woodland path in autumn",
};

const cooking: Template = {
  title: "Healthy Cooking Workshop",
  category: "healthy",
  serviceSlug: "healthy-cooking",
  start: "13:00",
  end: "15:00",
  location: "Community Kitchen, Wellnest Hub",
  summary: "Cook a warming, low-cost meal together, then sit down and eat it.",
  description:
    "Chop, stir and taste with a small group. We make one main dish from affordable ingredients and share ideas for using up leftovers.",
  bring: "A container to take food home. Aprons are provided.",
  access: "Step-free kitchen with one lowered worktop.",
  capacity: 10,
  image: "/images/fresh-tomatoes.jpg",
  imageAlt: "Chopped tomatoes on a wooden board",
};

const advice: Template = {
  title: "Money and Forms Drop-in",
  category: "support",
  serviceSlug: "advice-desk",
  start: "10:00",
  end: "13:00",
  location: "Room 1, Wellnest Hub",
  summary: "Bring a letter or a form and we will work through it with you.",
  description:
    "Volunteers can help you understand official letters, fill in applications and find specialist advice. Booking holds a time for you, so you wait less.",
  bring: "Any letters or forms you want help with.",
  access: "Step-free entrance and a private room.",
  capacity: 12,
  image: "/images/neighbours-helping.jpg",
  imageAlt: "A volunteer arriving at a door with parcels",
};

function on(template: Template, slug: string, date: string, spacesLeft: number): HubEvent {
  return { ...template, slug, date, spacesLeft };
}

export const events: HubEvent[] = [
  on(yoga, "community-yoga-14-december", "2026-12-14", 8),
  on(mindfulness, "mindfulness-workshop-15-december", "2026-12-15", 3),
  on(coffee, "coffee-morning-17-december", "2026-12-17", 18),
  on(familyDay, "family-wellbeing-day-19-december", "2026-12-19", 32),
  on(walking, "walking-group-22-december", "2026-12-22", 14),
  on(cooking, "cooking-workshop-6-january", "2027-01-06", 0),
  on(yoga, "community-yoga-11-january", "2027-01-11", 15),
  on(mindfulness, "mindfulness-workshop-12-january", "2027-01-12", 9),
  on(advice, "forms-drop-in-14-january", "2027-01-14", 7),
  on(coffee, "coffee-morning-21-january", "2027-01-21", 25),
  on(walking, "walking-group-26-january", "2027-01-26", 21),
  on(cooking, "cooking-workshop-3-february", "2027-02-03", 6),
  on(yoga, "community-yoga-8-february", "2027-02-08", 17),
  on(familyDay, "family-wellbeing-day-20-february", "2027-02-20", 48),
];

export function getEvent(slug: string): HubEvent | undefined {
  return events.find((e) => e.slug === slug);
}

/** Events on or after the given day (YYYY-MM-DD), soonest first. */
export function upcomingEvents(today: string): HubEvent[] {
  return events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
}
