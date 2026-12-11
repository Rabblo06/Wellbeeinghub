"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";

const steps = [
  {
    title: "Pick an activity",
    text: "Browse the calendar or filter by what you need. Every session shows how many places are left.",
    caption: "Choose an event",
  },
  {
    title: "Tell us who’s coming",
    text: "Just a name, an email address and the number of places. We never ask about your health.",
    caption: "Your details",
  },
  {
    title: "Check it, then confirm",
    text: "See everything on one screen and change anything you like before you send it.",
    caption: "Review",
  },
  {
    title: "Keep your reference",
    text: "Your booking reference appears straight away, with a copy sent to your email.",
    caption: "Confirmed",
  },
];

/** A small drawing of each booking screen. Purely illustrative. */
function Preview({ step }: { step: number }) {
  if (step === 0)
    return (
      <ul className="mock-list">
        {["Community Yoga", "Mindfulness Workshop", "Social Coffee Morning"].map((name, i) => (
          <li key={name} className={i === 0 ? "picked" : ""}>
            <span className="mock-radio" />
            {name}
          </li>
        ))}
      </ul>
    );
  if (step === 1)
    return (
      <div className="mock-form">
        <span>Full name</span>
        <i>Alex Example</i>
        <span>Email address</span>
        <i>alex@example.com</i>
        <span>Places</span>
        <i>2</i>
      </div>
    );
  if (step === 2)
    return (
      <div className="mock-review">
        <p>
          <span>Event</span> Community Yoga
        </p>
        <p>
          <span>Name</span> Alex Example
        </p>
        <p>
          <span>Places</span> 2
        </p>
        <b>Confirm booking</b>
      </div>
    );
  return (
    <div className="mock-done">
      <span className="mock-tick">
        <Check size={34} strokeWidth={3} />
      </span>
      <strong>You’re booked</strong>
      <span>Reference WN-EXAMPLE</span>
    </div>
  );
}

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  // Whichever step is crossing the middle of the screen drives the picture.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.step));
        }
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    items.current.forEach((item) => item && observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <section className="section how" aria-labelledby="how-title">
      <div className="container">
        <div className="how-head">
          <h2 id="how-title">
            <span>From “maybe” to booked,</span> <span className="soft">in about a minute.</span>
          </h2>
          <Link href="/book" className="btn btn-primary">
            Start a booking
          </Link>
        </div>

        <div className="how-grid">
          <ol className="how-steps">
            {steps.map((step, i) => (
              <li
                key={step.title}
                data-step={i}
                className={i === active ? "active" : ""}
                ref={(el) => {
                  items.current[i] = el;
                }}
              >
                <span className="how-number" aria-hidden="true">
                  0{i + 1}
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>

          <div className="how-visual" aria-hidden="true">
            <div className="how-stack">
              <div className="how-back" />
              {/* Changing the key replays the entrance animation. */}
              <div className="how-card" key={active}>
                <p className="how-caption">{steps[active].caption}</p>
                <Preview step={active} />
              </div>
            </div>
            <div className="how-dots">
              {steps.map((step, i) => (
                <span key={step.title} className={i === active ? "on" : ""} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
