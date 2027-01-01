import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import Footer from "@/storefront/components/Footer";

function ContentPage({ kind }) {
  const content = {
    "our-story": [
      "A quieter kind of luxury.",
      "We create modern heirlooms for real life. Jewellery with thoughtful proportions, considered details and a point of view that feels personal.",
      "Regnor is built around the belief that the most meaningful pieces are the ones you reach for without thinking — the ones that become part of your rituals, your milestones and your everyday.",
    ],
    contact: [
      "We would love to hear from you.",
      "For product questions, order support or a little styling advice, our team is here to help.",
      "Email hello@regnor.com · WhatsApp support can be connected when a verified business number is supplied.",
    ],
    shipping: [
      "From our hands to yours.",
      "Every Regnor piece is carefully prepared and thoughtfully packed.",
      "Shipping rates, tracking and returns are presented as policy placeholders in this prototype. Connect live fulfilment and order APIs before accepting customer payments.",
    ],
    faq: [
      "A few helpful details.",
      "The answers to the things you might want to know before finding your piece.",
      "For exact product care, delivery dates, payment and return eligibility, please contact the Regnor team until live commerce services are connected.",
    ],
    privacy: [
      "Your trust matters.",
      "We believe personal details deserve thoughtful care.",
      "Your account, shopping bag and wishlist are stored on our server. Your sign-in session is stored in your browser. No analytics or payment gateway is configured. Publish a reviewed privacy policy before launch.",
    ],
    journal: [
      "Notes on the considered.",
      "Ideas, inspiration and the little details that make a piece your own.",
      "The Regnor Journal is a visual content placeholder until editorial CMS content is available.",
    ],
  };
  const c = content[kind] || content["our-story"];
  return (
    <>
      <main className="content-page">
        <div className="content-image">
          <img src="https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1300&q=85" />
        </div>
        <div className="content-copy">
          <span className="eyebrow">REGNOR / {kind.toUpperCase()}</span>
          <h1>{c[0]}</h1>
          <p className="lead">{c[1]}</p>
          <p>{c[2]}</p>
          <Link to="/shop" className="btn btn-dark">
            Explore the collection <ArrowRight size={15} />
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default ContentPage;
