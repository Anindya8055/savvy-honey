#!/usr/bin/env python3
"""Generates website/index.html (source of truth for the homepage markup).
Run from anywhere:  python3 website/tools/gen_home.py
Do not hand-edit index.html; edit this file. Photo metadata comes from assets/photos/manifest.json."""
import os, json, time
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(os.path.join(HERE, ".."))
M = json.load(open("assets/photos/manifest.json"))
M = M if isinstance(M, dict) else {x["slug"]: x for x in M}

def ph(slug, sizes, eager=False, alt=None):
    m = M[slug]; a = alt if alt is not None else m["alt"]
    base = f"assets/photos/{slug}"; ws = [800, 1400, 2200]
    s = lambda e: ", ".join(f"{base}-{x}w.{e} {x}w" for x in ws)
    pos = m["focal"] if " " in m["focal"] else m["focal"] + " 50%"
    load = 'fetchpriority="high"' if eager else 'loading="lazy" decoding="async"'
    return (f'<picture><source type="image/webp" srcset="{s("webp")}" sizes="{sizes}"><img src="{base}-1400w.jpg" srcset="{s("jpg")}" sizes="{sizes}" '
            f'alt="{a}" width="{m["width"]}" height="{m["height"]}" {load} style="object-position:{pos}"></picture>')

def prod(name, widths, sizes, alt, w, h, eager=False):
    L = lambda e: ", ".join(f"assets/images/savvy-honey-{name}-{x}w.{e} {x}w" for x in widths)
    big = 1200 if 1200 in widths else max(widths)
    load = 'fetchpriority="high"' if eager else 'loading="lazy" decoding="async"'
    return (f'<picture><source type="image/webp" srcset="{L("webp")}" sizes="{sizes}"><img src="assets/images/savvy-honey-{name}-{big}w.jpg" srcset="{L("jpg")}" '
            f'sizes="{sizes}" alt="{alt}" width="{w}" height="{h}" {load}></picture>')

FS = "100vw"
# the journey: the jar stays, the world behind it changes
scenes = [
    ("forest-light-02", "Wild.", "Begin in the open."),
    ("meadow-bees-01", "Pollen.", "Bees, flower to flower."),
    ("harvest-hands-01", "Comb.", "Frames, held to the light."),
    ("honey-drip-01", "Honey.", "Slow. Golden. Thick."),
]
bgs = "".join(f'<div class="bg{" on" if i == 0 else ""}">{ph(s, FS)}</div>' for i, (s, _, _) in enumerate(scenes))
words = "".join(f'<div class="word{" on" if i == 0 else ""}" aria-hidden="true">{w}</div>' for i, (_, w, _) in enumerate(scenes))
caps = "".join(f'<p class="scap{" on" if i == 0 else ""}"><small>{i+1:02d} / {len(scenes):02d}</small>{c}</p>' for i, (_, _, c) in enumerate(scenes))
jnav = "".join(f'<li class="{"on" if i == 0 else ""}"><i>{i+1:02d}</i><span>{w.rstrip(".")}</span></li>' for i, (_, w, _) in enumerate(scenes))
chs = ["Savvy Honey", "Shop", "The journey"]
spine = "".join(f'<li><a href="#c{i+1}" data-ch="c{i+1}"><i>{i+1:02d}</i><span>{n}</span></a></li>' for i, n in enumerate(chs))

