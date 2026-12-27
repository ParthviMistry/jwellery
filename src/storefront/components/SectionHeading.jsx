import React, { useEffect, useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

function SectionHeading({ eyebrow, title, copy, link, to = "/shop" }) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {copy && <p>{copy}</p>}
      </div>
      {link && (
        <Link className="under-link" to={to}>
          {link}
          <ArrowUpRight size={15} />
        </Link>
      )}
    </div>
  );
}

export default SectionHeading;
