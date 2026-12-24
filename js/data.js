/* ==========================================================================
   SITE CONTENT  —  this is the only file you need to edit.

   Rules that keep it from breaking:
   • Keep every text value inside "double quotes".
   • Keep the commas between items. A missing comma is the #1 cause of a blank site.
   • If something is wrong, open the page, press F12, and read the Console:
     the browser tells you the line number.
   • Image file names are CASE-SENSITIVE on GitHub Pages:
     "Photo.JPG" and "photo.jpg" are different files.
   ========================================================================== */

window.SITE = {

  /* ---- Basics ---------------------------------------------------------- */
  title:   "ārtha by Manomay",               // browser tab title
  name:    "Manomay Upadhye",                // used in the footer
  favicon: "images/manomay-monogramblack.svg",

  // Header logo. If the image is missing the text shows instead.
  logoImage:  "images/manomay-monogramblack.svg",
  logoText:   "ārtha",
  // The site is dark, so a black logo is flipped to white automatically.
  // If your logo file is already white, set this to false.
  logoInvert: true,


  /* ---- Home page ------------------------------------------------------- */
  home: {
    // Each string is one line of the big headline.
    heading: ["Designed with integrity,", "Designed with intention."],
    subtext: "A collection of work across product design and development.",

    // Optional full-bleed image or looping video behind the headline,
    // e.g. "images/hero.jpg" or "images/hero.mp4". Leave "" for the drawing-sheet look.
    media: "",

    // Small info strip under the headline. {count} becomes the number of projects.
    meta: [
      { label: "Discipline", value: "Industrial design" },
      { label: "Focus",      value: "Product · Furniture · Interface" },
      { label: "Index",      value: "{count} Projects" }
    ],

    // Three short statements under the headline. Rewrite these in your own words.
    principles: [
      { title: "Function over form", text: "Clean, minimal products that prioritise how they work and aren't overdesigned." },
      { title: "Led by detail",      text: "A penchant for detail, carried from first sketch through CAD, simulation and rendering." },
      { title: "Made, not just modelled", text: "Rapid prototyping and woodworking keep ideas honest against real materials." }
    ],

    // Large statement before the footer.
    statement: "An industrial designer with a penchant for detail, drawn to clean, minimal products that put function ahead of form."
  },


  /* ---- Project categories ---------------------------------------------- */
  // Every project has a "section". The filter on the Projects page only appears
  // when two or more sections actually contain projects. This is how you can
  // keep engineering / CFD work on the same page without it diluting the design work.
  sections: [
    { id: "design",      label: "Design" },
    { id: "engineering", label: "Engineering & Simulation" }
  ],


  /* ---- About page ------------------------------------------------------ */
  about: {
    heading: "About me",
    photo:   "images/manomay-formal.jpeg",
    photoCaption: "",                      // optional line under the photo
    paragraphs: [
      "I am an industrial designer, motorsports enthusiast, and an avid learner with a penchant for detail.",
      "I try to work on projects that reflect my ideas, typically leaning towards clean, minimal products that prioritise function over form and aren't overdesigned.",
      "When I'm not designing, I'm usually reading about the political and economic state of the world, experimenting with culinary craft, or watching motorsports."
    ],
    cv: "",                                // e.g. "files/Manomay-CV.pdf" — shows a download link when filled in
    skills: [
      {
        heading: "Disciplines",
        items: ["Industrial Design", "Computer Aided Design", "Computational Fluid Dynamics", "UI / UX Design", "New Product Development", "Rapid Prototyping"]
      },
      {
        heading: "Tools & craft",
        items: ["Fusion 360 / Onshape", "ANSYS / SimScale", "Keyshot / Vizcom", "Figma / Affinity Suite", "HTML / CSS / JS", "Woodworking"]
      }
    ],
    // Optional. Leave empty [] to hide. Example:
    // { when: "2024", what: "UI Intern", where: "Centre for Railway Information Systems" }
    timeline: []
  },


  /* ---- Contact page ---------------------------------------------------- */
  contact: {
    heading: "Get in touch.",
    subtext: "Whether it's a project, a collaboration, or just a conversation, I'd love to hear from you.",
    email:   "manomay.upadhye.edu@gmail.com",

    // GitHub Pages has no server, so the form needs a free form service to deliver messages.
    // 1) Make a form at https://formspree.io  2) paste its URL here, e.g. "https://formspree.io/f/abcdwxyz"
    // While this is "", the Send button opens the visitor's email app with the message filled in instead.
    formEndpoint: "",

    links: [
      { label: "LinkedIn",                    url: "https://www.linkedin.com/in/manomayupadhye/" },
      { label: "Instagram @arthabymanomay",   url: "https://www.instagram.com/arthabymanomay/" },
      { label: "Instagram @curatedbymanomay", url: "https://www.instagram.com/curatedbymanomay/" }
    ]
  },


  /* ==========================================================================
     PROJECTS
     Order here = order on the site. Move a block up or down to reorder.

     TO ADD A PROJECT: copy the template below, paste it into the list (don't
     forget the comma between projects), drop your images in /images, commit.

       {
         title:    "Project name",                  // required
         subtitle: "One line that frames it",
         section:  "design",                        // "design" or "engineering" (see sections above)
         tags:     ["Product Design", "CAD"],       // first tag shows on the cards
         summary:  "One or two sentences for the cards.",
         description: [                             // one string per paragraph
           "First paragraph, the brief.",
           "Second paragraph, the process.",
           "Third paragraph, the outcome and your part in it."
         ],
         folder:   "images/my-project/",            // optional: then file names below can be short
         cover:    "cover.jpg",                     // image on the cards
         hero:     "hero.jpg",                      // big image on the project page (defaults to cover)
         gallery:  [
           "detail-1.jpg",
           "detail-2.jpg",
           { src: "wide.jpg", caption: "Exploded view", wide: true },   // wide: true = full width
           "walkthrough.mp4"                                            // videos work too
         ],
         year:  "2026",
         role:  "CAD Modeller",
         tools: "Fusion 360",
         links: [ { label: "View live", url: "https://…" } ],           // optional
         featured: true                             // true = shown in "Selected work" on the home page
       }

     Optional extras:  slug: "custom-url-name"   hidden: true (hides a draft)
                       coverPosition: "top"      coverFit: "contain" (for tall UI screens)
     ========================================================================== */

  projects: [

    {
      title:    "Saber & Sonic",
      subtitle: "Highway DC Fast chargers",
      section:  "design",
      tags:     ["Product Design", "Electric Mobility"],
      summary:  "Designing Highway EV chargers that are more human",
      description: [
        "The brief for this project was to create an ergonomically improved 240kW DC charger for one of India's largest EV Charger manufacturers.",
        "I was part of a 4 person team where I primarily worked on CAD Modelling that dealt with surfacing and constraints, along with working on project management, rendering, and ideations. ",
        "The end result was the Saber 240kW cabinet charger and the Sonic 300 kW satellite charging system. Both of these chargers were improved directions for user touchpoints, solving issues with understanding charger availability, handling fatigue, and frustrating user interfaces."
      ],
      cover:   "images/project0-sabersonic-darkreveal.png",
      hero:    "images/project0-sabersonic-darkreveal.png",
      gallery: [
         "images/project0-sabersonic-pitching.JPG",
         "images/project0-sabersonic-sketchdevelopments.png",
         "images/project0-sabersonic-sabercloseupscreen.png",
         "images/project0-sabersonic-soniccloseupstop.png"
      ],
      year:  "2026",
      role:  "CAD Modeller, Project Manager",
      tools: "Fusion 360, Keyshot, Vizcom",
      featured: true
    },

    {
      title:    "Project Karkinos",
      subtitle: "An underwater ROV for aquaculture",
      section:  "design",
      tags:     ["Product Design", "Electronics Design"],
      summary:  "Research-led design to build an underwater ROV for underwater farming.",
      description: [
        "The idea was to create an underwater ROV that can be used as a tool by aquaculture farmers.",
        "I was a part of a team working on this for the AgriHackathon, where the idea was that this ROV would be used to monitor plant growth, detect pH level imbalances, and be used for inspections amongst other tasks",
        "My responsibilities for this project primarily worked on ideating and modelling the design, based roughly on the body of a lobster/langoustine. I also helped with the electronics setup- which was a split processing module with a Raspberry Pi4B and an Arduino Nano."
      ],
      cover:   "images/project4-karkinos-revealdark.png",
      hero:    "images/project4-karkinos-reveallight.png",
      gallery: [
        "images/project4-karkinos-internals-closeup.png",
         "images/project4-karkinos-sketchdevelopments.png",
        "images/project4-karkinos-frontview.png"
      ],
      year:  "2026",
      role:  "CAD Modeller, Electronics Engineer",
      tools: "Fusion 360, Arduino IDE, Electronics",
      featured: true
    },

    {
      title:    "Bajaj SmokeChamp",
      subtitle: "An exploration in developing new products",
      section:  "design",
      tags:     ["Product Design", "New Product Development"],
      summary:  "Designing an affordable and easy-to-use smoke detection solution tailored for Indian households.",
      description: [
        "The brief for this project was to design an affordable, reliable, and easy-to-use smoke detection solution tailored for Indian households, especially in Tier 2 and Tier 3 cities, that minimizes false alarms, builds trust as a local brand, and raises fire safety awareness while overcoming barriers of price, enforcement, and accessibility.",
        "The process began with a study of the existing market for smoke detectors, followed by a search for gaps that Bajaj Electronics could address.",
        "This was a group project, where I primarily worked out the electronics behind the product and modelled it in 3D, along with contributing to research and ideation."
      ],
      cover:   "images/project1-bajaj_smokechamp-render-frontleft.png",
      hero:    "images/project1-bajaj_smokechamp-render-frontleft.png",
      gallery: [
        "images/project1-bajaj_smokechamp-sketches-v4.png",
        "images/project1-bajaj_smokechamp-render-interior.png",
        "images/project1-bajaj_smokechamp-render-left.png"
      ],
      year:  "2025",
      role:  "CAD Modeller, Electronics Engineer",
      tools: "Fusion 360, Arduino IDE",
      featured: true
    },

    {
      title:    "Banyan Bloom",
      subtitle: "A bar cabinet taking Gaudí-inspired ideas to Indian-inspired furniture",
      section:  "design",
      tags:     ["Furniture Design", "Hackathon"],
      summary:  "A design sprint focused on creating furniture inspired by the work of Antoni Gaudí, through the lens of Indian culture.",
      description: [
        "This project stemmed from a furniture design hackathon set by the furniture design company Meuble Craftsmen Co., in partnership with my university, to design furniture inspired by Gaudí's design principles that could be sold in Barcelona.",
        "The idea we had was to make a bar stand inspired by the shape of fungi and the banyan tree, which is a key part of Indian culture. The cabinet has a main cavity which is used for storing bottles of alcohol, and there are two shelves on top in the shape of leaves to hold wine glasses and spirits glasses, along with a surface for mixing.",
        "We pitched the idea to the director of Meuble Craftsmen Co on the last day- and we ended up with third place in the hackathon. "
      ],
      cover:   "images/project2-banyanbloom-photos-lightbg.JPG",
      hero:    "images/project2-banyanbloom-photos-lightbg.JPG",
      gallery: [
        "images/project2-banyanbloom-photos-darkbg.JPG",
         "images/project2-banyanbloom-sketchdevelopments.png",
        "images/project2-banyanbloom-photos-measuring.jpeg",
        "images/project2-banyanbloom-pitching.jpeg"
      ],
      year:  "2026",
      role:  "CAD Modeller, Woodworker",
      tools: "Fusion 360, Woodworking",
      featured: true
    },

    {
      title:    "Skills Showcase",
      subtitle: "A showcase of CAD modelling and rendering skills",
      section:  "design",
      tags:     ["CAD", "Product Design"],
      summary:  "An exercise in working with CAD and rendering.",
      description: [
        "These are various projects across the years where I was using Fusion 360 to model and render.",
        "All of these projects are separate from academic ones, intended to be an exercise in improving modelling and rendering skills.",
        "These projects include creating and rendering lamps and indoor equipment, as these test out lighting and complex surfacing geometry."
      ],
      cover:   "images/project6-skills-vipp-blender-front.PNG",
      hero:    "images/project6-skills-vipp-blender-closeup.PNG",
      gallery: [
        "images/project6-skills-redlamp.png",
        "images/project6-skills-frostylamp.png",
        "images/project6-skills-disneylamp.png"
      ],
      year:  "2023–2026",
      role:  "CAD Modeller",
      tools: "Fusion 360"
    },

    {
      title:    "Outside Design",
      subtitle: "Engineering and simulation work",
      section:  "design",
      tags:     ["Engineering", "Simulation"],
      summary:  "Projects where I worked on Aerodynamics and created simulations using CFD software",
      description: [
        "This is a collection of work from my Extended Essay during my IB and Formula1 in Schools work.",
        "My Extended Essay was in the subject of Design Technology, where I explored an optimisation problem on the Mumbai local train- which was the Bombardier EMU. I made various changes to the front fascia and recorded the effects using ANSYS Fluent. I learnt a lot about bluff body aerodynamics through this project.",
        "On the F1 in School side of things, I was a member of Team Diavolo. I worked as the Aerodynamicist and Sponsorship Manager. I tested all of our iterations using SimScale, which was our sponsor. The car I signed off on, Hades, went on to get us second runner's up in West India Finals."
      ],
      cover:   "images/project7-trainbody-testbed5.png",
      hero:    "images/project7-trainbody-testbed5.png",
      gallery: [
         "images/project7-trainbodies.png",
         "images/project7-simularesults.png",
         "images/project7-f1s-hadessim.png",
         "images/project7-f1s-natssim.png"
      ],
      year:  "2018-2024",
      role:  "Aerodynamicist, CAD Modeller",
      tools: "ANSYS Fluent, SimScale, Fusion360, OnShape"
    },


    /* ------------------------------------------------------------------
       Hidden for now (kept so nothing is lost). Delete "hidden: true"
       from a block to bring it back; it will appear after the six above.
       ------------------------------------------------------------------ */

    {
      hidden:   true,
      title:    "Interactive Healthcare Kiosk",
      subtitle: "A case study in healthcare navigation technology",
      section:  "design",
      tags:     ["Healthcare", "Information Design", "Product Design"],
      summary:  "A multi-modal wayfinding system for the healthcare environment.",
      description: [
        "This was a group project that explored how the navigation and wayfinding systems across large hospitals in our city worked, and the impact that these systems had on the patients and their families visiting the hospitals.",
        "We found that a lack of straightforward signs, outdated information, and illegible fonts contribute to stress, fatigue, and time wasted for patients and their family members.",
        "We decided to make a system which integrated a multi-functional kiosk along with a colour system that divided the hospital into four zones, reducing temporal and cognitive pressure on the users."
      ],
      cover:   "images/project3-kiosk_render-frontleft-closeup.PNG",
      hero:    "images/project3-kiosk_render-frontleft-closeup.PNG",
      gallery: [
        "images/project3-kiosk_render-frontright.png",
        "images/project3-kiosk_floormap-info-v2.png",
        "images/project3-kiosk_wip.png"
      ],
      year:  "2025",
      role:  "CAD Designer, UI Designer",
      tools: "Fusion 360, Figma, SketchUp"
    },

    {
      hidden:   true,
      title:    "UTS App Re-Design",
      subtitle: "Redesigning app interfaces to make them more usable",
      section:  "design",
      tags:     ["UI Design", "Internship"],
      summary:  "An internship project at CRIS on redesigning the UTS app UI.",
      description: [
        "This was an internship project at the Centre for Railway Information Systems in Mumbai, where I was a first-year intern.",
        "I worked with the UTS team to create a possible redesign for the UTS app.",
        "The UI refresh aimed to create a more user-friendly and visually appealing interface for the app, while keeping it within the existing design system shared by IRCTC, RailMadad and other apps."
      ],
      cover:   "images/project5-uts-home.png",
      hero:    "images/project5-uts-punarjivatu.png",
      gallery: [
        "images/project5-uts-journeybooking.png",
        "images/project5-uts-ticketbooking.png",
        "images/project5-uts-currentticket.png"
      ],
      year:  "2024",
      role:  "UI Intern",
      tools: "Figma"
    }

  ]
};
