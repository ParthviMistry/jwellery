import React, { useMemo, useState } from "react";
import {
  Search,
  X,
  ArrowRight,
  SlidersHorizontal,
  Plus,
  Gem,
  ChevronRight,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useStore } from "@/storefront/context/StoreProvider";
import { money } from "@/storefront/utils/formatters";
import { usePlacedPhotos } from "@/storefront/hooks/usePlacedPhotos";
import PlacedPhoto from "@/storefront/components/PlacedPhoto";
import ProductCard from "@/storefront/components/ProductCard";
import SectionHeading from "@/storefront/components/SectionHeading";
import Footer from "@/storefront/components/Footer";

function Shop() {
  const s = useStore();
  const photos = usePlacedPhotos();
  // These four live in the URL, so the header menu can show which one is open.
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "All";
  const subcategory = params.get("subcategory") || "";
  const sort = params.get("sort") || "featured";
  const search = params.get("search") || "";
  const updateParams = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) =>
      value ? next.set(key, value) : next.delete(key),
    );
    setParams(next, { replace: true });
  };
  const selectCategory = (name) =>
    updateParams({ category: name === "All" ? "" : name, subcategory: "" });
  const setSearch = (value) => updateParams({ search: value });
  const [minPrice, setMinPrice] = useState(""),
    [maxPrice, setMaxPrice] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false),
    [mobileFilters, setMobileFilters] = useState(false);
  const [facets, setFacets] = useState({
    metal: [],
    stone: [],
    color: [],
    size: [],
    type: [],
    collection: [],
    gender: [],
    brand: [],
  });
  const [expanded, setExpanded] = useState({
    metal: true,
    price: true,
    type: true,
    category: true,
    stone: false,
    color: false,
    size: false,
    collection: false,
    gender: false,
    availability: false,
    brand: false,
  });
  const values = (...keys) =>
    [
      ...new Set(
        s.products
          .flatMap((p) => keys.map((k) => p?.[k]).flat())
          .filter(
            (v) => v !== undefined && v !== null && String(v).trim() !== "",
          )
          .map((v) => String(v).trim()),
      ),
    ].sort((a, b) => a.localeCompare(b));
  const options = {
    metal: values("metal"),
    stone: values("stone", "gemstone", "stoneType"),
    color: values("color", "colour"),
    size: values("size", "ringSize", "jewellerySize"),
    type: values("type", "productType", "jewelleryType"),
    category: [
      "All",
      ...new Set(s.products.map((p) => p.category).filter(Boolean)),
    ],
    collection: values("collection", "collectionName"),
    gender: values("gender", "targetGender"),
    brand: values("brand", "brandName"),
  };
  const prices = s.products
    .map((p) => Number(p.price) || 0)
    .filter((n) => n > 0);
  const priceFloor = prices.length
      ? Math.floor(Math.min(...prices) / 500) * 500
      : 0,
    priceCeiling = prices.length
      ? Math.ceil(Math.max(...prices) / 500) * 500
      : 50000;
  const toggleFacet = (key, value) =>
    setFacets((prev) => ({
      ...prev,
      [key]: prev[key].includes(value)
        ? prev[key].filter((x) => x !== value)
        : [...prev[key], value],
    }));
  const list = useMemo(() => {
    let a = s.products.filter((p) => {
      const match = (key, aliases) =>
        !facets[key].length ||
        facets[key].some((v) =>
          aliases.some(
            (k) => String(p?.[k] ?? "").toLowerCase() === v.toLowerCase(),
          ),
        );
      const matchesSubcategory =
        !subcategory ||
        [
          "subcategory",
          "subCategoryName",
          "productSubcategory",
          "productType",
        ].some(
          (key) =>
            String(p?.[key] ?? "").toLowerCase() === subcategory.toLowerCase(),
        );
      return (
        (category === "All" ||
          String(p.category).toLowerCase() === category.toLowerCase()) &&
        matchesSubcategory &&
        match("metal", ["metal"]) &&
        match("stone", ["stone", "gemstone", "stoneType"]) &&
        match("color", ["color", "colour"]) &&
        match("size", ["size", "ringSize", "jewellerySize"]) &&
        match("type", ["type", "productType", "jewelleryType"]) &&
        match("collection", ["collection", "collectionName"]) &&
        match("gender", ["gender", "targetGender"]) &&
        match("brand", ["brand", "brandName"]) &&
        (p.name.toLowerCase().includes(search.toLowerCase()) ||
          String(p.sku || "")
            .toLowerCase()
            .includes(search.toLowerCase())) &&
        (!availableOnly || Number(p.stockQuantity) > 0) &&
        (minPrice === "" || Number(p.price) >= Number(minPrice)) &&
        (maxPrice === "" || Number(p.price) <= Number(maxPrice))
      );
    });
    if (sort === "price-low") a.sort((x, y) => x.price - y.price);
    if (sort === "price-high") a.sort((x, y) => y.price - x.price);
    if (sort === "new") a = [...a].reverse();
    return a;
  }, [
    s.products,
    category,
    subcategory,
    facets,
    search,
    availableOnly,
    minPrice,
    maxPrice,
    sort,
  ]);
  const activeCount =
    Object.values(facets).reduce((n, a) => n + a.length, 0) +
    (category !== "All" ? 1 : 0) +
    (subcategory ? 1 : 0) +
    (availableOnly ? 1 : 0) +
    (minPrice !== "" ? 1 : 0) +
    (maxPrice !== "" ? 1 : 0) +
    (search.trim() ? 1 : 0);
  const clear = () => {
    updateParams({ category: "", subcategory: "", search: "" });
    setFacets({
      metal: [],
      stone: [],
      color: [],
      size: [],
      type: [],
      collection: [],
      gender: [],
      brand: [],
    });
    setAvailableOnly(false);
    setMinPrice("");
    setMaxPrice("");
  };
  const section = (
    key,
    title,
    items = options[key] || [],
    empty = "No values available in catalogue",
  ) => (
    <div
      className={`sidebar-group ${expanded[key] ? "expanded" : ""}`}
      key={key}
    >
      <button
        className="sidebar-group-title"
        onClick={() => setExpanded((v) => ({ ...v, [key]: !v[key] }))}
        aria-expanded={!!expanded[key]}
      >
        <span>
          {title}
          {facets[key]?.length > 0 && <i>{facets[key].length}</i>}
        </span>
        <Plus size={15} />
      </button>
      {expanded[key] && (
        <div className="sidebar-group-content">
          {items.length ? (
            <div className="sidebar-options">
              {items.map((v) => (
                <label className="sidebar-option" key={v}>
                  <input
                    type="checkbox"
                    checked={
                      key === "category"
                        ? category === v
                        : facets[key]?.includes(v) || false
                    }
                    onChange={() =>
                      key === "category" ? selectCategory(v) : toggleFacet(key, v)
                    }
                  />
                  <span className="check-ui" />
                  <span>{v}</span>
                </label>
              ))}
            </div>
          ) : (
            <p className="facet-empty">{empty}</p>
          )}
        </div>
      )}
    </div>
  );
  const sidebar = (
    <aside className="filter-sidebar">
      <div className="sidebar-top">
        <div>
          <span className="eyebrow">REFINE YOUR SEARCH</span>
          <h3>
            Filters <small>{activeCount ? `(${activeCount})` : ""}</small>
          </h3>
        </div>
        <button className="sidebar-clear" onClick={clear}>
          Clear all
        </button>
      </div>
      {section("metal", "Metal")}
      <div className={`sidebar-group ${expanded.price ? "expanded" : ""}`}>
        <button
          className="sidebar-group-title"
          onClick={() => setExpanded((v) => ({ ...v, price: !v.price }))}
        >
          <span>Price range</span>
          <Plus size={15} />
        </button>
        {expanded.price && (
          <div className="sidebar-group-content">
            <div className="price-slider-pair">
              <input
                aria-label="Minimum price slider"
                type="range"
                min={priceFloor}
                max={priceCeiling}
                step="100"
                value={
                  minPrice === ""
                    ? priceFloor
                    : Math.min(Number(minPrice), priceCeiling)
                }
                onChange={(e) => setMinPrice(e.target.value)}
              />
              <input
                aria-label="Maximum price slider"
                type="range"
                min={priceFloor}
                max={priceCeiling}
                step="100"
                value={
                  maxPrice === ""
                    ? priceCeiling
                    : Math.max(Number(maxPrice), priceFloor)
                }
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
            <div className="price-fields vertical-price">
              <label>
                <span>Minimum price (₹)</span>
                <input
                  type="number"
                  min="0"
                  placeholder={String(priceFloor)}
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
              </label>
              <label>
                <span>Maximum price (₹)</span>
                <input
                  type="number"
                  min="0"
                  placeholder={String(priceCeiling)}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </label>
            </div>
            <div className="price-range-note">
              {money(priceFloor, s.currency)} –{" "}
              {money(priceCeiling, s.currency)}
            </div>
          </div>
        )}
      </div>
      {section("stone", "Stone")}
      {section("color", "Colour")}
      {section("size", "Size")}
      {section("type", "Type")}
      {section("category", "Category")}
      {section("collection", "Collection")}
      {section("gender", "Gender")}
      <div
        className={`sidebar-group ${expanded.availability ? "expanded" : ""}`}
      >
        <button
          className="sidebar-group-title"
          onClick={() =>
            setExpanded((v) => ({ ...v, availability: !v.availability }))
          }
        >
          <span>Availability</span>
          <Plus size={15} />
        </button>
        {expanded.availability && (
          <div className="sidebar-group-content">
            <label className="sidebar-option">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
              />
              <span className="check-ui" />
              <span>In stock only</span>
            </label>
          </div>
        )}
      </div>
      {section("brand", "Brand")}
      <div className="sidebar-search">
        <Search size={15} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or SKU"
        />
      </div>
      <button
        className="btn btn-dark sidebar-apply"
        onClick={() => setMobileFilters(false)}
      >
        Show {list.length} pieces <ArrowRight size={14} />
      </button>
    </aside>
  );
  return (
    <>
      <main className="page-shell shop-page">
        <div className="shop-banner">
          <PlacedPhoto photos={photos} placement="shop-banner" />
          <div className="breadcrumbs">
            <Link to="/">Home</Link>
            <ChevronRight size={13} /> Shop
          </div>
          <h1>
            Find your <em>forever piece.</em>
          </h1>
          <p>Considered designs, made to be worn your way.</p>
        </div>
        <div className="shop-toolbar">
          <div className="category-tabs">
            {options.category.map((c) => (
              <button
                className={category === c ? "selected" : ""}
                key={c}
                onClick={() => selectCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="toolbar-right">
            <span className="shop-count">
              <strong>{list.length}</strong>{" "}
              {list.length === 1 ? "piece" : "pieces"}
            </span>
            <button
              className="filter-trigger mobile-filter-trigger"
              onClick={() => setMobileFilters(true)}
            >
              <SlidersHorizontal size={15} /> Filters{" "}
              {activeCount > 0 && (
                <span className="filter-count">{activeCount}</span>
              )}
            </button>
            <label className="sort-control">
              <span>Sort by</span>
              <select
                value={sort}
                onChange={(e) =>
                  updateParams({
                    sort: e.target.value === "featured" ? "" : e.target.value,
                  })
                }
              >
                <option value="featured">Featured</option>
                <option value="new">Newest</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
              </select>
            </label>
          </div>
        </div>
        <div className="shop-two-column">
          {sidebar}
          <div className="shop-results">
            {activeCount > 0 && (
              <div className="active-filters">
                <span>Applied:</span>
                {category !== "All" && (
                  <button onClick={() => selectCategory("All")}>
                    {category}
                    <X size={12} />
                  </button>
                )}
                {subcategory && (
                  <button onClick={() => updateParams({ subcategory: "" })}>
                    {subcategory}
                    <X size={12} />
                  </button>
                )}
                {Object.entries(facets).flatMap(([k, arr]) =>
                  arr.map((v) => (
                    <button key={k + v} onClick={() => toggleFacet(k, v)}>
                      {v}
                      <X size={12} />
                    </button>
                  )),
                )}
                {availableOnly && (
                  <button onClick={() => setAvailableOnly(false)}>
                    In stock
                    <X size={12} />
                  </button>
                )}
                {minPrice !== "" && (
                  <button onClick={() => setMinPrice("")}>
                    From {money(minPrice, s.currency)}
                    <X size={12} />
                  </button>
                )}
                {maxPrice !== "" && (
                  <button onClick={() => setMaxPrice("")}>
                    Up to {money(maxPrice, s.currency)}
                    <X size={12} />
                  </button>
                )}
                {search.trim() !== "" && (
                  <button onClick={() => setSearch("")}>
                    “{search}”<X size={12} />
                  </button>
                )}
                <button className="clear-inline" onClick={clear}>
                  Clear all
                </button>
              </div>
            )}
            <div className="product-grid shop-grid">
              {list.map((p, i) => (
                <ProductCard key={p.id} p={p} index={i} />
              ))}
            </div>
            {!list.length && (
              <div className="empty-state">
                <Gem />
                <h3>No pieces found</h3>
                <p>
                  Try adjusting your filters to discover more of the collection.
                </p>
                <button className="btn btn-dark" onClick={clear}>
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </div>
        {mobileFilters && (
          <div
            className="filter-overlay"
            onClick={() => setMobileFilters(false)}
          >
            <div
              className="filter-mobile-sheet"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mobile-sheet-head">
                <div>
                  <span className="eyebrow">REGNOR / FILTERS</span>
                  <h3>Refine your edit</h3>
                </div>
                <button
                  className="icon-btn"
                  onClick={() => setMobileFilters(false)}
                >
                  <X />
                </button>
              </div>
              {sidebar}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}

export default Shop;
