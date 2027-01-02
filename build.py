"""Builds the Woolsey Studios site into docs/ (what gets served). Edit src/apps.json, then run: python3 build.py
   python3 build.py --preview DIR  writes home, support and privacy with .html links, for a private preview."""
import re
import json, shutil, sys, pathlib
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
ORDER = {"live": 0, "review": 1, "soon": 2}
POLICY_DATE = "January 1, 2027"   # change only when the privacy words or the app list change
MAIL = f'<a href="mailto:{STUDIO}">{STUDIO}</a>'

def page(slug, body, current="", cls=""):
    title, desc = meta[slug]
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
<link rel="icon" href="icons/basketball.webp">
<script>try{{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}}catch(e){{}}</script>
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

def play_url(a):
    return f'https://play.google.com/store/apps/details?id={a["play"]}'

def card(a, sec):
    if a.get("web"):   # a free app that runs on this site
        badge = '<span class="badge live">Free in your browser</span>'
        btn = f'<a class="btn" href="{SITE if preview else ""}{a["web"]}">Open the app</a>'
    elif a["status"] == "live":
        badge = f'<span class="badge live">{"On both app stores" if a.get("play") else "On the App Store"}</span>'
        btn = f'<a class="btn" href="https://apps.apple.com/us/app/id{a["apple"]}">Download on the App Store</a>'
        if a.get("play"):
            btn += f'<a class="btn" style="margin-top:8px" href="{play_url(a)}">Get it on Google Play</a>'
    else:
        badge = f'<span class="badge">{"In store review" if a["status"] == "review" else "Coming soon"}</span>'
        btn = '<span class="btn">Coming soon</span>'
    return f'''<article class="card"><img src="icons/{a["icon"]}.webp" alt="" width="76" height="76" loading="lazy">{badge}
<h3>{h(a["name"])}</h3><p>{h(a["line"])}</p><p class="price">{h(a.get("price", sec["price"]))}</p>{btn}</article>'''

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
    icons = "".join(f'<img src="icons/{a["icon"]}.webp" alt="{h(a["name"])}" width="120" height="120">' for a in apps if not a.get("web"))
    live = {a["icon"]: a["status"] == "live" for a in apps}
    base = SITE if preview else ""
    tiles = "".join(f'<a class="t" href="{base}{slug}"><img src="icons/{g["icon"]}.webp" alt="" width="64" height="64" loading="lazy"><b>{h(g["short"])}</b><span>Play free ›</span></a>'
                    for slug, g in sorted(games.items(), key=lambda kv: not live[kv[1]["icon"]]))
    return page("", f'''<div class="wrap hero"><div><h1>Apps for the things you keep searching for</h1>
<p>Each Woolsey Studios app started as a search that came up short. Learn a sport your kids play, a new hobby, or a skill for work, in plain language and with games that teach by doing.</p>
<div class="jump">{"".join(jumps)}</div></div><div class="icons">{icons}</div></div>
<div class="wrap free"><h2>Play free in your browser</h2><p>No download needed. Try the free part of each game right here, then keep going in the app.</p><div class="row">{tiles}</div></div>
{"".join(secs)}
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
<link rel="canonical" href="{SITE}{slug}/">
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
    gp = f'<a class="btn" href="{play_url(a)}">Get it on Google Play</a>' if a.get("play") else ""
    android = "" if a.get("play") else " Android version coming soon."
    after = (f'<a class="btn" href="https://apps.apple.com/us/app/id{a["apple"]}">Download on the App Store</a>{gp}<p>Free to start, one $1.99 unlock. No ads, no subscription.{android}</p>'
             if a["status"] == "live" else "<p>Coming soon to the App Store and Google Play. Free to start, one $1.99 unlock. No ads, no subscription.</p>")
    items = "".join(f"<li>{h(x)}</li>" for x in g["list"])
    return page(slug, f'''<div class="wrap"><p><a href="./">← All apps</a></p><h1>{h(g["h1"])}</h1>
<iframe src="play/{g["file"]}.html" title="{h(g["short"])} free game" allow="fullscreen; autoplay" allowfullscreen></iframe>
<div class="info"><p>{h(g["intro"])}</p><h2>{h(g["head"])}</h2><ul>{items}</ul>{after}</div></div>''', cls="game")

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
    shutil.copytree(SRC / "play", OUT / "play", dirs_exist_ok=True)
    for slug, g in games.items():
        (OUT / f"{slug}.html").write_text(game(slug, g))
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
