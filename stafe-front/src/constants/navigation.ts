export const mainNavigation = [
    {
      label: "Inicio",
      href: "/",
    },
    {
      label: "Negocios",
      href: "/businesses",
    },
    {
      label: "Categorías",
      href: "/categories",
    },
  ] as const;
  
  export const exploreNavigation = [
    {
      label: "Restaurantes",
      href: "/businesses?category=restaurants",
    },
    {
      label: "Supermercados",
      href: "/businesses?category=supermarkets",
    },
    {
      label: "Hoteles",
      href: "/businesses?category=hotels",
    },
    {
      label: "Farmacias",
      href: "/businesses?category=pharmacies",
    },
    {
      label: "Transporte",
      href: "/businesses?category=transport",
    },
    {
      label: "Herramientas",
      href: "/businesses?category=tools",
    },
  ] as const;