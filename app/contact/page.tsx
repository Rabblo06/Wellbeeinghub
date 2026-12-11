import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/forms/ContactForm";
import { PageHeader } from "@/components/PageHeader";
import { faqs } from "@/content/faqs";
import { site } from "@/lib/site";
import { contactTopics } from "@/lib/validation";

export const metadata: Metadata = { title: "Contact and support" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic } = await searchParams;
  const initialTopic = (contactTopics as readonly string[]).includes(topic ?? "") ? topic! : "";

  return (
    <>
      <PageHeader title="We’re here to help" intro="Ask a question, tell us what you’re looking for, or just say hello. You don’t need to know which service you need." />

      <div className="container contact-grid">
        <section aria-labelledby="form-title">
          <h2 id="form-title">Send us a message</h2>
          <ContactForm key={initialTopic} initialTopic={initialTopic} />
        </section>

        <aside aria-label="Other ways to reach us" className="contact-details">
          <div className="fact-panel">
            <h2>Other ways to reach us</h2>
            <ul className="contact-list">
              <li>
                <Phone aria-hidden="true" size={20} />
                <a href={`tel:${site.phoneLink}`}>{site.phone}</a>
              </li>
              <li>
                <Mail aria-hidden="true" size={20} />
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </li>
              <li>
                <MapPin aria-hidden="true" size={20} />
                <span>{site.address.join(", ")}</span>
              </li>
            </ul>
            <p className="demo-note">These contact details are fictional.</p>
          </div>
          <div className="fact-panel">
            <h2>Opening hours</h2>
            <table className="hours">
              <tbody>
                {site.openingHours.map((h) => (
                  <tr key={h.days}>
                    <th scope="row">{h.days}</th>
                    <td>{h.hours}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </aside>
      </div>

      <section className="section section-white" aria-labelledby="faq-title">
        <div className="container split">
          <div className="split-intro">
            <h2 id="faq-title">Common questions</h2>
            <p>Quick answers to what people ask us most.</p>
          </div>
          <div className="faq-list">
            {faqs.map((f) => (
              <details key={f.q} className="accordion">
                <summary>
                  {f.q}
                  <ChevronDown aria-hidden="true" size={20} />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="support-title">
        <div className="container">
          <h2 id="support-title">Support available in the community</h2>
          <ul className="support-links">
            {[
              ["mental", "Someone to talk to", "Listening sessions and mindfulness."],
              ["support", "Money, forms and getting online", "Practical help from patient volunteers."],
              ["family", "Help for families", "Advice and a play corner for the children."],
              ["social", "Company and friendship", "Coffee mornings and befriending."],
            ].map(([category, title, text]) => (
              <li key={category}>
                <h3>
                  <Link href={`/services?category=${category}`}>{title}</Link>
                </h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
