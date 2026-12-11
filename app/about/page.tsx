import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "About the hub" };

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="A place to belong, close to home"
        intro={`${site.name} is an imagined community wellbeing hub for ${site.town}, where residents can find support and each other.`}
      />
      <div className="container article-photo wide">
        <div>
          <Image
            src="/images/community-garden.jpg"
            alt="Two neighbours smiling as they work in the community garden"
            fill
            priority
            sizes="(max-width: 1000px) 100vw, 1000px"
          />
        </div>
      </div>
      <div className="container prose">
        <section>
          <h2>Why the hub exists</h2>
          <p>
            Feeling well is not only about healthcare. It also comes from having someone to talk to, somewhere to move and people who
            notice when you are not there. The hub brings those things under one roof.
          </p>
        </section>
        <section>
          <h2>What we promise</h2>
          <ul className="ticks">
            <li>Everyone is welcome, whatever their age, background or confidence online.</li>
            <li>We use plain language.</li>
            <li>You never have to share more about yourself than you want to.</li>
            <li>If we can’t help, we’ll try to find someone who can.</li>
          </ul>
        </section>
        <section>
          <h2>About this website</h2>
          <p>
            This is a demonstration website. The organisation, events and
            stories are fictional. The photographs are public-domain images of people who have no connection with the project.
          </p>
          <div className="button-row">
            <Link href="/services" className="btn btn-primary">
              Explore Services
            </Link>
            <Link href="/contact" className="btn btn-secondary">
              Contact us
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
