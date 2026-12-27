import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, Instagram, Mail } from "lucide-react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-brand">
          <div className="wordmark light">
            REGNOR<small>FINE JEWELLERY</small>
          </div>
          <p>
            Modern heirlooms, thoughtfully considered. Pieces to mark the
            everyday and the unforgettable.
          </p>
          <div className="socials">
            <a href="https://instagram.com" target="_blank" rel="noreferrer">
              <Instagram />
            </a>
            <a href="mailto:hello@regnor.com">
              <Mail />
            </a>
          </div>
        </div>
        <div>
          <span className="eyebrow">EXPLORE</span>
          <Link to="/shop">Shop all</Link>
          <Link to="/shop?sort=new">New arrivals</Link>
          <Link to="/our-story">Our story</Link>
          <Link to="/wholesale">Wholesale</Link>
        </div>
        <div>
          <span className="eyebrow">HELP</span>
          <Link to="/contact">Contact us</Link>
          <Link to="/shipping">Shipping & returns</Link>
          <Link to="/faq">FAQs</Link>
          <Link to="/privacy">Privacy policy</Link>
        </div>
        <div className="newsletter">
          <span className="eyebrow">A NOTE FROM REGNOR</span>
          <h3>
            A little something
            <br />
            beautiful in your inbox.
          </h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              alert(
                "Thank you for subscribing — newsletter API is not connected in this prototype.",
              );
            }}
          >
            <input type="email" required placeholder="Your email address" />
            <button aria-label="Subscribe">
              <ArrowRight />
            </button>
          </form>
          <small>
            By subscribing, you agree to receive occasional updates.
          </small>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 REGNOR JEWELLERY</span>
        <span>MADE TO BE KEPT.</span>
        <span>INDIA · WORLDWIDE SHIPPING</span>
      </div>
    </footer>
  );
}

export default Footer;
