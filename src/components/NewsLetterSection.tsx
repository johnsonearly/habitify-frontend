import { useState} from "react";
import type { FormEvent } from "react";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Check, Lock } from "lucide-react";

const NewsletterSection = () => {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
    }
  };

  return (
    <section className="bg-white px-6 py-20 md:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-green-600 via-green-600 to-green-700 px-6 py-16 text-center text-white shadow-2xl shadow-green-600/20 md:px-16 md:py-20">
          
          {/* Subtle Ambient Decorative Circles */}
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-green-500/20 blur-2xl" />

          <div className="relative z-10 mx-auto max-w-3xl">
            {/* Small Label */}
            <div className="mb-6 flex justify-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Weekly motivation • Habit insights • Accountability</span>
              </div>
            </div>

            {/* Heading */}
            <h2 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl md:leading-tight">
              Stay consistent with weekly habit insights
            </h2>

            {/* Description */}
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-green-100 sm:text-lg">
              Get practical advice, accountability tips, and motivation from people
              building habits just like you. No spam, ever.
            </p>

            {/* Form / State Handler */}
            <div className="mt-8">
              {!submitted ? (
                <form
                  onSubmit={handleSubmit}
                  className="mx-auto flex max-w-md flex-col gap-3 sm:flex-row sm:items-center"
                >
                  <div className="relative flex-1">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email address"
                      required
                      className="h-14 w-full rounded-full border border-white/20 bg-white/10 px-6 text-sm text-white placeholder:text-green-200/70 outline-none backdrop-blur-md transition-all duration-200 focus:border-white focus:bg-white/20 focus:ring-2 focus:ring-white/20"
                    />
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className="group inline-flex h-14 items-center justify-center gap-2 rounded-full bg-white px-8 text-sm font-semibold text-gray-900 transition-shadow duration-200 hover:bg-gray-50 hover:shadow-lg sm:w-auto"
                  >
                    <span>Subscribe</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </motion.button>
                </form>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md"
                >
                  <Check className="h-4 w-4 text-green-300" />
                  <span>You're in! Check your inbox soon for habit updates.</span>
                </motion.div>
              )}
            </div>

            {/* Trust Footer */}
            <div className="mt-6 flex items-center justify-center gap-2 text-xs font-medium text-green-100/80">
              <Lock className="h-3.5 w-3.5" />
              <span>Join 2,000+ builders. Unsubscribe anytime.</span>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};

export default NewsletterSection;