/**
 * DEMONSTRATION DATA. All articles are original and invented.
 * Stories marked illustrative: true do not describe real people or real events.
 */
export type Article = {
  slug: string;
  title: string;
  category: "News" | "Community story" | "Wellbeing tips" | "Announcement";
  date: string; // YYYY-MM-DD
  summary: string;
  body: { heading?: string; text: string }[];
  image: string;
  imageAlt: string;
  illustrative?: boolean;
};

export const articleCategories = ["News", "Community story", "Wellbeing tips", "Announcement"] as const;

export const articles: Article[] = [
  {
    slug: "a-garden-that-grows-neighbours",
    title: "A garden that grows neighbours",
    category: "Community story",
    date: "2026-12-04",
    illustrative: true,
    summary: "How a patch of rough ground behind the hub could become the place where a street gets to know itself.",
    body: [
      { text: "In this example story, Sam moved to Fernhollow in spring and knew nobody. A leaflet about a gardening morning was the first local thing that did not ask for money or a login." },
      { heading: "Starting small", text: "The first week was mostly pulling weeds. Nobody had to make conversation, because there was always something to hold, carry or dig. By the third week, people were saving each other seedlings." },
      { heading: "More than vegetables", text: "A shared job gives people a reason to come back. Sam started arriving early to put the kettle on, and now walks to the shops with a neighbour two doors down." },
      { heading: "Join in", text: "You do not need to know anything about gardening. Ask at the front desk, or send us a message through the contact page." },
    ],
    image: "/images/community-garden.jpg",
    imageAlt: "Two neighbours kneeling in a vegetable garden",
  },
  {
    slug: "winter-opening-hours",
    title: "Our opening hours over the winter break",
    category: "Announcement",
    date: "2026-12-08",
    summary: "The hub is closed from 24 December to 1 January. Here is where to turn if you need help while we are away.",
    body: [
      { text: "The hub will close at 5pm on 23 December and reopen at 9am on 4 January. Online booking stays open for events in the new year." },
      { heading: "If you need help while we are closed", text: "In an emergency call 999. For urgent medical advice call NHS 111. If you need someone to talk to, Samaritans are free to call on 116 123, day or night." },
    ],
    image: "/images/evening-walk.jpg",
    imageAlt: "An adult and child walking beside a lake at sunset",
  },
  {
    slug: "five-ways-to-keep-moving-in-winter",
    title: "Five gentle ways to keep moving this winter",
    category: "Wellbeing tips",
    date: "2026-11-27",
    summary: "Short, low-effort ideas for the weeks when it is dark by half past four.",
    body: [
      { text: "You do not need a gym or special kit. Pick one idea that sounds easy and try it for a few days. If you have a health condition, check with a health professional before starting something new." },
      { heading: "1. Walk while it is light", text: "Ten minutes around the block at lunchtime counts." },
      { heading: "2. Stretch while the kettle boils", text: "Roll your shoulders and reach up towards the ceiling." },
      { heading: "3. Put on one song", text: "Move however you like until it finishes." },
      { heading: "4. Stand up between programmes", text: "A short stand and shuffle breaks up a long sit." },
      { heading: "5. Make it a date", text: "Arrange to walk with someone. It is much harder to cancel on a friend." },
    ],
    image: "/images/autumn-path.jpg",
    imageAlt: "A woodland path in autumn",
  },
  {
    slug: "what-happens-at-a-coffee-morning",
    title: "Nervous about coming alone? What happens at a coffee morning",
    category: "News",
    date: "2026-11-20",
    summary: "Walking into a room of strangers is hard. Here is exactly what to expect, from the door to your first cup.",
    body: [
      { heading: "At the door", text: "A volunteer host will say hello and ask your first name. That is the only thing you will be asked." },
      { heading: "Finding a seat", text: "The host walks with you to a table. If you would rather sit quietly with a newspaper, there is a table for that too." },
      { heading: "Leaving", text: "Stay as long or as short as you like. Nobody takes a register." },
    ],
    image: "/images/coffee-morning.jpg",
    imageAlt: "Coffee and biscuits on a wooden table",
  },
  {
    slug: "learning-to-cook-again",
    title: "Learning to cook for one",
    category: "Community story",
    date: "2026-11-12",
    illustrative: true,
    summary: "An example of how a cooking session might help someone who has lost interest in making meals.",
    body: [
      { text: "In this example story, Jo had cooked for a family for thirty years. Cooking for one felt pointless, so most evenings were toast." },
      { heading: "A reason to chop an onion", text: "At the cooking workshop, Jo was the one showing others how to hold a knife. Being useful again mattered more than the recipe." },
      { heading: "What changed", text: "Jo now makes a pot of soup on Sundays and takes half to a neighbour." },
    ],
    image: "/images/cooking-class.jpg",
    imageAlt: "Hands slicing a red pepper",
  },
  {
    slug: "walk-leaders-wanted",
    title: "Could you lead a walk?",
    category: "Announcement",
    date: "2026-11-05",
    summary: "We are looking for friendly volunteers to join our walking group as leaders and back-markers.",
    body: [
      { text: "If you can spare a Tuesday morning twice a month and enjoy a chat, we would love to hear from you. Training and a high-visibility jacket are provided." },
      { heading: "How to apply", text: "Send us a message through the contact page and choose Volunteering as the topic." },
    ],
    image: "/images/volunteers-planting.jpg",
    imageAlt: "Volunteers working together outdoors",
  },
];

export function getArticle(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}

export function relatedArticles(article: Article, count = 3): Article[] {
  const others = articles.filter((a) => a.slug !== article.slug);
  const sameCategory = others.filter((a) => a.category === article.category);
  const rest = others.filter((a) => a.category !== article.category);
  return [...sameCategory, ...rest].slice(0, count);
}
