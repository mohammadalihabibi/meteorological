import { useEffect } from "react";

function setMetaTag(selector, attr, attrValue, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function useDocumentMeta({ title, description, path = "/" }) {
  useEffect(() => {
    if (title) {
      document.title = title;
      setMetaTag('meta[property="og:title"]', "property", "og:title", title);
      setMetaTag('meta[name="twitter:title"]', "name", "twitter:title", title);
    }

    if (description) {
      setMetaTag('meta[name="description"]', "name", "description", description);
      setMetaTag(
        'meta[property="og:description"]',
        "property",
        "og:description",
        description,
      );
      setMetaTag(
        'meta[name="twitter:description"]',
        "name",
        "twitter:description",
        description,
      );
    }

    const origin = window.location.origin;
    const canonicalUrl = `${origin}${path}`;
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", canonicalUrl);
  }, [title, description, path]);
}
