import Hero from "./components/sections/Hero";
import Partners from "@/app/fps/components/sections/Partners";
import Features from "@/app/components/sections/Features";
import Testimonials from "@/app/components/sections/Testimonials";

export default function Fps() {
    return (
      <div>
        <Hero />
        <Partners />
        <Features />
        <Testimonials />
      </div>
    );
  }