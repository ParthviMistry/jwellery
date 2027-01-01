// Places on the storefront that show a media record. The names match MediaPlacements in the API.
export const mediaPlacements = [
  {
    value: "home-hero",
    label: "Home: main banner",
    hint: "2 image links, in order: the large photo, then the small one.",
  },
  {
    value: "home-collections",
    label: "Home: A piece for every you",
    hint: "3 image links, in order: the everyday edit, made to celebrate, a little more you.",
  },
  {
    value: "home-story",
    label: "Home: Not just worn",
    hint: "1 image link.",
  },
  {
    value: "home-journal",
    label: "Home: Style is in the details",
    hint: "2 image links, in order: left, then right.",
  },
  {
    value: "home-trade",
    label: "Home: Good design. Good business.",
    hint: "1 image link.",
  },
  {
    value: "home-social",
    label: "Home: Follow the little things",
    hint: "5 image links, from left to right. Phones show the first 3.",
  },
  {
    value: "shop-banner",
    label: "Shop: banner",
    hint: "1 image link. Use a wide photo with the jewellery on the right, because the heading covers the left.",
  },
];

export const getMediaPlacement = (value) =>
  mediaPlacements.find((placement) => placement.value === value);
