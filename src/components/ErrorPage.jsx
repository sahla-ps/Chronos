
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

function ErrorPage({
  code = "404",
  title = "Lost in Time?",
  message = "The page you are looking for seems to have disappeared. Let us help you find your way back to timeless elegance.",
}) {
  return (
    <>
      <Navbar solid={true} />

      <main className="flex min-h-[80vh] flex-col items-center justify-center bg-[#fff0d8] px-5 py-16 text-center text-[#3d1412]">

        <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-[#3d1412]/20">
          <span className="absolute top-2 font-display text-3xl text-[#3d1412]/40">
            XII
          </span>

          <span className="absolute left-4 top-1/2 font-display text-2xl text-[#3d1412]/40">
            IX
          </span>

          <span className="absolute right-4 top-1/2 font-display text-2xl text-[#3d1412]/40">
            III
          </span>

          <span className="absolute bottom-2 font-display text-3xl text-[#3d1412]/40">
            VI
          </span>

          <h1 className="font-display text-8xl md:text-9xl">
            {code}
          </h1>
        </div>

        <div className="my-7 flex items-center gap-4">
          <span className="h-px w-16 bg-[#3d1412]" />
          <span className="text-2xl">✦</span>
          <span className="h-px w-16 bg-[#3d1412]" />
        </div>

        <h2 className="font-display text-4xl md:text-5xl">
          {title}
        </h2>

        <p className="mt-5 max-w-xl text-base leading-7 text-[#3d1412]/80 md:text-lg">
          {message}
        </p>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <Link
            to="/"
            className="bg-[#3d1412] px-9 py-4 text-sm tracking-[0.2em] text-[#fff0d8] transition hover:bg-[#54201c]"
          >
            BACK TO HOME
          </Link>

          <Link
            to="/collections"
            className="border border-[#3d1412] px-9 py-4 text-sm tracking-[0.2em] transition hover:bg-[#3d1412] hover:text-[#fff0d8]"
          >
            EXPLORE COLLECTIONS
          </Link>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default ErrorPage;
