/**
 * Brand and contact details in ONE place.
 * Change the name here (or set NEXT_PUBLIC_SITE_NAME) and the whole site updates.
 * All contact details are fictional. 01632 960xxx is a UK range reserved for fiction.
 */
export const site = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "Wellnest",
  tagline: "Community Wellbeing Hub",
  town: "Fernhollow",
  description:
    "A friendly place in Fernhollow to find wellbeing support, join local activities and meet your neighbours.",
  email: "hello@wellnest.example",
  phone: "01632 960 123",
  phoneLink: "+441632960123",
  address: ["12 Meadow Row", "Fernhollow", "FH1 4WN"],
  openingHours: [
    { days: "Monday to Thursday", hours: "9am to 7pm" },
    { days: "Friday", hours: "9am to 5pm" },
    { days: "Saturday", hours: "10am to 3pm" },
    { days: "Sunday", hours: "Closed" },
  ],
} as const;

export const navLinks = [
  { href: "/services", label: "Services" },
  { href: "/events", label: "Events" },
  { href: "/news", label: "News" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;
