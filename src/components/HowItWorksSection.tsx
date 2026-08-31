import { MessageSquare, Users, Trophy } from "lucide-react";

const steps = [
  {
    stepNumber: "01",
    icon: MessageSquare,
    title: "Describe your goal",
    description:
      "Tell us what you want to build or stop in your own words. No forms, no categories.",
  },
  {
    stepNumber: "02",
    icon: Users,
    title: "Meet your squad",
    description:
      "Our AI matches you with 3 people working toward a similar goal. Your accountability group is ready.",
  },
  {
    stepNumber: "03",
    icon: Trophy,
    title: "Show up daily",
    description:
      "Check in every day, build your streak, level up together. Your squad notices if you go quiet.",
  },
];

const HowItWorksSection = () => {
  return (
    <section className="bg-white px-6 py-20 md:py-24">
      <div className="mx-auto max-w-7xl">
        
        {/* Header */}
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-1.5 text-xs font-semibold text-green-700">
            <span>Simple 3-Step Process</span>
          </div>

          <h2 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
            How it works
          </h2>

          <p className="mt-4 text-base text-gray-600 sm:text-lg">
            Everything you need to turn daily goals into long-term habits.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div
                key={index}
                className="group relative flex flex-col justify-between rounded-3xl border border-gray-100 bg-white p-8 transition-all duration-200 hover:-translate-y-1 hover:border-gray-200 hover:shadow-xl hover:shadow-gray-100"
              >
                <div>
                  {/* Icon & Step Number */}
                  <div className="flex items-center justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 transition-colors group-hover:bg-green-600">
                      <Icon className="h-6 w-6 text-green-700 transition-colors group-hover:text-white" />
                    </div>

                    <span className="text-2xl font-black text-gray-300">
                      {step.stepNumber}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="mt-8 text-xl font-bold text-gray-900">
                    {step.title}
                  </h3>

                  {/* Description */}
                  <p className="mt-3 text-sm leading-relaxed text-gray-600">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;