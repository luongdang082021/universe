// The satellites simulated in Phase 7: slug -> JPL id, parent. Names vi/en are for generated docs.
export const SATELLITES = [
  ["moon", 301, "earth", "Mặt Trăng", "Moon"],
  ["phobos", 401, "mars", "Phobos", "Phobos"], ["deimos", 402, "mars", "Deimos", "Deimos"],
  ["io", 501, "jupiter", "Io", "Io"], ["europa", 502, "jupiter", "Europa", "Europa"], ["ganymede", 503, "jupiter", "Ganymede", "Ganymede"],
  ["callisto", 504, "jupiter", "Callisto", "Callisto"], ["amalthea", 505, "jupiter", "Amalthea", "Amalthea"],
  ["mimas", 601, "saturn", "Mimas", "Mimas"], ["enceladus", 602, "saturn", "Enceladus", "Enceladus"], ["tethys", 603, "saturn", "Tethys", "Tethys"],
  ["dione", 604, "saturn", "Dione", "Dione"], ["rhea", 605, "saturn", "Rhea", "Rhea"], ["titan", 606, "saturn", "Titan", "Titan"],
  ["hyperion", 607, "saturn", "Hyperion", "Hyperion"], ["iapetus", 608, "saturn", "Iapetus", "Iapetus"], ["phoebe", 609, "saturn", "Phoebe", "Phoebe"],
  ["ariel", 701, "uranus", "Ariel", "Ariel"], ["umbriel", 702, "uranus", "Umbriel", "Umbriel"], ["titania", 703, "uranus", "Titania", "Titania"],
  ["oberon", 704, "uranus", "Oberon", "Oberon"], ["miranda", 705, "uranus", "Miranda", "Miranda"],
  ["triton", 801, "neptune", "Triton", "Triton"], ["nereid", 802, "neptune", "Nereid", "Nereid"], ["proteus", 808, "neptune", "Proteus", "Proteus"],
].map(([slug, id, parent, vi, en]) => ({ slug, id, parent, name: { vi, en } }));
export const PARENT_ID = { earth: 399, mars: 499, jupiter: 599, saturn: 699, uranus: 799, neptune: 899 };
