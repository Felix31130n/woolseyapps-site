"""Builds the Woolsey Studios site into docs/ (what gets served). Edit src/apps.json, then run: python3 build.py
   python3 build.py --preview DIR  writes home, support and privacy with .html links, for a private preview."""
import re
import json, shutil, sys, pathlib, urllib.parse
from html import escape as h

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / "src"
preview = "--preview" in sys.argv
OUT = pathlib.Path(sys.argv[sys.argv.index("--preview") + 1]) if preview else ROOT / "docs"
SITE = "https://www.woolseyapps.com/"
STUDIO = "woolseystudios@gmail.com"   # the public contact already shown on the live site
load = lambda n: json.loads((SRC / n).read_text())
data, games, meta = load("apps.json"), load("games.json"), load("meta.json")
apps = data["apps"]
sys.dont_write_bytecode = True
sys.path.insert(0, str(SRC))
from pages_apps import APPS            # a page for each app without a browser game
from pages_guides import GUIDES, GAME_FAQ   # question pages and free tools; the questions under each game
from pictures import SVG
APPLE_PT = data.get("apple_pt", "")    # App Store Connect's campaign provider number; empty = plain store links
meta.update({s: [p["title"], p["desc"]] for s, p in [*APPS.items(), *GUIDES.items()]})
ICON = {**{s: g["icon"] for s, g in games.items()}, **{s: p["icon"] for s, p in [*APPS.items(), *GUIDES.items()]}}
PLAY = {a["icon"] for a in apps if (SRC / "play" / f'{a["icon"]}.html').exists() or (SRC / "play" / a["icon"]).is_dir()}   # apps with a browser version; each gets its own page at /<icon>/
PAGE_OF = {**{g["icon"]: s for s, g in games.items()}, **{p["icon"]: s for s, p in APPS.items()}}   # app -> its own page
ORDER = {"live": 0, "review": 1, "soon": 2}
POLICY_DATE = "January 1, 2027"   # change only when the privacy words or the app list change
MAIL = f'<a href="mailto:{STUDIO}">{STUDIO}</a>'

def on(a, store):
    """Is the app public on this store ("apple" or "play")? An app can be on one store before the other."""
    return a["status"] == "live" and bool(a.get(store))

def fresh(t, a):
    """A sentence written while the app was waiting says where it is now."""
    if a["status"] != "live":
        return t
    where = "on the App Store and Google Play" if on(a, "apple") and on(a, "play") else "on the App Store now and coming soon to Google Play" if on(a, "apple") else "on Google Play now and coming soon to the App Store"
    t = re.sub(r"is coming soon to the App Store and Google Play", "is " + where, t)
    t = re.sub(r"The full app is coming soon\.", "The full app is on " + ("the App Store" if on(a, "apple") else "Google Play") + ".", t)
    return re.sub(r" Coming soon( to iPhone and Android)?\.$", "", t)

def inline(t):
    """Plain text with [words](page-address) links."""
    return re.sub(r"\[([^\]]+)\]\(([a-z0-9-]+)\)", lambda m: f'<a href="{m[2]}">{m[1]}</a>', h(t, quote=False))

