import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="Privacy information" intro="What this prototype collects, why, and where it goes." />
      <div className="container prose">
        <section>
          <h2>What we ask for</h2>
          <ul className="ticks">
            <li>Event booking: your name, email address, chosen event and number of places.</li>
            <li>Contact form: your name, email address, topic and message.</li>
            <li>Newsletter: your email address and your agreement to receive it.</li>
          </ul>
          <p>We never ask for medical information. Please don’t include any.</p>
        </section>
        <section>
          <h2>What happens to it</h2>
          <p>
            When you submit a form, the details are emailed to the website owner. If you book an event, we also email you a
            confirmation. Email is delivered by a service called Resend when the site is in live mode. In test mode, nothing is sent
            and messages are saved as files on the computer running the site.
          </p>
          <p>The website has no database, no advertising and no tracking cookies.</p>
        </section>
        <section>
          <h2>In your browser</h2>
          <p>
            While you book, your answers are kept in this browser tab so you don’t lose them if the page reloads. They are removed
            when you close the tab.
          </p>
        </section>
        <section>
          <h2>Spam protection</h2>
          <p>To stop abuse, the server briefly remembers a scrambled version of your network address and how often forms are sent.</p>
        </section>
        <section>
          <h2>Your choices</h2>
          <p>You can ask for your details to be deleted, or unsubscribe from the newsletter, by contacting the website owner.</p>
        </section>
      </div>
    </>
  );
}
