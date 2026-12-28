"""
Sync the shared site header, footer and contact form into every HTML page.

The site is plain static HTML (no build step), so shared markup lives here.
Edit a partial below, then run from the project root:

    python tools/sync-layout.py

In a page, a partial is either a placeholder on its own line
    <!--@HEADER:about-->   <!--@FOOTER-->   <!--@FORM-->
or a previously injected block between markers
    <!-- layout:header about --> ... <!-- /layout:header -->
Both are replaced, so the script is safe to run repeatedly.
The header key marks the current nav item: home, about, services, work, blog, contact, none.
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent

SERVICES = [
    ("/services/technical-seo-services-kerala.html", "bi-gear-wide-connected", "Technical SEO", "Crawling, indexing, speed &amp; schema"),
    ("/services/local-seo-services-kerala.html", "bi-geo-alt", "Local SEO", "Google Maps &amp; the Local Pack"),
    ("/services/on-page-seo-services-kerala.html", "bi-file-earmark-text", "On-Page SEO", "Content, titles &amp; internal links"),
    ("/services/off-page-seo-services-kerala.html", "bi-link-45deg", "Off-Page SEO", "Authority &amp; link building"),
    ("/services/aeo-geo-services-kerala.html", "bi-stars", "AEO &amp; GEO", "AI Overviews, ChatGPT &amp; Perplexity"),
]


def header(active):
    def cur(key):
        return ' aria-current="page"' if key == active else ""

    items = "\n".join(
        f'                        <li><a href="{href}"><i class="bi {icon}" aria-hidden="true"></i><span>{name}<small>{desc}</small></span></a></li>'
        for href, icon, name, desc in SERVICES
    )
    return f"""    <a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header">
        <div class="shell">
            <a class="brand" href="/" aria-label="Antony Benny, SEO Expert in Kerala: home">
                <span class="brand-mark" aria-hidden="true">AB</span>
                <span class="brand-name">Antony<span>Benny</span></span>
            </a>
            <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Open menu">
                <span></span><span></span><span></span>
            </button>
            <nav class="nav" id="site-nav" aria-label="Main">
                <ul class="nav-list">
                    <li><a class="nav-link" href="/"{cur("home")}>Home</a></li>
                    <li><a class="nav-link" href="/about.html"{cur("about")}>About</a></li>
                    <li class="has-dropdown">
                        <button class="nav-link" type="button" aria-expanded="false" aria-controls="services-menu"{cur("services")}>Services <i class="bi bi-chevron-down" aria-hidden="true"></i></button>
                        <ul class="dropdown" id="services-menu">
{items}
                            <li><a href="/#services"><i class="bi bi-grid" aria-hidden="true"></i><span>All services<small>SEO, AEO, GEO &amp; consulting</small></span></a></li>
                        </ul>
                    </li>
                    <li><a class="nav-link" href="/#work"{cur("work")}>Portfolio</a></li>
                    <li><a class="nav-link" href="/blog.html"{cur("blog")}>Blog</a></li>
                    <li><a class="nav-link" href="/contact.html"{cur("contact")}>Contact</a></li>
                </ul>
                <div class="nav-cta">
                    <a href="/contact.html" class="button button--light button--sm">Let&rsquo;s Work Together <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
                </div>
            </nav>
        </div>
    </header>"""


def footer():
    services = "\n".join(
        f'                        <li><a href="{href}">{name}</a></li>' for href, _, name, _ in SERVICES
    )
    return f"""    <footer class="site-footer">
        <div class="shell">
            <div class="footer-grid">
                <div class="footer-about">
                    <a class="brand" href="/" aria-label="Antony Benny: home">
                        <span class="brand-mark" aria-hidden="true">AB</span>
                        <span class="brand-name">Antony<span>Benny</span></span>
                    </a>
                    <p>SEO Expert in Kerala and Co-Founder &amp; SEO Lead of Bamboost LLP, helping businesses grow through ethical, data-driven SEO, AEO and GEO. Based in Thrissur, working with clients across India and beyond.</p>
                    <div class="socials">
                        <a href="https://www.linkedin.com/in/antonybenny/" target="_blank" rel="noopener" aria-label="LinkedIn"><i class="bi bi-linkedin" aria-hidden="true"></i></a>
                        <a href="https://www.youtube.com/@antony_benny" target="_blank" rel="noopener" aria-label="YouTube"><i class="bi bi-youtube" aria-hidden="true"></i></a>
                        <a href="https://www.instagram.com/antonybenny_seo/" target="_blank" rel="noopener" aria-label="Instagram"><i class="bi bi-instagram" aria-hidden="true"></i></a>
                        <a href="https://www.facebook.com/share/1GVBX9SvyV/" target="_blank" rel="noopener" aria-label="Facebook"><i class="bi bi-facebook" aria-hidden="true"></i></a>
                    </div>
                </div>
                <div>
                    <p class="footer-title">Explore</p>
                    <ul class="footer-links">
                        <li><a href="/">Home</a></li>
                        <li><a href="/about.html">About</a></li>
                        <li><a href="/#work">Portfolio</a></li>
                        <li><a href="/blog.html">Blog</a></li>
                        <li><a href="/seo-expert-in-thrissur.html">SEO Expert in Thrissur</a></li>
                        <li><a href="/contact.html">Contact</a></li>
                    </ul>
                </div>
                <div>
                    <p class="footer-title">Services</p>
                    <ul class="footer-links">
{services}
                    </ul>
                </div>
                <div>
                    <p class="footer-title">Contact</p>
                    <ul class="footer-links">
                        <li><a href="mailto:antonybennyseo@gmail.com"><i class="bi bi-envelope" aria-hidden="true"></i> antonybennyseo@gmail.com</a></li>
                        <li><a href="tel:+918086374912"><i class="bi bi-telephone" aria-hidden="true"></i> +91 80863 74912</a></li>
                        <li><a href="https://wa.me/918086374912" target="_blank" rel="noopener"><i class="bi bi-whatsapp" aria-hidden="true"></i> WhatsApp</a></li>
                        <li><a href="https://www.google.com/maps?cid=9441526226750171891" target="_blank" rel="noopener"><i class="bi bi-geo-alt" aria-hidden="true"></i> Thrissur, Kerala, India</a></li>
                    </ul>
                </div>
            </div>
            <div class="footer-bottom">
                <p>&copy; <span data-year>2026</span> Antony Benny. All rights reserved.</p>
                <nav aria-label="Legal">
                    <a href="/privacy-policy.html">Privacy Policy</a>
                    <a href="/terms-and-conditions.html">Terms of Service</a>
                </nav>
            </div>
            <div class="footer-wordmark" aria-hidden="true"></div>
        </div>
    </footer>
    <a class="wa-float" href="https://wa.me/918086374912" target="_blank" rel="noopener" aria-label="Chat with Antony Benny on WhatsApp"><i class="bi bi-whatsapp" aria-hidden="true"></i></a>"""


def form():
    # Field names map to the Google Form (see assets/js/main.js). Do not rename them.
    return """                        <form id="portfolio-contact-form">
                            <div class="form-grid">
                                <div class="field">
                                    <label for="cf-name">Name <span class="req" aria-hidden="true">*</span></label>
                                    <input class="input" id="cf-name" type="text" name="entry.1814419371" autocomplete="name" placeholder="Your name" required>
                                </div>
                                <div class="field">
                                    <label for="cf-email">Email <span class="req" aria-hidden="true">*</span></label>
                                    <input class="input" id="cf-email" type="email" name="entry.841425161" autocomplete="email" placeholder="you@company.com" required>
                                </div>
                            </div>
                            <div class="field">
                                <label for="cf-site">Website <span class="opt">(optional)</span></label>
                                <input class="input" id="cf-site" type="text" inputmode="url" name="entry.869385120" autocomplete="url" placeholder="example.com">
                            </div>
                            <div class="field">
                                <label for="cf-msg">How can I help? <span class="req" aria-hidden="true">*</span></label>
                                <textarea class="input" id="cf-msg" name="entry.252903103" rows="4" placeholder="Tell me about your business and SEO goals" required></textarea>
                            </div>
                            <button type="submit" id="submit-btn" class="button button--primary button--block">
                                <span id="btn-text">Send Message</span> <i class="bi bi-send" aria-hidden="true"></i>
                            </button>
                            <div id="form-feedback" class="form-feedback" role="status" aria-live="polite" hidden></div>
                            <p class="form-note">Prefer a quick chat? <a href="https://wa.me/918086374912" target="_blank" rel="noopener">Message me on WhatsApp</a>.</p>
                        </form>"""


def wrap(name, body, arg=""):
    tag = f"layout:{name}" + (f" {arg}" if arg else "")
    return f"<!-- {tag} -->\n{body}\n<!-- /layout:{name} -->"


def sync(text):
    text = re.sub(
        r"^[ \t]*(?:<!--@HEADER:(\w+)-->|<!-- layout:header (\w+) -->.*?<!-- /layout:header -->)",
        lambda m: wrap("header", header(m.group(1) or m.group(2)), m.group(1) or m.group(2)),
        text, flags=re.S | re.M,
    )
    text = re.sub(
        r"^[ \t]*(?:<!--@FOOTER-->|<!-- layout:footer -->.*?<!-- /layout:footer -->)",
        lambda m: wrap("footer", footer()), text, flags=re.S | re.M,
    )
    text = re.sub(
        r"^[ \t]*(?:<!--@FORM-->|<!-- layout:form -->.*?<!-- /layout:form -->)",
        lambda m: wrap("form", form()), text, flags=re.S | re.M,
    )
    return text


def relativize(text, depth):
    """Rewrite root-absolute paths ("/assets/x.css") to relative ones ("assets/x.css",
    "../assets/x.css") so pages also render when opened straight from disk (file://).
    Absolute https:// URLs (canonical, Open Graph, schema) are left untouched."""
    up = "../" * depth

    def rel(url):
        if not url.startswith("/") or url.startswith("//"):
            return url
        rest = url[1:]
        if rest == "" or rest.startswith("#"):
            return (up or "./") + rest
        return up + rest

    def attr(m):
        name, value = m.group(1), m.group(2)
        if name in ("srcset", "imagesrcset"):
            value = ", ".join(
                " ".join([rel(part.split()[0])] + part.split()[1:])
                for part in value.split(",") if part.strip()
            )
        else:
            value = rel(value)
        return f'{name}="{value}"'

    text = re.sub(r'\b(href|src|srcset|imagesrcset)="([^"]*)"', attr, text)
    text = re.sub(r'("boundaryUrl":")(/[^"]+)"', lambda m: m.group(1) + rel(m.group(2)) + '"', text)
    return text


if __name__ == "__main__":
    changed = 0
    for path in sorted(ROOT.rglob("*.html")):
        if "node_modules" in path.parts or "tools" in path.parts:
            continue
        old = path.read_text(encoding="utf-8")
        new = sync(old)
        # Only pages using the shared layout (never /blogs). 404.html keeps absolute paths
        # because the host serves it for missing URLs at any depth.
        if "<!-- layout:header" in new and path.name != "404.html":
            new = relativize(new, len(path.relative_to(ROOT).parts) - 1)
        if new != old:
            path.write_text(new, encoding="utf-8", newline="\n")
            changed += 1
            print("synced", path.relative_to(ROOT))
    print(f"{changed} file(s) updated")
