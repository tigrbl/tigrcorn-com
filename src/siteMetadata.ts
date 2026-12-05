import { articleNode, breadcrumbListSchema, jsonLdGraph, organizationNode, softwareApplicationNode, softwareSourceCodeNode, webSiteSchema } from "@mdwrk/structured-data";
import { articles, stableRelease } from "./data";

const origin = "https://tigrcorn.com";
const image = origin + "/assets/discovery-card.png";
const imageAlt = "Tigrcorn — ASGI3 Python web server";

function tags(title: string, description: string, canonical: string, article: boolean) {
  return {
    description,
    "og:type": article ? "article" : "website",
    "og:site_name": "Tigrcorn", "og:title": title, "og:description": description, "og:url": canonical,
    "og:image": image, "og:image:secure_url": image, "og:image:alt": imageAlt,
    "og:image:type": "image/png", "og:image:width": "1200", "og:image:height": "630",
    "twitter:card": "summary_large_image", "twitter:title": title, "twitter:description": description,
    "twitter:image": image, "twitter:image:alt": imageAlt,
  };
}

const pages = {
  "/": ["Tigrcorn — Modern ASGI3 Python Web Server", "Run Python services over HTTP/1.1, HTTP/2, HTTP/3, QUIC, and WebSocket with explicit operational controls."],
  "/platform/": ["Tigrcorn Web Platform", "Explore mTLS security, static asset delivery, application embedding, and package boundaries."],
  "/protocols/": ["Protocol Conformance Matrix — Tigrcorn", "Review protocol support and configuration for HTTP/1.1, HTTP/2, HTTP/3, QUIC, and WebSocket."],
  "/operations/": ["Operations Manual & Tuning — Tigrcorn", "Configure workers, proxy trust, and keep-alive using Tigrcorn deployment profiles."],
  "/proof/": ["Verifiable Product Proof & Conformance — Tigrcorn", "Review package coordinates, Python support, licensing, and certified boundaries."],
  "/articles/": ["Articles — Tigrcorn", "Read engineering articles about deploying, securing, and operating Tigrcorn."],
  "/releases/": ["Release Archives & Changelogs — Tigrcorn", "Read Tigrcorn release notes and changelogs."],
} as const;

export const routes = [...Object.keys(pages), ...articles.map((article) => "/articles/" + article.slug)];

export function normalizeRoute(path: string) {
  const basePath = path.replace(/\/$/, "");
  return basePath.startsWith("/articles/") ? basePath : basePath + "/";
}

export function routeMetadata(path: string) {
  const article = articles.find((entry) => "/articles/" + entry.slug === path);
  const page = pages[path as keyof typeof pages];
  const title = article ? article.title + " — Tigrcorn" : page?.[0] || "Page Not Found — Tigrcorn";
  const description = article?.excerpt || page?.[1] || "Browse Tigrcorn documentation and releases.";
  const canonical = origin + path;
  const orgId = origin + "/#organization";
  const siteId = origin + "/#website";
  const nodes = [
    organizationNode({ id: orgId, name: "Tigrcorn Project", url: origin + "/", sameAs: [stableRelease.githubUrl] }),
    webSiteSchema({ id: siteId, name: "Tigrcorn", url: origin + "/" }),
    { "@type": "WebPage", "@id": canonical + "#webpage", name: title, description, url: canonical, isPartOf: { "@id": siteId } },
  ];
  if (path === "/") {
    nodes.push(
      { ...softwareApplicationNode({ id: origin + "/#software", name: "Tigrcorn", description, url: canonical,
        applicationCategory: "DeveloperApplication", operatingSystem: "Linux, macOS, Windows", softwareVersion: stableRelease.version,
        offers: { "@type": "Offer", price: 0, priceCurrency: "USD", url: stableRelease.pypiUrl } }),
        downloadUrl: stableRelease.pypiUrl, publisher: { "@id": orgId }, license: "https://www.apache.org/licenses/LICENSE-2.0" },
      softwareSourceCodeNode({ id: origin + "/#source", name: "Tigrcorn source code",
        codeRepository: stableRelease.githubUrl, programmingLanguage: "Python" }),
    );
  } else {
    const parents = [{ label: "Home", href: origin + "/" }];
    if (article) parents.push({ label: "Articles", href: origin + "/articles/" });
    nodes.push(breadcrumbListSchema({ id: canonical + "#breadcrumbs", items: [
      ...parents, { label: article?.title || (path === "/articles/" ? "Articles" : title), href: canonical },
    ] }));
  }
  if (article) {
    nodes.push({
      ...articleNode({ id: canonical + "#article", name: article.title, headline: article.title, description, url: canonical,
        author: { "@type": "Organization", name: article.author }, publisher: { "@id": orgId },
        mainEntityOfPage: { "@id": canonical + "#webpage" } }),
      "@type": "TechArticle", image,
    });
  }
  const graph = JSON.stringify(jsonLdGraph(nodes)).replaceAll("<", "\\u003c");
  return { title, canonical, graph, tags: tags(title, description, canonical, Boolean(article)) };
}

export function updatePageHead(path: string) {
  const { title, canonical, tags, graph } = routeMetadata(path);
  document.title = title;
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.head.appendChild(document.createElement('link'));
    link.rel = 'canonical';
  }
  link.href = canonical;
  for (const [key, value] of Object.entries(tags)) {
    const attr = key.startsWith('og:') ? 'property' : 'name';
    let tag = document.querySelector<HTMLMetaElement>('meta[' + attr + '="' + key + '"]');
    if (!tag) {
      tag = document.head.appendChild(document.createElement('meta'));
      tag.setAttribute(attr, key);
    }
    tag.content = value;
  }
  document.getElementById('json-ld-schema')?.remove();
  let script = document.querySelector<HTMLScriptElement>('#page-structured-data');
  if (!script) {
    script = document.head.appendChild(document.createElement('script'));
    script.id = 'page-structured-data';
    script.type = 'application/ld+json';
  }
  script.textContent = graph;
}
