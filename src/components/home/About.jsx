
function About() {
  return (
    <section id="about" className="bg-white px-6 py-20 text-black md:px-[75px] md:py-28">
      <div className="mx-auto max-w-[1100px] text-center">

        <p className="text-[12px] uppercase tracking-[0.35em]">
          About Chronos
        </p>

        <h1 className="mt-7 font-display text-[32px] md:text-[56px]">
          Chronos – Where{" "}
          <span className="text-gold">Time</span> Meets Elegance
        </h1>

        <p className="mx-auto mt-10 max-w-[1000px] text-[16px] leading-relaxed text-neutral-600">
          Chronos is a curated luxury house dedicated to precision,
          craftsmanship, and timeless design.
        </p>

        <p className="mx-auto mt-8 max-w-[1100px] text-[15px] leading-[1.9] text-neutral-500 md:text-[19px]">
          We carefully select refined timepieces, premium leather goods,
          and distinctive art pieces — each chosen for its detail,
          quality, and presence. At Chronos, luxury is intentional,
          balanced, and enduring.
        </p>

        <div className="mx-auto mt-16 h-[3px] w-20 bg-gold" />
      </div>
    </section>
  );
}

export default About;
