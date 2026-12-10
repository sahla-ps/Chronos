
import React, { useState, useEffect } from "react";

import {
  Globe,
  Search,
  ShoppingBag,
  User,
  Heart,
} from "lucide-react";

import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

function Navbar({ solid = false }) {
  const { count: wishCount } = useWishlist();
  const { pathname } = useLocation();

  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);

    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const navigate = useNavigate();

  // Function to scroll to a specific section on the homepage
  const scrollToSection = (sectionId) => {
    if (pathname !== "/") {
      navigate("/");

      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: "smooth",
        });
      }, 300);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
      });
    }
  };

  const { count, openCart } = useCart();

  // Language state
  const [language, setLanguage] = useState(
    localStorage.getItem("language") || "English"
  );

  const [showLanguages, setShowLanguages] = useState(false);

  // Check whether the user is logged in
  const isLoggedIn = Boolean(localStorage.getItem("token"));

  // Account destination based on login status
  const accountPath = isLoggedIn ? "/account" : "/login";

  const collectionsActive =
    pathname.startsWith("/collections") ||
    pathname.startsWith("/product");

  // Change language
  const changeLanguage = (lang) => {
    setLanguage(lang);
    localStorage.setItem("language", lang);
    setShowLanguages(false);
  };

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 grid w-full grid-cols-[1fr_auto_1fr] items-center px-6 py-3 text-white md:px-[85px] transition-colors duration-300 ${pathname === "/" && !isScrolled
        ? "bg-transparent"
        : "bg-maroon"
        }`}
    >
      <ul className="hidden gap-6 text-[13px] md:flex">
        <li>
          <Link
            to="/collections"
            className={`hover:text-brand-red transition-colors ${collectionsActive ? "text-brand-red" : ""
              }`}
          >
            Collections
          </Link>
        </li>

        <li>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("about");
            }}
            className="hover:text-brand-red transition-colors"
          >
            About
          </a>
        </li>

        <li>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("contact");
            }}
            className="hover:text-brand-red transition-colors"
          >
            Contact
          </a>
        </li>

        <li>
          <Link
            to="/faq"
            className={`hover:text-brand-red transition-colors ${pathname === "/faq" ? "text-brand-red" : ""
              }`}
          >
            FAQ
          </Link>
        </li>
      </ul>

      <Link
        to="/"
        className="col-start-2 font-logo text-[25px] tracking-[0.14em] text-cream"
      >
        CHRONOS
      </Link>

      <div className="col-start-3 flex items-center justify-end gap-5 text-[11px]">

        {/* Language Selector */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowLanguages(!showLanguages)}
            className="flex items-center gap-1.5 cursor-pointer"
          >
            <Globe size={16} />
            <span>{language}</span>
            <small className="text-[8px]">▾</small>
          </button>

          {showLanguages && (
            <div className="absolute right-0 top-8 z-50 w-32 rounded bg-white py-2 text-black shadow-lg">

              <button
                type="button"
                onClick={() => changeLanguage("English")}
                className="block w-full px-4 py-2 text-left text-[12px] hover:bg-neutral-100"
              >
                English
              </button>

              <button
                type="button"
                onClick={() => changeLanguage("العربية")}
                className="block w-full px-4 py-2 text-left text-[12px] hover:bg-neutral-100"
              >
                العربية
              </button>

            </div>
          )}
        </div>

        {/* <button aria-label="Search" className="cursor-pointer">
          <Search size={16} />
        </button> */}

        <Link
          to="/wishlist"
          aria-label="Wishlist"
          className="relative"
        >
          <Heart size={16} />

          {wishCount > 0 && (
            <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-[9px] font-medium text-black">
              {wishCount}
            </span>
          )}
        </Link>

        <button
          onClick={openCart}
          aria-label="Cart"
          className="relative cursor-pointer"
        >
          <ShoppingBag size={16} />

          {count > 0 && (
            <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-[9px] font-medium text-black">
              {count}
            </span>
          )}
        </button>

        <Link
          to={accountPath}
          aria-label="Account"
          className={
            pathname.startsWith("/account") ||
              pathname.startsWith("/login")
              ? "text-brand-red"
              : ""
          }
        >
          <User size={16} />
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
