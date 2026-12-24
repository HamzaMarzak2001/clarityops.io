import { Contact } from "@/components/Contact";
import { Faq } from "@/components/Faq";
import { Footer } from "@/components/Footer";
import { Board } from "@/components/home/Board";
import { Builder } from "@/components/home/Builder";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Opening } from "@/components/home/Opening";
import { Problem } from "@/components/home/Problem";
import { Fit, OurPromise } from "@/components/home/Promise";
import { WhatItDoes } from "@/components/home/WhatItDoes";
import { Lift } from "@/components/Lift";
import { Nav } from "@/components/Nav";
import "./home.css";

export default function Home() {
  return (
    <>
      <Lift />
      <Nav />
      <main>
        <Opening />
        <Problem />
        <div className="paper-run">
          <Board />
          <WhatItDoes />
        </div>
        <HowItWorks />
        <OurPromise />
        <div className="paper-run"><Fit /></div>
        <Builder />
        <div className="paper-run white-run">
          <Faq />
          <Contact />
        </div>
      </main>
      <Footer />
    </>
  );
}
