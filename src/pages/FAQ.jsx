
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Plus, Minus } from "lucide-react";

const faqs = [
  {
    question: "Do you offer shipping?",
    answer:
      "Yes, Chronos offers shipping for all orders. We carefully package every timepiece to ensure it reaches you safely.",
  },
  {
    question: "What are the delivery timelines?",
    answer:
      "Delivery usually takes 3–7 business days, depending on your location. You will receive updates about your order.",
  },
  {
    question: "Can I request a specific item?",
    answer:
      "Yes, you can contact our support team to enquire about a specific watch or product.",
  },
  {
    question: "How can I contact Chronos?",
    answer:
      "You can reach our support team through the Contact page or by emailing our customer support team.",
  },
];

function FAQ() {
  const [activeIndex, setActiveIndex] = useState(null);

  const toggleFAQ = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <main className="min-h-screen bg-[#1D0806] px-5 py-12 text-[#F5EBDD]">
      <div className="mx-auto max-w-[780px]">

        {/* Back to Home */}
        <Link
          to="/"
          className="mb-10 inline-flex items-center gap-3 text-xs text-[#C8B7A5] transition hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        {/* Heading */}
        <div className="mb-10">
          <p className="mb-4 text-[10px] tracking-[4px] text-[#A88C79]">
            SUPPORT
          </p>

          <h1 className="text-3xl font-semibold tracking-tight md:text-[34px]">
            Frequently Asked Questions
          </h1>
        </div>

        {/* FAQ Accordion */}
        <div className="rounded-[22px] border border-[#48221D] bg-[#2A100D] px-7 py-7 md:px-8">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className={`${
                index !== faqs.length - 1
                  ? "border-b border-[#49302A]"
                  : ""
              }`}
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="flex w-full cursor-pointer items-center justify-between gap-5 py-5 text-left"
              >
                <span className="text-sm font-semibold md:text-[15px]">
                  {faq.question}
                </span>

                {activeIndex === index ? (
                  <Minus size={18} className="shrink-0 text-[#D6C1A9]" />
                ) : (
                  <Plus size={18} className="shrink-0 text-[#D6C1A9]" />
                )}
              </button>

              {activeIndex === index && (
                <p className="pb-5 pr-8 text-sm leading-7 text-[#BDA99A]">
                  {faq.answer}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Footer Links */}
        <div className="mt-9 flex flex-wrap gap-8 text-[9px] tracking-[2px] text-[#80675D]">
          <Link to="/privacy-policy" className="transition hover:text-white">
            PRIVACY POLICY
          </Link>

          <Link to="/terms" className="transition hover:text-white">
            TERMS OF SERVICE
          </Link>
        </div>
      </div>
    </main>
  );
}

export default FAQ;