def facts(slug):
    """What the page is, in the form search engines read (schema.org)."""
    home_ = {"@type": "Organization", "name": "Woolsey Studios", "url": SITE, "logo": SITE + "icons/basketball.webp"}
    out = []
    if slug == "":
        out = [{"@context": "https://schema.org", **home_}, {"@context": "https://schema.org", "@type": "WebSite", "name": "Woolsey Studios", "url": SITE}]
    elif slug in ICON:
        a = next(a for a in apps if a["icon"] == ICON[slug])
        if slug == PAGE_OF[a["icon"]] and a["status"] == "live":
            kind = {"strategy": "GameApplication", "tools": "BusinessApplication"}.get(a["cat"], "EducationalApplication")
            out.append({"@context": "https://schema.org", "@type": "MobileApplication", "name": a["name"], "description": a["line"], "url": SITE + slug,
                        "applicationCategory": kind, "operatingSystem": ", ".join(n for n, k in (("iOS", "apple"), ("Android", "play")) if on(a, k)), "image": f'{SITE}icons/{a["icon"]}.webp',
                        "installUrl": f'https://apps.apple.com/us/app/id{a["apple"]}' if on(a, "apple") else f'https://play.google.com/store/apps/details?id={a["play"]}', "author": home_,
                        "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}})
        out.append({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Woolsey Studios", "item": SITE},
            {"@type": "ListItem", "position": 2, "name": meta[slug][0].split(":")[0], "item": SITE + slug}]})
    return "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>\n' for x in out)

def apple_url(a, slug):
    u = f'https://apps.apple.com/us/app/id{a["apple"]}'
    return u + f'?pt={APPLE_PT}&amp;ct={("web-" + (slug or "home"))[:30]}&amp;mt=8' if APPLE_PT else u

def page(slug, body, current="", cls=""):
    title, desc = meta[slug]
    if slug in ICON:
        desc = fresh(desc, next(a for a in apps if a["icon"] == ICON[slug]))
    def link(href, text, key):
        cur = ' aria-current="page"' if key == current else ""
        return f'<a href="{href}"{cur}>{text}</a>'
    home, sup, priv = ("index.html", "support.html", "privacy.html") if preview else ("./", "support", "privacy")
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>{h(title)}</title>
<meta name="description" content="{h(desc)}">
<link rel="canonical" href="{SITE}{slug}">
<meta property="og:title" content="{h(title)}">
<meta property="og:description" content="{h(desc)}">
<meta property="og:type" content="website"><meta property="og:url" content="{SITE}{slug}"><meta property="og:site_name" content="Woolsey Studios">
<meta property="og:image" content="{SITE}share/{slug or "home"}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="icons/{ICON.get(slug, "basketball")}.webp">
{facts(slug)}<script>try{{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}}catch(e){{}}</script>
<link rel="stylesheet" href="style.css">
</head>
<body class="{cls}">
<header><div class="wrap"><a class="brand" href="{home}">Woolsey Studios</a>
<nav>{link(home, "Home", "home")}{link(sup, "Support", "support")}{link(priv, "Privacy", "privacy")}<button id="theme" type="button"></button></nav></div></header>
<main>
{body}
</main>
<footer><div class="wrap">© 2026 Woolsey Studios · {MAIL} · <a href="{sup}">Support</a> · <a href="{priv}">Privacy policy</a></div></footer>
<script>
(function(){{var r=document.documentElement,b=document.getElementById("theme"),m=matchMedia("(prefers-color-scheme: dark)");
function dark(){{return r.dataset.theme?r.dataset.theme==="dark":m.matches}}
function label(){{b.textContent=dark()?"☀ Light":"☾ Dark";b.setAttribute("aria-label","Switch to "+(dark()?"light":"dark")+" mode")}}
b.onclick=function(){{r.dataset.theme=dark()?"light":"dark";try{{localStorage.setItem("theme",r.dataset.theme)}}catch(e){{}}label()}};
m.addEventListener("change",label);label()}})();
</script>
</body>
</html>
'''

def play_url(a, slug="home"):
    """The page's name goes along, so Google Play can say in totals which page led to a download."""
    return f'https://play.google.com/store/apps/details?id={a["play"]}&amp;referrer=' + urllib.parse.quote(f"utm_source=woolseyapps&utm_medium=website&utm_campaign={slug or 'home'}", safe="")

def store_buttons(a, slug):
    """Both stores on a computer; on a phone, only the one that phone can use (see STORE_JS)."""
    if a["status"] != "live":
        return '<p class="soon"><strong>Coming soon to the App Store and Google Play.</strong></p>'
    out = f'<a class="btn buy" data-os="ios" href="{apple_url(a, slug)}">Download on the App Store</a>' if on(a, "apple") else '<p class="soon" data-os="ios-note">Coming soon to iPhone and iPad. It is on Android now.</p>'
    if on(a, "play"):
        out += f'<a class="btn buy" data-os="android" href="{play_url(a, slug)}">Get it on Google Play</a>'
    else:
        out += '<p class="soon" data-os="android-note">Coming soon to Android. It is on iPhone and iPad now.</p>'
    return f'<div class="stores">{out}</div>'

STORE_JS = """<script>(function(){var u=navigator.userAgent,d=document.documentElement;
if(/Android/.test(u))d.dataset.os="android";else if(/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1))d.dataset.os="ios"})()</script>"""

def blocks(body):
    out = []
    for kind, v in body:
        if kind in ("h2", "h3"): out.append(f"<{kind}>{h(v, quote=False)}</{kind}>")
        elif kind == "p": out.append(f"<p>{inline(v)}</p>")
        elif kind == "ul": out.append("<ul>" + "".join(f"<li>{inline(x)}</li>" for x in v) + "</ul>")
        elif kind == "table":
            out.append('<div class="tbl"><table><thead><tr>' + "".join(f"<th>{h(c)}</th>" for c in v[0]) + "</tr></thead><tbody>"
                       + "".join("<tr>" + "".join(f"<td>{h(c, quote=False)}</td>" for c in r) + "</tr>" for r in v[1:]) + "</tbody></table></div>")
        elif kind == "morse":
            codes = re.search(r"var M=(\{.*?\}),B=", (SRC / "tools/morse.html").read_text())[1]
            pairs = re.findall(r'(?:^|[{,])"?([A-Z0-9])"?:"([.-]+)"', codes)
            pairs.sort(key=lambda p: (p[0].isdigit(), p[0]))
            out.append('<div class="abc">' + "".join(f'<div><b>{k}</b><span>{c.replace(".", "•").replace("-", "–")}</span></div>' for k, c in pairs) + "</div>")
    return "".join(out)

def faq(qa):
    return "<h2>Common questions</h2>" + "".join(f"<h3>{h(q, quote=False)}</h3><p>{inline(a)}</p>" for q, a in qa)

def label(slug):
    return APPS[slug]["nav"] if slug in APPS else GUIDES[slug]["nav"] if slug in GUIDES else games[slug]["short"] + " (play free)"

def related(slugs):
    return '<h2>Keep going</h2><ul class="rel">' + "".join(f'<li><a href="{s}">{h(label(s))}</a></li>' for s in slugs) + "</ul>" if slugs else ""

def app_box(a, slug, line):
    return f'''<aside class="appbox"><img src="icons/{a["icon"]}.webp" alt="" width="76" height="76"><div><h2>{h(a["name"])}</h2><p>{line}</p>{store_buttons(a, slug)}</div></aside>'''

def price_line(a):
    sec = next(s for s in data["sections"] if s["id"] == a["cat"])
    return {"courses": "Parts 1 to 3 are free, then $19.99 once for the rest.", "tools": "Free."}.get(a["cat"], "Free to start, one $1.99 unlock.") + " No ads, no subscription."

def shots(icon, name):
    got = sorted((SRC / "shots").glob(f"{icon}-*.webp"))
    return '<div class="shots">' + "".join(f'<img src="shots/{f.name}" alt="{h(name)} app, picture {i} of {len(got)}" width="360" height="{json.loads((SRC / "shots/sizes.json").read_text())[f.name]}" loading="lazy">' for i, f in enumerate(got, 1)) + "</div>" if got else ""

def app_page(slug, p):
    a = next(a for a in apps if a["icon"] == p["icon"])
    guides = [s for s, g in GUIDES.items() if g["icon"] == p["icon"] and s not in p["rel"]]
    return page(slug, f'''<div class="wrap doc guide"><p><a href="./">← All apps</a></p><h1>{h(p["h1"], quote=False)}</h1><p class="lead">{h(p["intro"], quote=False)}</p>
{play_box(a)}{app_box(a, slug, h(price_line(a)))}{shots(a["icon"], a["name"])}{blocks(p["body"])}{faq(p["faq"])}{related(guides + p["rel"])}</div>''' + STORE_JS, cls="guidepage")

def guide(slug, p):
    a = next(a for a in apps if a["icon"] == p["icon"])
    g = games.get(p["game"])
    tool = (SRC / "tools" / f'{p["tool"]}.html').read_text() if p.get("tool") else ""
    pic = f'<figure>{SVG[p["svg"]]}</figure>' if p.get("svg") else ""
    go = f'''<a class="playbox" href="{p["game"]}"><img src="icons/{a["icon"]}.webp" alt="" width="76" height="76" loading="lazy"><span><b>{"Practice it in a free game" if g else "Learn it properly"}</b>{h(g["short"]) + ", free in your browser. Nothing to install." if g else h(a["name"]) + ". " + h(price_line(a))}</span></a>'''
    return page(slug, f'''<div class="wrap doc guide"><p><a href="./">← All apps</a></p><h1>{h(p["h1"], quote=False)}</h1><p class="lead">{h(p["intro"], quote=False)}</p>
{tool}{pic}{go if not tool else ""}{blocks(p["body"])}{go if tool else ""}{app_box(a, slug, h(price_line(a)))}{related([s for s in p["rel"] if s != p["game"]])}</div>''' + STORE_JS, cls="guidepage")

START = {"courses": "Start free", "tools": "Use it free"}   # the word on the button that opens an app's own page; games say Play free
FREE_PART = {"courses": "Parts 1 to 3, every lesson.", "tools": "The whole app, free."}

SHORTER = {"markets": "Stock Market Course"}   # a name that fits the slim bar

def own_page(a):
    """/<icon>/: the app itself, filling the screen, under one slim bar with its store buttons (like /grief)."""
    slug, live = PAGE_OF[a["icon"]], a["status"] == "live"
    name = games[slug]["short"] if slug in games else SHORTER.get(a["icon"]) or a["name"].split(":")[0]
    src = f'../play/{a["icon"]}.html?page' if (SRC / "play" / f'{a["icon"]}.html').exists() else f'../play/{a["icon"]}/'
    desc = f'{name}, free in your browser. Nothing to install and no sign-in. {a["line"]}'
    get = "<span>App coming soon</span>"
    if live:
        get = f'<a data-os="ios" href="{apple_url(a, a["icon"])}">App Store</a>' if on(a, "apple") else '<span data-os="ios-note">iPhone app coming soon</span>'
        get += f'<a data-os="android" href="{play_url(a, a["icon"])}">Google Play</a>' if a.get("play") else '<span data-os="android-note">Android app coming soon</span>'
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="only light"><meta name="theme-color" content="#14141c">
<title>{h(name)}: free in your browser</title>
<meta name="description" content="{h(desc)}">
<link rel="canonical" href="{SITE}{slug}">
<meta property="og:title" content="{h(name)}: free in your browser"><meta property="og:description" content="{h(desc)}">
<meta property="og:type" content="website"><meta property="og:url" content="{SITE}{a["icon"]}/"><meta property="og:image" content="{SITE}share/{slug}.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../icons/{a["icon"]}.webp"><link rel="apple-touch-icon" href="../icons/{a["icon"]}.webp">
<style>
html,body{{margin:0;height:100%;overflow:hidden;background:#14141c}}
body{{display:flex;flex-direction:column;height:100vh;height:100dvh;box-sizing:border-box;padding-top:env(safe-area-inset-top);font:600 15px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#fff}}
header{{flex:none;display:flex;align-items:center;gap:8px;padding:5px 10px}}
a{{color:inherit;text-decoration:none}}
.home{{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:38px;padding:0 8px 0 4px}}
.home i{{display:none;font-style:normal}}
h1{{font:inherit;margin:0;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center;color:#d5d6e0}}
.get{{flex:none;display:flex;align-items:center;gap:8px}}
.get a{{display:inline-flex;align-items:center;min-height:38px;padding:0 14px;border-radius:999px;background:#fff;color:#14141c}}
.get span{{font-size:13px;color:#d5d6e0}}
a:focus-visible{{outline:3px solid #7fd0ff;outline-offset:2px}}
iframe{{flex:1;min-height:0;width:100%;border:0;display:block;background:#fff;color-scheme:only light}}
[data-os=ios] [data-os^=android],[data-os=android] .get:has(a[data-os=android]) [data-os^=ios]{{display:none}}
@media (max-width:640px){{.home b{{display:none}}.home i{{display:inline}}html:not([data-os=ios]) [data-os=ios-note],[data-os=android-note]{{display:none}}}}
@media (max-width:460px){{html:not([data-os]) body:has(a[data-os=android]) h1{{display:none}}.get{{margin-left:auto}}html:not([data-os]) .get a{{padding:0 11px;font-size:14px}}}}
@media (max-height:480px){{header{{padding:2px 10px}}.home,.get a{{min-height:32px}}}}
</style>
</head>
<body>
<header><a class="home" href="../" aria-label="Woolsey Studios, all apps">‹ <b>Woolsey Studios</b><i>All apps</i></a><h1>{h(name)}</h1><div class="get">{get}</div></header>
<iframe src="{src}" title="{h(name)}" allow="fullscreen; autoplay; clipboard-write; web-share" allowfullscreen></iframe>
{STORE_JS}
<script>document.querySelector("iframe").addEventListener("load",function(){{this.contentWindow.focus()}})</script>
</body>
</html>
'''

def play_files():
    """The browser versions, each told which stores have its app and where its own page is. Only apps.json knows; nothing is typed twice."""
    shutil.copytree(SRC / "play", OUT / "play", dirs_exist_ok=True)
    stores = {}
    for a in apps:
        if a["icon"] not in PLAY:
            continue
        stores[a["icon"]] = {"ios": apple_url(a, a["icon"]).replace("&amp;", "&") if on(a, "apple") else "",
                             "play": play_url(a, a["icon"]).replace("&amp;", "&") if on(a, "play") else ""}
        f = OUT / "play" / f'{a["icon"]}.html'
        if f.exists():
            add = json.dumps({**stores[a["icon"]], "page": f'/{a["icon"]}/'})
            t, n = re.subn(r"window\.WS_WEB *= *\{[^}]*\}", lambda m: f"{m[0]};Object.assign(window.WS_WEB,{add})", f.read_text(), count=1)
            assert n == 1, f
            f.write_text(t)
    (OUT / "play" / "stores.js").write_text("window.WS_STORES = " + json.dumps(stores) + ";\n")

def play_box(a):
    """The big button that opens the app's own page."""
    return f'''<a class="playbox" href="{a["icon"]}/"><img src="icons/{a["icon"]}.webp" alt="" width="76" height="76"><span><b>{START.get(a["cat"], "Play free")} in your browser</b>{FREE_PART.get(a["cat"], "The free part of the app, right here.")} Nothing to install.</span></a>''' if a["icon"] in PLAY else ""

def card(a, sec):
    """Every app that runs in the browser says so, opens its own page, and has a button for each store it is on."""
    base = SITE if preview else ""
    if a.get("web"):   # a free app that lives only on this site
        badge, btn = '<span class="badge live">Free in your browser</span>', f'<a class="btn go" href="{base}{a["web"]}">Open the app</a>'
    else:
        ready = a["icon"] in PLAY
        badge = '<span class="badge live">Free in your browser</span>' if ready else '<span class="badge">Coming soon</span>'
        btn = f'<a class="btn go" href="{base}{a["icon"]}/">{START.get(a["cat"], "Play free")}</a>' if ready else ""
        if a["status"] == "live":
            btn += f'<a class="btn" href="{apple_url(a, "home")}">Download on the App Store</a>' if on(a, "apple") else ""
            btn += f'<a class="btn" href="{play_url(a)}">Get it on Google Play</a>' if on(a, "play") else '<p class="soon">Coming soon to Google Play</p>'
            btn += "" if on(a, "apple") else '<p class="soon">Coming soon to the App Store</p>'
        else:
            btn += '<p class="soon">Coming soon to the App Store and Google Play</p>'
    return f'''<article class="card"><img src="icons/{a["icon"]}.webp" alt="" width="76" height="76" loading="lazy">{badge}
<h3>{h(a["name"]) if a["icon"] not in PAGE_OF or preview else f'<a href="{PAGE_OF[a["icon"]]}">{h(a["name"])}</a>'}</h3><p>{h(a["line"])}</p><p class="price">{h(a.get("price", sec["price"]))}</p>{btn}</article>'''

def guides_home():
    tools = "".join(f'<li><a href="{s}">{h(p["nav"])}</a></li>' for s, p in GUIDES.items() if p.get("tool"))
    qs = "".join(f'<li><a href="{s}">{h(p["nav"])}</a></li>' for s, p in GUIDES.items() if not p.get("tool"))
    return f'''<section id="guides"><div class="wrap"><h2>Free tools and quick answers</h2><p class="sub">No sign-in and nothing to install.</p>
<div class="links"><div><h3>Free tools</h3><ul>{tools}</ul></div><div><h3>Quick answers</h3><ul class="cols">{qs}</ul></div></div></div></section>'''

def home():
    secs, jumps = [], []
    for s in data["sections"]:
        mine = sorted((a for a in apps if a["cat"] == s["id"]), key=lambda a: ORDER[a["status"]])
        if not mine:
            continue
        n = len(mine)
        jumps.append(f'<a href="#{s["id"]}">{s["title"]} ({n})</a>')
        secs.append(f'''<section id="{s["id"]}"><div class="wrap"><h2>{s["title"]}</h2>
<p class="sub">{n} {s["unit"][n != 1]}. {h(s["blurb"])}</p>
<div class="grid">{"".join(card(a, s) for a in mine)}</div></div></section>''')
    base = SITE if preview else ""
    icons = "".join(f'<a href="{base}{a["icon"]}/"><img src="icons/{a["icon"]}.webp" alt="{h(a["name"])}, free in your browser" width="120" height="120"></a>' for a in apps if a["icon"] in PLAY)
    return page("", f'''<div class="wrap hero"><div><h1>Apps for the things you keep searching for</h1>
<p>Each Woolsey Studios app started as a search that came up short. Learn a sport your kids play, a new hobby, or a skill for work, in plain language and with games that teach by doing.</p>
<p class="try"><b>Every app is free to try right here in your browser.</b> Tap a picture to open one. Nothing to install.</p>
<div class="jump">{"".join(jumps)}</div></div><div class="icons">{icons}</div></div>
{"".join(secs)}
{"" if preview else guides_home()}
<div class="wrap facts">
<div><h3>Free to start</h3><p>Every game opens free. One $1.99 unlock opens the rest, forever. Courses open the first 3 parts free, then $19.99 once. No subscriptions.</p></div>
<div><h3>No ads, no sign-in</h3><p>Your progress stays on your phone. Nothing to sign up for.</p></div>
<div><h3>Plain language</h3><p>Written for adults at any level, with Read to me on every screen.</p></div></div>''', "home")

# The TWC contact address is typed by hand into docs/twc-email.js; the build never overwrites that file.
TWC_SCRIPT = """<script src="twc-email.js"></script><script>
if (window.TWC_EMAIL) { var a = document.createElement("a"); a.href = "mailto:" + TWC_EMAIL; a.textContent = TWC_EMAIL;
  document.getElementById("twc-email").replaceChildren(a); }
</script>"""

def support():
    priv = "privacy.html" if preview else "privacy"
    qa = [("How do I restore my unlock on a new phone?", "Sign in to the same Google Play or Apple account you bought it with, install the app, then tap Restore purchase on the unlock screen. You never pay twice."),
          ("Can I get a refund?", 'Purchases are handled by Google Play or the App Store. Request a refund through them: Google Play order history, or <a href="https://reportaproblem.apple.com">reportaproblem.apple.com</a> for Apple.'),
          ("My progress disappeared.", "Progress is saved only on your device. Uninstalling the app or clearing its data erases it. There is no account, so it cannot be moved to another phone."),
          ("Do the apps need the internet?", "No. Once installed they work offline."),
          ("Do you collect my data?", f'No. No accounts, no ads, no tracking. See the <a href="{priv}">Privacy Policy</a>.'),
          ("TWC Cost per SF questions?", f'Email <span id="twc-email">{MAIL}</span>.')]
    intro = f'<p>Need help with a Woolsey Studios app? Email {MAIL}. Tell us which app, what phone or tablet you use, and what happened. A real person reads every message, usually within two business days.</p>'
    return page("support", '<div class="wrap doc"><h1>Support</h1>' + intro + "<h2>Common questions</h2>"
                + "".join(f"<h3>{q}</h3><p>{a}</p>" for q, a in qa) + TWC_SCRIPT + "</div>", "support")

def privacy():
    names = [a["name"] for a in apps if a["icon"] != "twc" and not a.get("web")] + ["10-Minute Sketch: Pen & Ink"]
    listed = h(", ".join(names[:-1]) + " and " + names[-1])
    parts = [("What the games collect", "Nothing. The games have no accounts, no sign-in, no advertising, and no analytics or tracking tools. They do not collect, sell or share personal information, and they do not send anything about you or your play to Woolsey Studios or anyone else."),
     ("What stays on your device", "Each game saves your progress on your own device: stars, levels finished, best scores, your day streak, questions to review, cards collected and settings such as text size and sound. Each game also keeps simple counts on the device, such as how many times a level was started or finished. These are numbers only, with no name or ID attached, and they never leave the device. You can erase all of it at any time with the game's reset button, by clearing the app's data, or by uninstalling the app."),
     ("Photos (10-Minute Sketch)", "10-Minute Sketch lets you add a photo of your paper drawing to its sketchbook. The photo is chosen by you, made smaller on your device and saved only on your device. It is never uploaded or shared. Removing the app or resetting its data deletes the photos."),
     ("Read to me", "The Read to me button reads the screen out loud using the voice built into your device. Woolsey Studios receives nothing from it."),
     ("Purchases", "The one-time unlock is sold through Google Play or the App Store. Payment is handled entirely by Google or Apple. Woolsey Studios never sees your payment details, name or email address."),
     ("Links to other apps", 'The "More apps" page lists other Woolsey Studios apps. Tapping one opens its store page. Nothing is sent from the game when you do.'),
     ("Store buttons on this website", "A store button carries the name of the page it is on. Apple and Google use it to tell us, in totals only, how many downloads came from each page. It says nothing about who you are. The website itself counts no visitors and sets no cookies."),
     ("Grief Support (on this website)", 'The free grief app at woolseyapps.com/grief saves what you write, and any photo you add, in your own browser on your own device. None of it is sent to Woolsey Studios or anyone else, and this site counts no visitors. A text or email you choose to send goes through your own phone. "Delete everything" inside the app removes what it saved. The site is hosted by GitHub, which, like any web host, receives your IP address when a page loads.'),
     ("Audience", "The games are made for adults: parents learning their kids' sports and adults taking up a new hobby or skill. They are written in plain language so anyone can follow them. They are not directed to children and collect no information from anyone."),
     ("Changes", "If this policy changes, the new version will be posted at this same address with a new effective date."),
     ("Contact", f"Woolsey Studios, Bellingham, Washington, USA. Email: {MAIL}")]
    head = f'<h1>Privacy Policy</h1><p>Woolsey Studios. Effective {POLICY_DATE}.</p><p>This policy covers every Woolsey Studios game and course: {listed}. TWC Cost per SF has its own policy on its store page.</p>'
    return page("privacy", '<div class="wrap doc">' + head + "".join(f"<h2>{t}</h2><p>{p}</p>" for t, p in parts) + "</div>", "privacy")

# Short addresses for captions people have to type, e.g. /sisyphus: icon name -> address.
SHORT = {"philosophy": "sisyphus"}

def short_page(a, slug):
    store = f'https://apps.apple.com/us/app/id{a["apple"]}'
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>{h(a["name"])}</title>
<meta name="description" content="{h(a["line"])}">
<link rel="canonical" href="{SITE}{PAGE_OF[a["icon"]]}">
<script>if(/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1))location.replace("{store}");</script>
<script>try{{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}}catch(e){{}}</script>
<link rel="stylesheet" href="../style.css">
</head>
<body>
<main><div class="wrap" style="max-width:420px;text-align:center;padding-top:48px;padding-bottom:48px">
<img src="../icons/{a["icon"]}.webp" alt="" width="120" height="120" style="border-radius:26px">
<h1 style="font-size:30px">{h(a["name"])}</h1>
<p>{h(a["line"])}</p>
<p id="android" hidden><strong>Coming soon to Android.</strong> It is on iPhone and iPad now.</p>
<p id="get"><a class="btn" href="{store}">Get it on the App Store</a></p>
<p><a href="../">All Woolsey Studios apps</a></p>
</div></main>
<script>if(/Android/.test(navigator.userAgent)){{document.getElementById("android").hidden=false;document.getElementById("get").hidden=true}}</script>
</body>
</html>
'''

def grief_page():
    """The app's own page with this site's address, link preview and home screen icon."""
    s = (SRC / "grief" / "index.html").read_text()
    desc = "A free, private grief support app. Help for a hard moment, answers to common worries and a place to write. English and Spanish."
    head = f'''<meta name="description" content="{desc}">
