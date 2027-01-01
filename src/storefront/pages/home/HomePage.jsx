import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Gem,
  Truck,
  RotateCcw,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useStore } from "@/storefront/context/StoreProvider";
import { productImage } from "@/storefront/utils/formatters";

import { collections } from "@/storefront/data/mockData";
import ProductCard from "@/storefront/components/ProductCard";
import SectionHeading from "@/storefront/components/SectionHeading";
import HomePhoto from "@/storefront/components/HomePhoto";
import { standardHomePhotos } from "@/storefront/data/homePhotos";
import { useHomePhotos } from "@/storefront/hooks/useHomePhotos";
import Footer from "@/storefront/components/Footer";

function Home() {
  const s = useStore(),
    featured = s.products.slice(0, 4),
    [concept, setConcept] = useState(0);
  const photos = useHomePhotos();
  const concepts = [
    {
      name: "Editorial",
      eyebrow: "THE ART OF EVERYDAY",
      title: (
        <>
          Jewellery that
          <br />
          <em>feels like you.</em>
        </>
      ),
      copy: "Thoughtful forms. Beautiful details. Pieces that become part of your story, one day at a time.",
      note: "MODERN HEIRLOOMS",
      // Shows the home-hero photos. The other concepts show the first products in the shop.
      hasHeroPhotos: true,
    },
    {
      name: "Sculptural",
      eyebrow: "FORM, WITH FEELING",
      title: (
        <>
          A study in
          <br />
          <em>soft silhouettes.</em>
        </>
      ),
      copy: "Sculptural forms and considered details, made to bring a little wonder to the everyday.",
      note: "DESIGNED TO BE KEPT",
    },
    {
      name: "Quiet luxury",
      eyebrow: "YOUR EVERYDAY SIGNATURE",
      title: (
        <>
          Quietly, but
          <br />
          <em>unmistakably you.</em>
        </>
      ),
      copy: "A refined edit of keepsake pieces, thoughtfully chosen and beautifully worn on repeat.",
      note: "THE REGNOR SIGNATURE",
    },
  ];
  useEffect(() => {
    const nodes = [
      ...document.querySelectorAll(".home-reveal, .home-reveal-item"),
    ];
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -45px 0px" },
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <main>
        {/* Homepage concepts bar: hidden from shoppers. Uncomment to compare the three banners.
        <div
          className="homepage-concepts"
          aria-label="Homepage design concepts"
        >
          <span>HOMEPAGE CONCEPTS</span>
          {concepts.map((item, index) => (
            <button
              type="button"
              key={item.name}
              className={concept === index ? "selected" : ""}
              aria-pressed={concept === index}
              onClick={() => setConcept(index)}
            >
              {String(index + 1).padStart(2, "0")} · {item.name}
            </button>
          ))}
        </div>
        */}
        <section
          className={`hero home-hero concept-${["editorial", "sculptural", "quiet"][concept]}`}
        >
          <div className="hero-copy">
            <span className="eyebrow">{concepts[concept].eyebrow}</span>
            <h1>{concepts[concept].title}</h1>
            <p>{concepts[concept].copy}</p>
            <div className="hero-cta">
              <Link className="btn btn-dark" to="/shop">
                Discover the collection <ArrowRight size={16} />
              </Link>
              <Link className="under-link" to="/our-story">
                Our philosophy <ArrowUpRight size={14} />
              </Link>
            </div>
            <div className="hero-note">
              <span>0{concept + 1} — 03</span>
              <div />
              <span>{concepts[concept].note}</span>
            </div>
          </div>
          <div className="hero-visual">
            {concepts[concept].hasHeroPhotos ? (
              <HomePhoto
                className="hero-main"
                photos={photos}
                placement="home-hero"
                alt="Regnor jewellery collection"
              />
            ) : (
              <img
                className="hero-main"
                src={productImage(featured[concept] || featured[0] || {})}
                alt="Regnor jewellery collection"
              />
            )}
            <div className="hero-inset">
              {concepts[concept].hasHeroPhotos ? (
                <HomePhoto
                  photos={photos}
                  placement="home-hero"
                  index={1}
                  alt="A detail from the collection"
                />
              ) : (
                <img
                  src={productImage(
                    featured[(concept + 1) % Math.max(featured.length, 1)] ||
                      featured[0] ||
                      {},
                  )}
                  alt="A detail from the collection"
                />
              )}
              <span>
                THE NEW
                <br />
                SIGNATURES
              </span>
            </div>
            <span className="hero-side-label">
              DESIGNED TO BE WORN, NOT SAVED.
            </span>
          </div>
        </section>
        <div className="promise-strip home-reveal">
          <span>
            <Gem /> CONSIDERED DESIGN
          </span>
          <span>
            <ShieldCheck /> QUALITY IN EVERY DETAIL
          </span>
          <span>
            <Truck /> WORLDWIDE DELIVERY
          </span>
          <span>
            <RotateCcw /> EASY RETURNS
          </span>
        </div>
        <section className="section category-section home-reveal">
          <SectionHeading
            eyebrow="FIND YOUR FORM"
            title="A piece for every you."
            link="Shop all jewellery"
          />
          <div className="category-grid">
            {collections.map((c, i) => (
              <Link
                className="category-tile home-reveal-item"
                key={c.name}
                to={`/shop?category=${c.category}`}
              >
                <HomePhoto
                  photos={photos}
                  placement="home-collections"
                  index={i}
                />
                <div>
                  <span>{c.tag}</span>
                  <h3>{c.name}</h3>
                  <b>
                    Explore <ArrowUpRight size={15} />
                  </b>
                </div>
              </Link>
            ))}
          </div>
        </section>
        <section className="section products-section home-reveal">
          <SectionHeading
            eyebrow="THE PIECES WE LOVE"
            title="A little more extraordinary."
            copy="Our most-loved designs, made to find their way into your everyday."
            link="View all pieces"
          />
          <div className="product-grid">
            {featured.map((p, i) => (
              <ProductCard p={p} key={p.id} index={i} />
            ))}
          </div>
        </section>
        <section className="story-band home-reveal">
          <div className="story-image">
            <HomePhoto photos={photos} placement="home-story" />
          </div>
          <div className="story-copy">
            <span className="eyebrow">A DIFFERENT KIND OF FOREVER</span>
            <h2>
              Not just worn.
              <br />
              <em>Belonged to.</em>
            </h2>
            <p>
              We believe the best jewellery doesn't wait for an occasion. It
              finds its place in your rituals, your milestones and all the
              beautiful in-between.
            </p>
            <Link className="btn btn-outline" to="/our-story">
              Discover Regnor <ArrowUpRight size={15} />
            </Link>
            <span className="story-mark">R.</span>
          </div>
        </section>
        <section className="section editorial-section home-reveal">
          <div className="editorial-copy">
            <span className="eyebrow">THE REGNOR JOURNAL</span>
            <h2>
              Style is in
              <br />
              <em>the details.</em>
            </h2>
            <p>
              Layer, pair, make it yours. A considered edit of ways to wear the
              pieces you love.
            </p>
            <Link className="under-link" to="/journal">
              Read the journal <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="editorial-photos">
            <HomePhoto photos={photos} placement="home-journal" />
            <HomePhoto photos={photos} placement="home-journal" index={1} />
          </div>
        </section>
        <section className="trade-banner home-reveal">
          <div>
            <span className="eyebrow">FOR OUR RETAIL PARTNERS</span>
            <h2>
              Good design.
              <br />
              <em>Good business.</em>
            </h2>
            <p>
              Discover the Regnor trade collection and a considered partnership
              for your store.
            </p>
            <Link className="btn btn-light" to="/wholesale">
              Explore wholesale <ArrowUpRight size={15} />
            </Link>
          </div>
          <HomePhoto photos={photos} placement="home-trade" />
        </section>
        <section className="instagram-section home-reveal">
          <span className="eyebrow">THE WORLD OF REGNOR</span>
          <h2>Follow the little things.</h2>
          <p>@regnor.jewellery</p>
          <div className="insta-grid">
            {standardHomePhotos["home-social"].map((link, index) => (
              <HomePhoto
                key={link}
                photos={photos}
                placement="home-social"
                index={index}
              />
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default Home;
