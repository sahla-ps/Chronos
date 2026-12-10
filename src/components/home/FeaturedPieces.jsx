import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import ProductCard from "./ProductCard";

import watch1 from "../../assets/watch-1.png";
import watch2 from "../../assets/watch-2.png";
import watch3 from "../../assets/watch-3.png";

const products = [
  { id: 9, image: watch1, name: "Royal Chronograph Elite", price: "$12,500" },
  { id: 10, image: watch2, name: "Royal Chronograph Elite", price: "$12,500" },
  { id: 11, image: watch3, name: "Royal Chronograph Elite", price: "$12,500" },
];

function FeaturedPieces() {
  return (
    <section className="bg-white px-6 py-20 text-black md:px-[85px]">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-wide">Curated Selection</p>
          <h2 className="mt-1 font-display text-[32px] font-normal md:text-[40px]">
            Featured Pieces
          </h2>
          <p className="mt-3 max-w-[380px] text-[13px] leading-snug text-neutral-500">
            Handpicked by our curators for their exceptional craftsmanship,
            rarity, and investment potential.
          </p>
        </div>

        <Link
          to="/collections"
          className="flex items-center gap-2 text-[14px]"
        >
          View All <ArrowRight size={14} />
        </Link>
      </div>

      {/* Cards go here */}

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            id={product.id}
            image={product.image}
            name={product.name}
            price={product.price}
          />
        ))}
      </div>

    </section>
  );
}

export default FeaturedPieces;