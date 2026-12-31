"use client";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import { ArrowUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useRef, useState } from "react";
import HeroBanner from "./HeroBanner";
import Bento from "./Bento";
import Journey from "./Journey";
import Steps from "./Steps";
import Audience from "./Audience";
import CallToAction from "./CallToAction";
import Footer from "./Footer";

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5 },
};

function Heading({ title, text }: { title: string; text: string }) {
  return (
    <motion.div {...reveal} className="mx-auto mb-10 max-w-2xl text-center">
      <h2 className="text-3xl font-bold text-gray-900 ">{title}</h2>
      <p className="mt-2 text-gray-500">{text}</p>
    </motion.div>
  );
}

function Landing() {
  const scroller = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ container: scroller });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollYProgress, "change", (value) => setScrolled(value > 0.08));

  return (
    <div ref={scroller} className="h-full w-full overflow-auto scroll-smooth bg-white">
      <motion.div className="brand-fill fixed left-0 top-0 z-30 h-1 w-full origin-left" style={{ scaleX: progress }} />
      <nav className="sticky top-0 z-20 border-b border-gray-100 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-[90rem] items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-5 lg:px-12">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold text-gray-900 sm:text-xl">
            <Image src="/logo.png" width={40} height={40} alt="" className="h-9 w-9 sm:h-10 sm:w-10" priority />
            Taskfyer
          </Link>
          <div className="hidden gap-8 font-medium text-gray-600 md:flex">
            <a href="#features" className="hover:text-[#c2410c]">Features</a>
            <a href="#how" className="hover:text-[#c2410c]">How it works</a>
            <a href="#who" className="hover:text-[#c2410c]">Who it&apos;s for</a>
          </div>
          <div className="flex flex-shrink-0 items-center gap-3 whitespace-nowrap text-sm sm:gap-4 sm:text-base">
            <Link href="/login" className="font-semibold text-gray-700 hover:text-[#c2410c]">Log in</Link>
            <Link href="/register" className="brand-fill rounded-full px-4 py-2 font-semibold sm:px-5 text-white">
              Sign up
            </Link>
          </div>
        </div>
      </nav>

      <header>
        <HeroBanner />
      </header>

      <section id="features" className="overflow-hidden px-5 lg:px-12 py-16">
        <Heading title="Why it's useful" text="See each feature in action." />
        <Bento />
      </section>

      <section id="how" className="overflow-hidden bg-gray-50 px-5 lg:px-12 py-16">
        <Heading title="How to use it" text="Four steps from sign up to done." />
        <Steps />
      </section>

      <section className="overflow-hidden px-5 lg:px-12 pt-16">
        <Heading title="From idea to done" text="Follow one task on its way through Taskfyer." />
        <Journey />
      </section>

      <section id="who" className="overflow-hidden px-5 lg:px-12 py-16">
        <Heading title="Who it's for" text="For anyone with more to do than they can keep in their head." />
        <Audience />
      </section>

      <section className="overflow-hidden px-5 lg:px-12 pb-16">
        <CallToAction />
      </section>

      <AnimatePresence>
        {scrolled && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            whileHover={{ y: -4 }}
            onClick={() => scroller.current?.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            className="brand-fill fixed bottom-4 right-4 z-30 flex h-11 w-11 sm:bottom-6 sm:right-6 sm:h-14 sm:w-14 items-center justify-center rounded-full text-white shadow-xl"
          >
            <ArrowUp size={22} />
          </motion.button>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}

export default Landing;
