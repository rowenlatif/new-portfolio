// Where to find Rowen, shared by the about page's Contact rows and the footer.
// Thumbnails pop up above each link on hover (the email one is still a stand-in);
// each preview box takes its image's own shape so nothing gets cropped.
export const contactLinks = [
  {
    label: "Email",
    value: "rowenlatif@gmail.com",
    href: "mailto:rowenlatif@gmail.com",
    thumb: "/images/about/business-card.png",
    ratio: 16 / 10,
    previewWidth: "w-44",
  },
  {
    label: "LinkedIn",
    value: "/in/rowen-latif",
    href: "https://www.linkedin.com/in/rowen-latif/",
    thumb: "/images/about/preview-linkedin.png",
    ratio: 1628 / 976,
    previewWidth: "w-48",
  },
  {
    label: "GitHub",
    value: "@rowenlatif",
    href: "https://github.com/rowenlatif",
    thumb: "/images/about/preview-github.png",
    ratio: 2596 / 1020,
    previewWidth: "w-64",
  },
];
