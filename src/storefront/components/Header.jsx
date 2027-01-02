import React, { useMemo, useState } from "react";
import {
  Search,
  UserRound,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  ArrowRight,
  ArrowUpRight,
  DollarSign,
  Gem,
  IndianRupee,
  Moon,
  Sun,
} from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import BrandLogo from "@/components/common/BrandLogo";
import { useStore } from "@/storefront/context/StoreProvider";
import { convertAmounts, productImage } from "@/storefront/utils/formatters";

const valueOf = (record, ...keys) =>
  keys
    .map((key) => record?.[key])
    .find(
      (value) =>
        value !== undefined && value !== null && String(value).trim() !== "",
    );

function Header() {
  const s = useStore(),
    [mega, setMega] = useState(false),
    [activeCategory, setActiveCategory] = useState(""),
    [search, setSearch] = useState(false),
    [term, setTerm] = useState(""),
    [mobile, setMobile] = useState(false);
  const nav = useNavigate();
  const { pathname, search: query } = useLocation();
  // NavLink only compares paths, so the /shop links check the URL's filters here.
  const shopParams = new URLSearchParams(pathname === "/shop" ? query : "");
  const openCategory = (shopParams.get("category") || "").toLowerCase();
  const currentLink = (isCurrent) =>
    isCurrent ? { className: "active", "aria-current": "page" } : {};
  const categories = useMemo(() => {
    const records = Array.isArray(s.catalog.categories)
      ? s.catalog.categories
      : [];
    const fromApi = records
      .map((record) => ({
        ...record,
        name: String(
          valueOf(record, "name", "categoryName", "title") || "",
        ).trim(),
      }))
      .filter((record) => record.name);
    if (fromApi.length) return fromApi;
    return [
      ...new Set(s.products.map((product) => product.category).filter(Boolean)),
    ].map((name) => ({ name }));
  }, [s.catalog.categories, s.products]);
  const openMenu = () => {
    setMega(true);
    setActiveCategory((current) => current || categories[0]?.name || "");
  };
  const activeRecord =
    categories.find((category) => category.name === activeCategory) ||
    categories[0];
  const childCategories = (
    Array.isArray(s.catalog.subcategories) ? s.catalog.subcategories : []
  ).filter((child) => {
    const parent = valueOf(
      child,
      "categoryId",
      "parentCategoryId",
      "category",
      "categoryName",
    );
    if (parent === undefined || !activeRecord) return false;
    return (
      String(parent).toLowerCase() ===
        String(
          valueOf(activeRecord, "id", "categoryId") ?? activeRecord.name,
        ).toLowerCase() ||
      String(parent).toLowerCase() === activeRecord.name.toLowerCase()
    );
  });
  const featureProducts = s.products.filter(
    (product) =>
      String(product.category).toLowerCase() ===
      String(activeRecord?.name || "").toLowerCase(),
  );
  const rawCategoryImage = valueOf(
    activeRecord,
    "imageUrl",
    "image",
    "imageURL",
    "thumbnailUrl",
    "mediaUrl",
  );
  const categoryImage =
    (typeof rawCategoryImage === "string"
      ? rawCategoryImage
      : rawCategoryImage?.url) || productImage(featureProducts[0] || {});
  const categoryDescription =
    valueOf(activeRecord, "description", "shortDescription") ||
    `Explore the ${activeRecord?.name || "Regnor"} collection.`;
  const submit = (e) => {
    e.preventDefault();
    nav(`/shop?search=${encodeURIComponent(term)}`);
    setSearch(false);
    setMega(false);
  };
  const otherCurrency = s.currency === "INR" ? "USD" : "INR";
  const toggleCurrency = () => s.setCurrency(otherCurrency);
  const toggleTheme = () => s.setTheme(s.theme === "dark" ? "light" : "dark");
  const categoryLink = (name) => `/shop?category=${encodeURIComponent(name)}`;
  return (
    <>
      <div className="announcement">
        {convertAmounts(
          "COMPLIMENTARY SHIPPING ON ORDERS OVER ₹7,500",
          s.currency,
        )}
        <span className="announcement-extra">·</span>
        <span className="announcement-extra">
          THOUGHTFULLY MADE, FOREVER WORN
        </span>
      </div>
      <header className="header" onMouseLeave={() => setMega(false)}>
        <button
          className="icon-btn mobile-only"
          onClick={() => setMobile(true)}
          aria-label="Open menu"
        >
          <Menu />
        </button>
        <Link to="/" className="store-logo-link">
          <BrandLogo className="store-logo" />
        </Link>
        <nav className="desktop-nav" onFocus={openMenu}>
          <button
            onMouseEnter={openMenu}
            onClick={openMenu}
            onKeyDown={(event) => {
              if (event.key === "Escape") setMega(false);
            }}
            aria-expanded={mega}
          >
            Shop <ChevronDown size={13} />
          </button>
          <Link
            to="/shop?sort=new"
            {...currentLink(shopParams.get("sort") === "new" && !openCategory)}
          >
            New arrivals
          </Link>
          {categories.slice(0, 2).map((category) => (
            <Link
              key={category.name}
              to={categoryLink(category.name)}
              {...currentLink(openCategory === category.name.toLowerCase())}
            >
              {category.name}
            </Link>
          ))}
          <NavLink to="/our-story">Our story</NavLink>
        </nav>
        <div className="header-actions">
          <button
            className="currency-btn"
            onClick={toggleCurrency}
            aria-label={`Currency: ${s.currency}. Switch to ${otherCurrency}`}
          >
            {s.currency} <ChevronDown size={12} />
          </button>
          <button
            className="icon-btn theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${s.theme === "dark" ? "light" : "dark"} theme`}
            title={`Switch to ${s.theme === "dark" ? "light" : "dark"} theme`}
          >
            {s.theme === "dark" ? <Sun /> : <Moon />}
          </button>
          <button
            className="icon-btn"
            onClick={() => setSearch(!search)}
            aria-label="Search"
          >
            <Search />
          </button>
          <Link
            className="icon-btn desktop-only"
            to="/account"
            aria-label="Account"
          >
            <UserRound />
          </Link>
          <Link
            className="icon-btn desktop-only"
            to="/wishlist"
            aria-label="Wishlist"
          >
            <Heart />
            <i>{s.wishlist.length}</i>
          </Link>
          <button
            className="icon-btn bag-button"
            onClick={() => s.setDrawer(true)}
            aria-label="Shopping bag"
          >
            <ShoppingBag />
            <i>{s.cart.reduce((a, x) => a + x.qty, 0)}</i>
          </button>
        </div>
        {mega && (
          <div className="mega" onMouseEnter={() => setMega(true)}>
            <div className="mega-col">
              <span className="eyebrow">DISCOVER</span>
              <Link to="/shop" onClick={() => setMega(false)}>
                Shop all pieces <ArrowUpRight size={14} />
              </Link>
              {categories.map((category) => (
                <button
                  type="button"
                  className={`mega-category ${activeCategory === category.name ? "selected" : ""}`}
                  key={category.name}
                  onMouseEnter={() => setActiveCategory(category.name)}
                  onFocus={() => setActiveCategory(category.name)}
                  onClick={() => setActiveCategory(category.name)}
                >
                  {category.name}
                  <ArrowRight size={13} />
                </button>
              ))}
            </div>
            <div className="mega-category-details">
              <span className="eyebrow">
                {activeRecord?.name || "THE COLLECTION"}
              </span>
              <h3>{categoryDescription}</h3>
              <div className="mega-subcategories">
                {childCategories.length ? (
                  childCategories.map((child) => {
                    const name = String(
                      valueOf(child, "name", "subcategoryName", "title") || "",
                    ).trim();
                    return name ? (
                      <Link
                        key={valueOf(child, "id", "subcategoryId") || name}
                        to={`${categoryLink(activeRecord.name)}&subcategory=${encodeURIComponent(name)}`}
                        onClick={() => setMega(false)}
                      >
                        {name}
                        <ArrowUpRight size={13} />
                      </Link>
                    ) : null;
                  })
                ) : (
                  <Link
                    to={categoryLink(activeRecord?.name || "")}
                    onClick={() => setMega(false)}
                  >
                    Explore all {activeRecord?.name || "pieces"}{" "}
                    <ArrowUpRight size={13} />
                  </Link>
                )}
              </div>
              <Link
                className="mega-view-all"
                to={categoryLink(activeRecord?.name || "")}
                onClick={() => setMega(false)}
              >
                Shop this category <ArrowRight size={14} />
              </Link>
            </div>
            <div className="mega-feature">
              <img
                src={categoryImage}
                alt={`${activeRecord?.name || "Regnor"} collection`}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = productImage({});
                }}
              />
              <div>
                <span className="eyebrow">CURATED FOR YOU</span>
                <h3>
                  {activeRecord?.name || "The Regnor Edit"}
                  <br />
                  Objects to keep.
                </h3>
                <Link
                  to={categoryLink(activeRecord?.name || "")}
                  onClick={() => setMega(false)}
                >
                  Discover the edit <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>
      {search && (
        <form className="search-panel" onSubmit={submit}>
          <Search />
          <input
            autoFocus
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search by name, style or SKU…"
          />
          <button className="text-btn">
            Search <ArrowRight size={14} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setSearch(false)}
            aria-label="Close search"
          >
            <X />
          </button>
        </form>
      )}
      {mobile && (
        <div className="mobile-menu">
          <div className="mobile-menu-top">
            <BrandLogo className="store-logo" />
            <button
              className="icon-btn"
              onClick={() => setMobile(false)}
              aria-label="Close menu"
            >
              <X />
            </button>
          </div>
          {[
            ["Shop all", "/shop"],
            ["New arrivals", "/shop?sort=new"],
            ...categories.map((category) => [
              category.name,
              categoryLink(category.name),
            ]),
            ["Our story", "/our-story"],
            ["Wholesale", "/wholesale"],
            ["My account", "/account"],
          ].map(([t, u]) => (
            <Link key={u} to={u} onClick={() => setMobile(false)}>
              {t}
              <ArrowRight size={16} />
            </Link>
          ))}
          <button className="mobile-theme-toggle" onClick={toggleCurrency}>
            {s.currency === "INR" ? (
              <IndianRupee size={16} />
            ) : (
              <DollarSign size={16} />
            )}{" "}
            Prices in {s.currency} · Switch to {otherCurrency}
          </button>
          <button className="mobile-theme-toggle" onClick={toggleTheme}>
            {s.theme === "dark" ? <Sun size={16} /> : <Moon size={16} />} Switch
            to {s.theme === "dark" ? "light" : "dark"} theme
          </button>
        </div>
      )}
      <div className="mobile-bottom">
        <NavLink to="/">
          <Gem />
          <span>Home</span>
        </NavLink>
        <NavLink to="/shop">
          <Search />
          <span>Explore</span>
        </NavLink>
        <button onClick={() => s.setDrawer(true)}>
          <ShoppingBag />
          <span>Bag</span>
        </button>
        <NavLink to="/wishlist">
          <Heart />
          <span>Saved</span>
        </NavLink>
        <NavLink to="/account">
          <UserRound />
          <span>Account</span>
        </NavLink>
      </div>
    </>
  );
}

export default Header;
