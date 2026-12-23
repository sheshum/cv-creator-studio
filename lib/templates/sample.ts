import type { CvContent } from "../sections/content";

/** Made-up details, used to show what a template looks like in the gallery. */
export const SAMPLE_CV: CvContent = {
  personal: {
    fullName: "Alex Morgan",
    headline: "Product designer",
    email: "alex@example.com",
    phone: "+44 20 7946 0000",
    location: "London",
  },
  sections: [
    {
      type: "summary",
      entries: [
        { text: "Designer with eight years of experience turning complex workflows into calm, clear products." },
      ],
    },
    {
      type: "experience",
      entries: [
        {
          role: "Lead product designer",
          company: "Northwind",
          start: "2021",
          end: "Present",
          description: "Redesigned onboarding and built the design system used by four teams.",
        },
        {
          role: "Product designer",
          company: "Fabrikam",
          start: "2017",
          end: "2021",
          description: "Designed the mobile app from first research to launch.",
        },
      ],
    },
    { type: "education", entries: [{ degree: "BA Interaction Design", school: "University of Leeds", start: "2013", end: "2016" }] },
    {
      type: "skills",
      entries: ["User research", "Prototyping", "Design systems", "Accessibility"].map((name) => ({ name })),
    },
  ],
};
