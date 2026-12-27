import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, Package, Building2, Gem } from "lucide-react";

import SectionHeading from "@/storefront/components/SectionHeading";
import Footer from "@/storefront/components/Footer";

function Wholesale() {
  const [form, setForm] = useState({
      company: "",
      name: "",
      email: "",
      phone: "",
      country: "India",
      website: "",
      message: "",
    }),
    [sent, setSent] = useState(false);
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  return (
    <>
      <main>
        <section className="wholesale-hero">
          <div>
            <span className="eyebrow">REGNOR / TRADE</span>
            <h1>
              Beautiful things.
              <br />
              <em>Better business.</em>
            </h1>
            <p>
              A considered jewellery collection for retailers who believe in
              thoughtful design, lasting quality and pieces with a point of
              view.
            </p>
            <a href="#trade-enquiry" className="btn btn-light">
              Become a stockist <ArrowRight size={15} />
            </a>
          </div>
          <img src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1200&q=85" />
        </section>
        <section className="section trade-benefits">
          <SectionHeading
            eyebrow="A PARTNERSHIP WITH PURPOSE"
            title="Made for the way you do business."
          />
          <div className="benefit-grid">
            <div>
              <Gem />
              <h3>Curated collections</h3>
              <p>
                A coherent assortment designed to sit beautifully in your store.
              </p>
            </div>
            <div>
              <Building2 />
              <h3>Retailer-first support</h3>
              <p>
                A dedicated trade conversation around your store, customers and
                goals.
              </p>
            </div>
            <div>
              <Package />
              <h3>Clear order planning</h3>
              <p>
                Wholesale pricing, minimums and availability shared after
                account approval.
              </p>
            </div>
          </div>
        </section>
        <section className="trade-process">
          <div>
            <span className="eyebrow">HOW IT WORKS</span>
            <h2>
              A thoughtful start
              <br />
              <em>to something lasting.</em>
            </h2>
          </div>
          <ol>
            <li>
              <b>01</b>
              <div>
                <h3>Tell us about your store</h3>
                <p>Share your business details through the enquiry form.</p>
              </div>
            </li>
            <li>
              <b>02</b>
              <div>
                <h3>Our team reviews your enquiry</h3>
                <p>
                  Trade applications are invitation/approval based. This
                  prototype does not submit or approve a B2B account.
                </p>
              </div>
            </li>
            <li>
              <b>03</b>
              <div>
                <h3>Access your trade edit</h3>
                <p>
                  Approved partners will need authenticated wholesale pricing,
                  MOQ and order APIs before a live trade portal can be enabled.
                </p>
              </div>
            </li>
          </ol>
        </section>
        <section className="section trade-form-section" id="trade-enquiry">
          <div>
            <span className="eyebrow">LET'S BEGIN</span>
            <h2>
              Start a <em>conversation.</em>
            </h2>
            <p>
              Tell us a little about your business. This enquiry is a front-end
              preview only; no unsupported B2B API is called.
            </p>
          </div>
          {sent ? (
            <div className="form-success">
              <Check />
              <h3>Enquiry preview received.</h3>
              <p>
                Your details are held only in this browser session. Connect a
                verified enquiry endpoint to submit them to your team.
              </p>
              <button className="under-link" onClick={() => setSent(false)}>
                Edit details
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="trade-form"
            >
              <div className="form-two">
                <label>
                  Business name
                  <input
                    name="company"
                    required
                    value={form.company}
                    onChange={update}
                  />
                </label>
                <label>
                  Your name
                  <input
                    name="name"
                    required
                    value={form.name}
                    onChange={update}
                  />
                </label>
                <label>
                  Business email
                  <input
                    name="email"
                    required
                    type="email"
                    value={form.email}
                    onChange={update}
                  />
                </label>
                <label>
                  Phone / WhatsApp
                  <input name="phone" value={form.phone} onChange={update} />
                </label>
                <label>
                  Country
                  <input
                    name="country"
                    value={form.country}
                    onChange={update}
                  />
                </label>
                <label>
                  Website / Instagram
                  <input
                    name="website"
                    value={form.website}
                    onChange={update}
                  />
                </label>
              </div>
              <label>
                Tell us about your store
                <textarea
                  name="message"
                  rows="4"
                  value={form.message}
                  onChange={update}
                />
              </label>
              <button className="btn btn-dark">
                Send trade enquiry <ArrowRight size={15} />
              </button>
            </form>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}

export default Wholesale;
