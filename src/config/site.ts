export const siteConfig = {
  name: "Tanvir Hossain",
  shortName: "TNV",
  title: "Tanvir Hossain — Software Developer & CSE Graduate",
  description:
    "Personal engineering portfolio and technical publication of Md Tanvir Hossain — B.Sc. in Computer Science & Engineering, full-stack web systems, database engineering, automation, and IoT.",
  publicEmail: "mdtanvir.engr@gmail.com",
  location: "Bangladesh",
  links: {
    github: "https://github.com/tanvireven",
    linkedin: "https://www.linkedin.com/in/tanvireven/",
    twitter: "https://twitter.com/tanvir_even",
    tnvcore: "https://tnvcore.com/",
  },
  navItems: [
    { label: "Projects", href: "/projects" },
    { label: "Blog", href: "/blog" },
    { label: "Stack", href: "/stack" },
    { label: "Experience", href: "/experience" },
    { label: "Playground", href: "/playground" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ] as const,
} as const;