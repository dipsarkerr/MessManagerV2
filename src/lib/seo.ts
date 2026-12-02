export const pageHead = (title: string, description: string) => () => ({
  meta: [
    { title: `${title} — MessMate` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} — MessMate` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ],
});
