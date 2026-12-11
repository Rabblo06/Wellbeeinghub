/**
 * DEMONSTRATION DATA. These services are invented for the prototype.
 * To add a service, copy one block and change the values.
 */
import type { CategoryId } from "./categories.ts";

export type Service = {
  slug: string;
  title: string;
  category: CategoryId;
  summary: string;
  description: string;
  offers: string[];
  audience: string;
  access: string[]; // steps, in order
  when: string;
  cost: string;
  keywords: string[]; // extra words people might search for
  image: string;
  imageAlt: string;
};

export const services: Service[] = [
  {
    slug: "listening-sessions",
    title: "One-to-one listening sessions",
    category: "mental",
    summary: "Thirty unhurried minutes with a trained volunteer who is there to listen.",
    description:
      "Sometimes it helps to say things out loud. Our volunteers offer a quiet room, a hot drink and their full attention. This is not therapy or medical care, but they can help you find those if you want them.",
    offers: ["A private, quiet room", "The same volunteer each week where possible", "Help finding other support if you need it"],
    audience: "Adults aged 18 and over who are feeling stressed, low, worried or alone.",
    access: ["Contact the hub by phone or with the contact form.", "We arrange a time that suits you.", "Come along. You can bring someone with you."],
    when: "Tuesdays and Thursdays, 2pm to 6pm",
    cost: "Free",
    keywords: ["anxiety", "stress", "depression", "talk", "counselling", "worry", "low mood", "mental health"],
    image: "/images/outdoor-calm.jpg",
    imageAlt: "An older man sitting cross-legged outdoors with his eyes closed",
  },
  {
    slug: "mindfulness",
    title: "Mindfulness for beginners",
    category: "mental",
    summary: "Simple breathing and attention exercises you can use on a busy day.",
    description:
      "A relaxed group where you try short exercises together. Sit on a chair or a cushion, join in with as much as you like, and leave with one or two things to practise at home.",
    offers: ["Guided breathing exercises", "Handouts in large print", "No experience needed"],
    audience: "Anyone aged 16 and over who would like to feel calmer.",
    access: ["Pick a workshop from the events page.", "Book your place online or by phone.", "Arrive five minutes early to settle in."],
    when: "One workshop each month, Tuesday evening",
    cost: "Free",
    keywords: ["meditation", "breathing", "calm", "sleep", "relax", "stress", "anxiety", "mental health"],
    image: "/images/mindfulness.jpg",
    imageAlt: "A person meditating on a rock beside calm water",
  },
  {
    slug: "gentle-movement",
    title: "Gentle yoga and movement",
    category: "physical",
    summary: "Seated and standing movement for every body, led at an easy pace.",
    description:
      "Stretch, balance and breathe in a friendly class. Every movement has a seated version, and nobody is expected to keep up with anybody else.",
    offers: ["Seated options for every exercise", "Mats and chairs provided", "A cup of tea afterwards"],
    audience: "Adults of any age or fitness level, including people who have not exercised for a while.",
    access: ["Choose a class from the events page.", "Book a place for yourself and a friend if you like.", "Wear anything comfortable."],
    when: "Monday mornings",
    cost: "Free",
    keywords: ["yoga", "exercise", "fitness", "stretch", "chair yoga", "older people", "mobility"],
    image: "/images/community-yoga.jpg",
    imageAlt: "A woman leading a seated yoga class",
  },
  {
    slug: "walking-group",
    title: "Community walking group",
    category: "physical",
    summary: "A sociable walk of about two miles, with a bench stop halfway.",
    description:
      "We set off from the hub entrance and follow flat paths through Hollow Park. A volunteer walks at the back so no one is left behind.",
    offers: ["Flat, step-free route", "Volunteer walk leaders", "Dogs on leads welcome"],
    audience: "Anyone who can manage a gentle 45-minute walk. Wheelchairs and pushchairs are welcome.",
    access: ["Book a walk from the events page, or just turn up.", "Meet at the hub entrance ten minutes before.", "Bring a coat and sturdy shoes."],
    when: "Every other Tuesday morning",
    cost: "Free",
    keywords: ["walk", "outdoors", "exercise", "park", "nature", "fresh air", "lonely"],
    image: "/images/autumn-path.jpg",
    imageAlt: "A woodland path in autumn",
  },
  {
    slug: "family-support",
    title: "Family support sessions",
    category: "family",
    summary: "Space to talk about parenting or caring while children play nearby.",
    description:
      "Our family worker can help with routines, school worries and finding childcare or benefits advice. A supervised play corner means you can talk without interruption.",
    offers: ["Drop-in conversations with a family worker", "Supervised play corner", "Links to local childcare and school help"],
    audience: "Parents, grandparents and carers of children up to 16.",
    access: ["Drop in on a Wednesday morning.", "Or contact us to arrange a private time.", "Bring the children with you."],
    when: "Wednesdays, 9.30am to 12pm",
    cost: "Free",
    keywords: ["parents", "children", "kids", "parenting", "childcare", "carers", "school"],
    image: "/images/family-day.jpg",
    imageAlt: "A family running through a sunny park",
  },
  {
    slug: "befriending",
    title: "Neighbour befriending",
    category: "social",
    summary: "A regular visit or phone call from a volunteer who lives nearby.",
    description:
      "We match you with a volunteer who shares some of your interests. You decide together whether to meet for a walk, a visit or a weekly chat on the phone.",
    offers: ["A weekly visit or call", "Volunteers who have completed background checks", "You can pause or stop at any time"],
    audience: "Adults who would like more company, especially those who find it hard to get out.",
    access: ["Contact the hub and tell us a little about what you enjoy.", "We introduce you to a volunteer.", "Agree a time that works for you both."],
    when: "Arranged to suit you",
    cost: "Free",
    keywords: ["lonely", "loneliness", "isolation", "company", "visit", "phone call", "friend", "older people"],
    image: "/images/neighbours-helping.jpg",
    imageAlt: "A volunteer arriving at a door with parcels",
  },
  {
    slug: "coffee-mornings",
    title: "Social coffee mornings",
    category: "social",
    summary: "Drop in, grab a drink and join whichever table looks friendly.",
    description:
      "A host welcomes everyone at the door and introduces you to people, so coming on your own is easy. Stay for ten minutes or the whole morning.",
    offers: ["Free tea, coffee and biscuits", "A volunteer host to welcome you", "A quiet table if you prefer"],
    audience: "Everyone. Come alone or bring a friend.",
    access: ["Check the next date on the events page.", "Booking helps us know numbers, but you can just turn up.", "Look for the host by the door."],
    when: "Third Thursday of the month",
    cost: "Free",
    keywords: ["coffee", "tea", "meet people", "friends", "lonely", "chat", "social"],
    image: "/images/coffee-hands.jpg",
    imageAlt: "Three people clinking coffee cups together",
  },
  {
    slug: "healthy-cooking",
    title: "Healthy cooking on a budget",
    category: "healthy",
    summary: "Cook a simple, affordable meal together and take the recipe home.",
    description:
      "Hands-on sessions using everyday ingredients. We cook, we eat, and we share tips for stretching a food budget further.",
    offers: ["All ingredients and equipment", "Recipes to take home", "Vegetarian option every time"],
    audience: "Adults of all cooking abilities. Tell a volunteer about any allergies when you arrive.",
    access: ["Choose a workshop from the events page.", "Book your place.", "Bring a container for leftovers."],
    when: "One workshop each month",
    cost: "Free",
    keywords: ["food", "cooking", "diet", "nutrition", "recipes", "budget", "eat well"],
    image: "/images/cooking-class.jpg",
    imageAlt: "Hands slicing a red pepper",
  },
  {
    slug: "advice-desk",
    title: "Money and forms advice desk",
    category: "support",
    summary: "Friendly help with bills, benefits letters and application forms.",
    description:
      "Bring the letter or form that is bothering you. A volunteer will go through it with you and, where needed, point you to a specialist adviser.",
    offers: ["Help reading official letters", "Help filling in forms", "Referral to specialist debt advice"],
    audience: "Any Fernhollow resident.",
    access: ["Come to the drop-in, no appointment needed.", "Bring any letters or forms.", "We will take it one step at a time."],
    when: "Thursdays, 10am to 1pm",
    cost: "Free",
    keywords: ["money", "debt", "benefits", "bills", "forms", "advice", "housing", "cost of living"],
    image: "/images/volunteers-planting.jpg",
    imageAlt: "Volunteers working together in a garden",
  },
  {
    slug: "digital-help",
    title: "Get online with confidence",
    category: "support",
    summary: "Patient, one-to-one help with phones, tablets and websites.",
    description:
      "Learn to video call family, book appointments online or stay safe from scams. Bring your own device or borrow one of ours.",
    offers: ["One-to-one help", "Devices to borrow during the session", "Advice on spotting scams"],
    audience: "Anyone who feels unsure using a phone, tablet or computer.",
    access: ["Phone the hub to reserve a slot.", "Bring your device if you have one.", "Ask any question. None is too small."],
    when: "Friday afternoons",
    cost: "Free",
    keywords: ["computer", "internet", "phone", "tablet", "digital", "online", "technology", "older people"],
    image: "/images/community-garden.jpg",
    imageAlt: "Two neighbours working side by side and smiling",
  },
];

export function getService(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}