html = f'''<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Savvy Honey — Forest Wild Honey, 500 g</title>
<meta name="description" content="Savvy Honey Forest Wild Honey, 500 g. Nature, thoughtfully gathered.">
<link rel="preload" as="image" type="image/webp" href="assets/images/savvy-honey-hero-wood-1536w.webp">
<link rel="stylesheet" href="css/tokens.css"><link rel="stylesheet" href="css/base.css"><link rel="stylesheet" href="css/components.css"><link rel="stylesheet" href="css/pages.css"><link rel="stylesheet" href="css/story.css">
<script type="module" src="js/main.js"></script>
<script type="module" src="js/motion.js"></script>
<script type="module" src="js/story.js"></script>
</head>
<body data-page="home">
<div class="progress" data-progress aria-hidden="true"></div>
<nav class="spine" aria-label="Chapters"><ol>{spine}</ol></nav>
<main id="main">

<section class="s-hero" id="c1" data-chapter aria-label="Savvy Honey">
  <div class="hero-media">{ph("meadow-light-01", FS, eager=True, alt="A backlit wildflower meadow at golden hour")}</div>
  <div class="hero-prod">{prod("hero-wood", [800,1200,1536], "(max-width:860px) 180vw, 100vw", "A jar of Savvy Honey Forest Wild Honey, 500 g, on a wooden table in warm window light", 1536, 864, eager=True)}</div>
  <div class="hero-badge" aria-hidden="true"><svg viewBox="0 0 120 120" width="120" height="120"><defs><path id="bc" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1 -92 0"/></defs><circle cx="60" cy="60" r="58" fill="none" stroke="currentColor" stroke-opacity=".5"/><text font-size="9.4" letter-spacing="2.6" fill="currentColor"><textPath href="#bc">FOREST WILD HONEY · 500 G · NATURE, THOUGHTFULLY GATHERED ·</textPath></text><path d="M60 46l12 7v14l-12 7-12-7V53z" fill="none" stroke="currentColor"/></svg></div>
  <div class="container hero-grid"><div class="hero-copy2">
      <p class="ch-label"><span>01</span> Forest Wild Honey · 500 g</p>
      <h1 data-split>Savvy Honey</h1>
      <p class="tag">Nature, thoughtfully gathered.</p>
      <p class="hero-price"><span data-price></span></p>
      <p class="ctas"><a class="btn" href="#c2">Shop now</a><a class="btn ghost light" href="#c3">The journey</a></p>
  </div></div>
</section>

<section class="s-jar warm" id="c2" data-chapter aria-label="Forest Wild Honey">
  <div class="container jar-grid">
    <div class="jar-main clip">{prod("hero-wood", [800,1200,1536], "(max-width:860px) 180vw, 100vw", "Savvy Honey Forest Wild Honey jar, 500 g, on a wooden table", 1536, 864)}</div>
    <div class="jar-copy"><p class="ch-label"><span>02</span> Shop</p>
      <h2 data-split>Forest Wild Honey</h2>
      <p class="tag2">Nature, thoughtfully gathered.</p>
      <p class="size"><span data-size-label>500 g</span> · clear glass jar</p>
      <p>Honey in a clear glass jar with a matte forest-green closure and a label that says only what it is. Ingredients: honey.</p>
      <p class="jar-price"><span data-price></span></p>
      <div class="sizes" role="radiogroup" aria-label="Size" data-sizes></div>
      <div class="buyrow">
        <div class="qty" role="group" aria-label="Quantity"><button type="button" id="hq-dec" aria-label="Decrease quantity">−</button><input id="hq" type="number" min="1" max="10" value="1" inputmode="numeric" aria-label="Quantity"><button type="button" id="hq-inc" aria-label="Increase quantity">+</button></div>
        <button class="btn" data-add="hq">Add to cart</button></div>
      <p class="note"><a class="link-arrow" href="product.html">Full product information</a></p></div>
  </div>
</section>

<section class="journey" id="c3" data-chapter data-journey aria-label="The journey from the natural world to the jar">
  <i class="jstart" aria-hidden="true" data-jstart></i><i class="jend" aria-hidden="true" data-jend></i>
  <div class="pin">
    {bgs}
    <div class="jveil"></div>
    {words}
    <ol class="jnav" aria-hidden="true">{jnav}</ol>
    <div class="jcap container">{caps}</div>
    <div class="jprog" aria-hidden="true"><i></i></div>
  </div>
</section>


<aside class="jpanel" id="jpanel" aria-label="Forest Wild Honey: choose a size and shop" aria-hidden="true" inert>
  <div class="jp-thumb" data-jp-thumb></div>
  <div class="jp-info"><strong>Forest Wild Honey</strong><span class="jp-sub"><span data-jp-size>500 g</span><span class="jp-dot"> · </span><span data-jp-price></span> <em>Demo price</em></span></div>
  <div class="jp-select"><button type="button" class="jp-btn" id="jp-btn" aria-haspopup="listbox" aria-expanded="false" aria-controls="jp-list" aria-label="Size: choose a size"><span data-jp-size>500 g</span><svg viewBox="0 0 12 8" width="12" height="8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>
    <ul class="jp-list" id="jp-list" role="listbox" aria-label="Size" tabindex="-1" hidden></ul></div>
  <a class="btn jp-shop" href="product.html?size=500g" data-jp-shop>Shop now</a>
</aside>
<div id="site-footer"></div>
</main>
</body></html>
'''
V = int(time.time())  # cache-buster for css/js during review
html = html.replace('.css"', f'.css?v={V}"').replace('.js"', f'.js?v={V}"')
open("index.html", "w").write(html)
print("ok", len(html))