<link rel="canonical" href="{SITE}grief/">
<meta property="og:title" content="Grief support">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{SITE}grief/icon-180.png">
<link rel="icon" href="icon-180.png"><link rel="apple-touch-icon" href="icon-180.png">
<meta name="apple-mobile-web-app-title" content="Grief support">'''
    s, n = re.subn(r'<meta name="claude:search"[^>]*>', lambda m: head, s)
    assert n == 1, "grief page head changed"
    return s

def game(slug, g):
    a = next(a for a in apps if a["icon"] == g["icon"])
    items = "".join(f"<li>{h(x)}</li>" for x in g["list"])
    mine = [s for s, p in GUIDES.items() if p["icon"] == g["icon"]]
    return page(slug, f'''<div class="wrap"><p><a href="./">← All apps</a></p><h1>{h(g["h1"])}</h1>
<iframe src="play/{g["file"]}.html" title="{h(g["short"])} free game" allow="fullscreen; autoplay" allowfullscreen></iframe>
<div class="info doc guide"><p>{h(fresh(g["intro"], a))}</p>{app_box(a, slug, h(price_line(a)))}<h2>{h(g["head"])}</h2><ul>{items}</ul>{faq(GAME_FAQ[slug]) if slug in GAME_FAQ else ""}{related(mine)}</div></div>''' + STORE_JS, cls="game")

OUT.mkdir(parents=True, exist_ok=True)
(OUT / "index.html").write_text(home())
(OUT / "support.html").write_text(support())
if not (OUT / "twc-email.js").exists():
    (OUT / "twc-email.js").write_text('// TWC Cost per SF contact address: type it between the quotes.\nwindow.TWC_EMAIL = "";\n')
(OUT / "privacy.html").write_text(privacy())
(OUT / "style.css").write_text((SRC / "fonts" / "fonts.css").read_text() + "\n" + (SRC / "style.css").read_text())
shutil.copytree(SRC / "icons", OUT / "icons", dirs_exist_ok=True)
shutil.copytree(SRC / "fonts", OUT / "fonts", dirs_exist_ok=True, ignore=shutil.ignore_patterns("*.css"))
if not preview:
    play_files()
    for a in apps:
        if a["icon"] in PLAY:
            (OUT / a["icon"]).mkdir(exist_ok=True)
            (OUT / a["icon"] / "index.html").write_text(own_page(a))
    for slug, g in games.items():
        (OUT / f"{slug}.html").write_text(game(slug, g))
    for slug, p in APPS.items():
        (OUT / f"{slug}.html").write_text(app_page(slug, p))
    for slug, p in GUIDES.items():
        (OUT / f"{slug}.html").write_text(guide(slug, p))
    for d in ("shots", "share"):
        shutil.copytree(SRC / d, OUT / d, dirs_exist_ok=True, ignore=shutil.ignore_patterns("*.json"))
    for icon, slug in SHORT.items():
        a = next(a for a in apps if a["icon"] == icon)
        (OUT / slug).mkdir(exist_ok=True)
        (OUT / slug / "index.html").write_text(short_page(a, slug))
    shutil.copytree(SRC / "grief", OUT / "grief", dirs_exist_ok=True)
    (OUT / "grief" / "index.html").write_text(grief_page())
    (OUT / "404.html").write_text(home().replace("<head>", '<head>\n<base href="/">', 1))
    urls = "".join(f"<url><loc>{SITE}{s}</loc></url>" for s in [*meta, "grief/"])
    (OUT / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>')
    (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE}sitemap.xml\n")
    (OUT / ".nojekyll").write_text("")
    # Google Search Console's proof that the site is ours. It has to stay for good.
    (OUT / "googleb8d298e1866e2b1a.html").write_text("google-site-verification: googleb8d298e1866e2b1a.html")
print(f"built {len(apps)} apps into {OUT}")
