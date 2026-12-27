import React from "react";
import { ArrowLeft, ArrowRight, Gem } from "lucide-react";
import { Link } from "react-router-dom";
import Footer from "@/storefront/components/Footer";

export default function NotFoundPage() {
  return (
    <>
      <main className="not-found-page">
        <div className="not-found-mark">
          <Gem size={24} />
          <span>REGNOR / 404</span>
        </div>
        <p className="eyebrow">THIS PAGE HAS LEFT THE COLLECTION</p>
        <h1>
          Some things are
          <br />
          <em>hard to find.</em>
        </h1>
        <p className="not-found-copy">
          The page you’re looking for may have moved or no longer exists. Let’s
          find something beautiful instead.
        </p>
        <div className="not-found-actions">
          <Link className="btn btn-dark" to="/">
            <ArrowLeft size={15} /> Back home
          </Link>
          <Link className="btn btn-outline" to="/shop">
            Continue shopping <ArrowRight size={15} />
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
