/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  ALL SITE CONTENT LIVES HERE.
 *
 *  - Add an object to `projects` and a new planet appears in the solar system,
 *    on the radar, in the autopilot tour and in the classic view.
 *  - `planet` is optional. Without it the look is generated from the slug.
 *  - `skillGroups` become the asteroid belt (one asteroid per skill).
 *  - `experience` becomes the comet's timeline.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import type { Portfolio } from "./types";

export const portfolio: Portfolio = {
  profile: {
    name: "Ronak Jaiswal",
    role: "Web Developer",
    headline: "Shopify & web developer who builds stores to sell, not just to look good.",
    location: "Mumbai, India",
    bio: [
      "I’m a web developer in Mumbai. Most of my work is Shopify: storefronts, custom Liquid sections, checkout setup and the conversion details that turn traffic into orders.",
      "I design pages around how shoppers actually buy: a clear offer, product storytelling, trust and social proof, and a short path to checkout. When a brand needs more than a theme, I reach for PHP, Django, the MERN stack and REST APIs.",
      "Over two years across freelance, agency and full-time roles I’ve shipped 16+ stores and sites for brands in jewellery, fashion, furniture, skincare, manufacturing and the non-profit sector. I use AI tools daily to build faster and test ideas sooner.",
    ],
    stats: [
      { value: "16+", label: "stores & sites shipped" },
      { value: "30+", label: "brand accounts handled" },
      { value: "2+", label: "years building for clients" },
    ],
    email: "ronakrajjaiswal2005@gmail.com",
    phone: "+91 77000 66684",
    showPhone: false,
    links: [
      { label: "LinkedIn", href: "https://linkedin.com/in/ronak-jaiswal" },
      // TODO: add your GitHub profile, e.g. { label: "GitHub", href: "https://github.com/<you>" }
    ],
    resumeUrl: "/resume.html",
    // TODO: replace with the production domain once deployed.
    siteUrl: "https://ronak-portfolio-3d-olive.vercel.app",
  },

  projects: [
    {
      slug: "furniturewalla",
      name: "Furniturewalla",
      tagline: "Luxury furniture store with showrooms in Mumbai and Delhi",
      kind: "Shopify store",
      client: "Furniturewalla",
      year: "2025",
      summary: [
        "A Shopify store for a luxury furniture retailer covering sofas, living, dining, bedroom, décor and lighting.",
        "The catalogue is large, so navigation does the heavy lifting: a multi-level mega-menu by room, product type and size, with dedicated collections for customisable pieces, new arrivals and sale.",
      ],
      highlights: [
        "Video hero, shop-by-space, best-seller carousels with discount badges and shop-the-look",
        "“Customized Luxury” consultation CTA for high-ticket enquiries",
        "Store-locator pages with embedded maps linking online browsing to showroom visits",
      ],
      tech: ["Shopify", "Liquid", "JavaScript", "CSS", "CRO"],
      liveUrl: "https://furniturewalla.com",
      planet: {
        surface: "rocky",
        palette: ["#2a1810", "#8a5a36", "#e2b07a"],
        atmosphere: "#ffb070",
        radius: 2.6,
        moons: 2,
        tilt: 0.25,
      },
    },
    {
      slug: "shringaar",
      name: "Shringaar Jewellery",
      tagline: "925 sterling silver jewellery, merchandised for trust",
      kind: "Shopify store",
      client: "Shringaar Jewellery",
      year: "2025",
      summary: [
        "A Shopify store for a BIS-registered sterling silver brand, with collections for rings, earrings, chokers, bangles, wedding, men’s and silver articles.",
        "Silver is a trust purchase, so the homepage leads with hallmark and certification badges, free shipping and a 7-day return promise.",
      ],
      highlights: [
        "Best-seller and wedding carousels, shop-by-video and shop-by-occasion",
        "Pre-order products, first-order discount pop-up and WhatsApp chat",
        "FAQ section and an SEO blog for organic discovery",
      ],
      tech: ["Shopify", "Liquid", "SEO", "CRO"],
      liveUrl: "https://shringaarjewelleryindia.com",
      planet: {
        surface: "ice",
        palette: ["#3a4656", "#a9b8c8", "#f4f8ff"],
        atmosphere: "#cfe3ff",
        radius: 2.0,
        rings: { color: "#dfe8f5", tilt: 0.45 },
        tilt: 0.4,
      },
    },
    {
      slug: "preeti-nijhawan",
      name: "Preeti Nijhawan",
      tagline: "Print-led designer womenswear, reorganised around stories",
      kind: "Shopify store",
      client: "Preeti Nijhawan",
      year: "2025",
      summary: [
        "A redesign of the Shopify store for a designer womenswear label known for its prints.",
        "Navigation now follows the label’s themed collections (Bombay Affair, Valley of Flowers, Woodland Whispers) as well as category: co-ords, kurtas, tunics, dresses and jackets.",
      ],
      highlights: [
        "Video-led product showcases, shop-the-look and collection storytelling",
        "First-purchase discount pop-up and newsletter signup",
        "COD and secure payments with a multi-country region selector",
      ],
      tech: ["Shopify", "Liquid", "JavaScript", "UX"],
      liveUrl: "https://preetinijhawan.com",
      planet: {
        surface: "gas",
        palette: ["#4a1036", "#d24a7a", "#ffd0a8"],
        atmosphere: "#ff8ab8",
        radius: 3.0,
        rings: { color: "#f6b8c8", tilt: 0.2 },
        moons: 1,
        tilt: 0.15,
      },
    },
    {
      slug: "nocapcare",
      name: "NoCapCare",
      tagline: "Men’s essentials brand: strategy, bento UI and storefront",
      kind: "Shopify store",
      client: "NoCapCare",
      year: "2026",
      summary: [
        "I shape the brand’s positioning, offer and messaging, then turn that strategy into a Shopify storefront built to convert.",
        "I own the site end to end, from concept to launch: a bento-style, minimal grid for the homepage and product pages, and a short product-to-checkout flow.",
      ],
      highlights: [
        "Complete UI/UX design, concept to launch",
        "Bento grid layout for a modern, premium feel",
        "CRO-led homepage, collection and product-page structure",
      ],
      tech: ["Shopify", "Liquid", "Figma", "CRO"],
      planet: {
        surface: "crystal",
        palette: ["#0c1a1a", "#1f6f66", "#9ff2dd"],
        atmosphere: "#5fffd8",
        radius: 1.7,
        moons: 1,
        tilt: 0.6,
      },
    },
    {
      slug: "inviya",
      name: "INVIYA",
      tagline: "Corporate site for an Indorama-backed spandex fibre maker",
      kind: "Custom website",
      client: "INVIYA (Indorama Corporation)",
      year: "2026",
      summary: [
        "The corporate website for INVIYA, an Indian spandex fibre manufacturer, with dedicated pages for five sub-brands: INVIYA, ECOMODA 100, BLAKC, COLORITE and SNUGFIT.",
        "Multi-level navigation covers brands, media, resources, careers and contact, and the homepage pairs a hero brand slider with a global-presence section.",
      ],
      highlights: [
        "Five sub-brand sites under one navigation system",
        "Technical SEO: meta, Open Graph and Twitter tags, canonicals and indexing directives",
        "Cookie-consent banner and downloadable certificates and brochures",
      ],
      tech: ["PHP", "JavaScript", "HTML", "CSS", "Technical SEO"],
      liveUrl: "https://inviya.com",
      planet: {
        surface: "gas",
        palette: ["#0a1640", "#2f6fd0", "#8ff0ff"],
        atmosphere: "#6ac8ff",
        radius: 2.8,
        moons: 3,
        tilt: 0.1,
      },
    },
    {
      slug: "roti-bank",
      name: "Roti Bank",
      tagline: "Donation site for a Mumbai NGO feeding 18,000+ children",
      kind: "Custom website",
      client: "Roti Foundation Mumbai",
      year: "2026",
      summary: [
        "A donation-focused website for a Mumbai NGO that feeds more than 18,000 children across 53 schools, delivered through Zik Digital.",
        "The giving funnel is designed like a checkout: a ₹40-per-meal offer, an impact selector that turns an amount into children fed, and a sticky donate button.",
      ],
      highlights: [
        "Interactive impact selector and 80G tax-benefit trust cues",
        "Pages for impact, trustees, founder, gallery and a sourced fact sheet",
        "Hunger-data tracker and a newsletter archive with email and WhatsApp signup",
      ],
      tech: ["PHP", "JavaScript", "HTML", "CSS", "CRO"],
      liveUrl: "https://roti-bank-new-website.vercel.app",
      planet: {
        surface: "ocean",
        palette: ["#06264a", "#1d7a8c", "#d9c27a"],
        atmosphere: "#7fd0ff",
        radius: 2.2,
        moons: 1,
        tilt: 0.41,
      },
    },
    {
      slug: "bdk-jewellers",
      name: "BDK Jewellers",
      tagline: "Fine jewellery house since 1939, by private appointment",
      kind: "Custom website",
      client: "Bhagwan Dass Khanna",
      year: "2026",
      summary: [
        "A luxury website for a three-generation New Delhi fine-jewellery house, positioned around appointment-only private viewings.",
        "The lead path runs through appointment requests by contact form, email and WhatsApp, with tracking in place for ad measurement.",
      ],
      highlights: [
        "Video hero slider and mega-menu by jewellery type, gemstone and bridal line",
        "A dedicated page for every gemstone and bridal collection",
        "Site search, optimised images, Google Tag Manager and Meta Pixel",
      ],
      tech: ["PHP", "JavaScript", "GTM", "Meta Pixel"],
      liveUrl: "https://bdkjewellers.com",
      planet: {
        surface: "lava",
        palette: ["#120806", "#5a1a10", "#ffb347"],
        atmosphere: "#ff6a3a",
        radius: 2.1,
        tilt: 0.3,
      },
    },
    {
      slug: "oretto",
      name: "Oretto",
      tagline: "Quiet-luxury atelier for clothing and furniture",
      kind: "Custom website",
      client: "Oretto",
      year: "2026",
      summary: [
        "A minimalist brand website for a design atelier that spans clothing and furniture, with a separate lookbook and dynamic product pages for each line.",
        "The layout is editorial and typography-led, with video sections and a tabbed “Selected Pieces” showcase.",
      ],
      highlights: [
        "Separate lookbooks and dynamic product detail pages per line",
        "Editorial, typography-led layout with video sections",
        "Tabbed showcase and newsletter signup",
      ],
      tech: ["MongoDB", "Express", "React", "Node.js"],
      liveUrl: "https://oretto.com",
      planet: {
        surface: "ice",
        palette: ["#2b2722", "#9c9284", "#efe8dc"],
        atmosphere: "#f2e6cf",
        radius: 1.6,
        rings: { color: "#c9bda8", tilt: -0.35 },
        tilt: 0.2,
      },
    },
  ],

  sideProjects: [
    {
      name: "Katha Studios",
      kind: "Studio website",
      description:
        "Multi-page site for an Indian film production and distribution studio: verticals, film portfolio, team and press.",
      tech: ["HTML", "CSS", "Bootstrap", "JavaScript"],
      url: "https://kathastudios.co.in",
    },
    {
      name: "Ivoria Skincare",
      kind: "Shopify store",
      description:
        "Single-product store with the whole funnel built around one hero product: storytelling, benefits, reviews and FAQs.",
      tech: ["Shopify", "Liquid", "CRO"],
    },
    {
      name: "Ojasnoor",
      kind: "Shopify store",
      description:
        "Pre-launch skincare storefront with product pages built around benefits, ingredients and usage.",
      tech: ["Shopify", "Liquid"],
    },
    {
      name: "Buranshhh",
      kind: "Shopify store",
      description:
        "Theme customisation for a women’s fashion brand, with SEO-aware product content and clean mobile navigation.",
      tech: ["Shopify", "Liquid", "SEO"],
    },
    {
      name: "Body Sculptor",
      kind: "Shopify site",
      description: "Gym brand site with class and program listings and lead-generation forms.",
      tech: ["Shopify", "Liquid"],
    },
    {
      name: "Financial Management System",
      kind: "Web app",
      description:
        "Django app for tracking income, expenses and budgets, with role-based access and a reporting dashboard.",
      tech: ["Python", "Django", "PostgreSQL"],
    },
    {
      name: "Ecommerce clone",
      kind: "Web app",
      description: "Django storefront with authentication, product listings, cart and order processing.",
      tech: ["Python", "Django", "MySQL"],
    },
  ],

  skillGroups: [
    {
      name: "Shopify & ecommerce",
      color: "#7cf5c8",
      skills: ["Shopify", "Liquid", "Theme sections", "Checkout setup", "Shopify apps"],
    },
    {
      name: "Frontend",
      color: "#8ab8ff",
      skills: ["JavaScript", "React", "HTML", "CSS", "Bootstrap", "Figma"],
    },
    {
      name: "Backend & data",
      color: "#c79bff",
      skills: [
        "PHP",
        "Python",
        "Django",
        "Node.js",
        "Express",
        "REST APIs",
        "MySQL",
        "PostgreSQL",
        "MongoDB",
      ],
    },
    {
      name: "AI & automation",
      color: "#ffcf6e",
      skills: ["LLM APIs", "Prompt engineering", "Claude & Cursor", "Zapier", "Make"],
    },
    {
      name: "Growth",
      color: "#ff8f8f",
      skills: ["CRO", "Ecommerce SEO", "Technical SEO", "Meta Ads", "GTM", "Meta Pixel"],
    },
    {
      name: "CMS & tools",
      color: "#9ae6ff",
      skills: ["WordPress", "Git", "Postman", "Photoshop", "C# / .NET"],
    },
  ],

  experience: [
    {
      title: "Senior Shopify Developer",
      company: "Zik Digital LLP",
      start: "Sep 2026",
      end: "Present",
      points: [
        "Lead Shopify storefront builds for client brands, from design reference and requirements through custom Liquid sections, checkout setup and launch.",
        "Use AI coding assistants to speed up theme work and debug Liquid and JSON schema issues, cutting build and revision time.",
        "Own client communication and delivery across concurrent projects, from scoping to post-launch support.",
      ],
    },
    {
      title: "Brand Strategist & Web Developer",
      company: "NoCapCare",
      start: "Sep 2026",
      end: "Present",
      points: [
        "Shape positioning, offer and messaging for a men’s essentials brand.",
        "Own the Shopify storefront end to end: bento UI, custom sections and a short product-to-checkout flow.",
      ],
    },
    {
      title: "Web Developer Intern",
      company: "Scalar Tech Media",
      start: "Mar 2026",
      end: "Aug 2026",
      points: [
        "Built and shipped client websites end to end on Shopify, WordPress, the MERN stack and Django REST Framework.",
        "Point of contact for 30+ client brands: requirements, revisions and launch timelines across concurrent projects.",
      ],
    },
    {
      title: "Backend Intern",
      company: "Rocket Deals Pvt Ltd",
      start: "Jan 2026",
      end: "Feb 2026",
      points: [
        "Designed and tuned relational schemas and SQL queries for a deal-tracking and listing platform.",
        "Handled data cleaning, validation and migrations to keep production data consistent.",
      ],
    },
    {
      title: "Freelance Shopify & WordPress Developer",
      company: "Self-employed",
      start: "Oct 2024",
      end: "Dec 2025",
      points: [
        "Delivered Shopify storefronts end to end for direct clients: themes, catalogues, checkout, payments and shipping.",
        "Generated and refined product and SEO copy with AI tools for stores with 800+ products.",
        "Ran the full client cycle solo, from quoting to post-launch maintenance.",
      ],
    },
    {
      title: ".NET / Python Intern",
      company: "Scad Technologies",
      start: "Jul 2024",
      end: "Sep 2024",
      points: ["Built and maintained features for production software in .NET and Python in an agile team."],
    },
  ],

  education: [
    {
      degree: "B.Voc, Artificial Intelligence and Data Science",
      school: "Thakur College of Engineering and Technology",
    },
    { degree: "HSC", school: "Navneet College" },
    { degree: "SSC", school: "St. Xavier’s High School (Fort)" },
  ],

  certifications: ["Web Development — NASSCOM (2024)", "Business Intelligence — NASSCOM (2024)"],

  secret: {
    name: "Kepler-800",
    title: "You found the hidden world",
    fact: "Before building this solar system I wrote and refined product copy for a single store with more than 800 products. That is a lot more descriptions than there are asteroids in the belt.",
  },
};
