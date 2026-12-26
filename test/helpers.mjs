// A minimal "browser" for tests: keeps cookies between requests like a real one would.

export const ORIGIN = "https://aurora.test";

export class Browser {
  constructor() {
    this.jar = new Map();
  }

  cookie(name) {
    return this.jar.get(name);
  }

  async request(handler, path, { method = "GET", form, origin = ORIGIN, site = "same-origin" } = {}) {
    const headers = new Headers({ host: "aurora.test", "x-forwarded-proto": "https" });
    if (this.jar.size) headers.set("cookie", [...this.jar].map(([k, v]) => `${k}=${v}`).join("; "));
    let body;
    if (form) {
      body = new URLSearchParams(form);
      headers.set("content-type", "application/x-www-form-urlencoded");
      if (origin) headers.set("origin", origin);
      if (site) headers.set("sec-fetch-site", site);
    }
    const response = await handler(new Request(ORIGIN + path, { method, headers, body }));
    this.lastSetCookies = response.headers.getSetCookie();
    for (const header of this.lastSetCookies) {
      const [pair, ...attrs] = header.split("; ");
      const eq = pair.indexOf("=");
      const name = pair.slice(0, eq);
      if (attrs.includes("Max-Age=0")) this.jar.delete(name);
      else this.jar.set(name, pair.slice(eq + 1));
    }
    return response;
  }
}

export const csrfFrom = (page) => page.match(/name="_csrf" value="([^"]+)"/)?.[1];
