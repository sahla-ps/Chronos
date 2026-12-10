import React from "react";

import Navbar from "../components/Navbar";
import Hero from "../components/home/Hero";
import FeaturedPieces from "../components/home/FeaturedPieces";
import Categories from "../components/home/Categories";
import NewArrivals from "../components/home/NewArrivals";
import About from "../components/home/About" 
import Testimonials from "../components/home/Testimonials";
import Newsletter from "../components/home/NewsLetter";
import Footer from "../components/Footer";

function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <FeaturedPieces />
        <Categories />
        <NewArrivals />
        <About />
        <Testimonials />
        <Newsletter />
      </main>
      <Footer />
    </>
  );
}

export default Home;

