import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Accessibility" };

export default function AccessibilityPage() {
  return (
    <>
      <PageHeader title="Accessibility" intro="We want everyone to be able to use this website. Here is what we have done, and what still needs checking." />
      <div className="container prose">
        <section>
          <h2>What you can do on this site</h2>
          <ul className="ticks">
            <li>Use everything with a keyboard. A thick outline shows where you are.</li>
            <li>Skip straight to the main content with the first Tab press.</li>
            <li>Zoom your browser to 200% without losing content.</li>
            <li>Turn on “reduce motion” in your device settings to switch animations off.</li>
          </ul>
        </section>
        <section>
          <h2>The standard we aim for</h2>
          <p>
            We are aiming for the Web Content Accessibility Guidelines (WCAG) 2.2, level AA. We have not had a full independent audit
            and do not claim complete compliance. Automated tools can only find some problems.
          </p>
        </section>
        <section>
          <h2>Still to be checked</h2>
          <p>The site has not yet been tested with disabled users or across a range of screen readers.</p>
        </section>
        <section>
          <h2>Tell us about a problem</h2>
          <p>
            If something is hard to use, <Link href="/contact?topic=Accessibility">send us a message</Link> and say which page it was.
          </p>
        </section>
      </div>
    </>
  );
}
