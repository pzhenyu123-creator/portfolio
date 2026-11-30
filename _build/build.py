"""生成案例二级页面：python3 _build/build.py
内容在 data_*.py 里，改完重新运行即可；生成结果在 work/ 目录。"""
import os, html, importlib.util, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "work")

def load_cases():
    cases = []
    for f in sorted(glob.glob(os.path.join(ROOT, "_build", "data_*.py"))):
        spec = importlib.util.spec_from_file_location("d", f); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
        cases += m.CASES
    return cases

def img(name, cls="", cap=""):
    c = f' class="{cls}"' if cls else ""
    fc = f'<figcaption class="mono">{cap}</figcaption>' if cap else ""
    return f'<figure{c}><img src="../assets/work/{name}.jpg" alt="{html.escape(cap)}" loading="lazy" />{fc}</figure>'

def block(b):
    t = b["type"]
    if t == "text":
        body = f'<h2>{b["h"]}</h2>'
        if b.get("lead"): body += f'<p class="cs-lead">{b["lead"]}</p>'
        if b.get("en"): body += f'<p class="en">{b["en"]}</p>'
        inner = f'<div class="cs-block__body">{body}</div>'
        if b.get("steps"):
            rows = ""
            for i, s in enumerate(b["steps"], 1):
                pts = "".join(f"<li>{x}</li>" for x in s.get("points", []))
                pts = f'<ul class="wide">{pts}</ul>' if pts else f'<p class="wide">{s.get("text","")}</p>'
                rows += f'<li class="g4 reveal"><span class="mono">{s.get("no", f"{i:02d}")}</span><h3>{s["t"]}<em>{s.get("en","")}</em></h3>{pts}</li>'
            inner += f'<ol class="cs-steps">{rows}</ol>'
        if b.get("nums"):
            inner += '<div class="cs-nums g4">' + "".join(
                f'<div class="reveal"><span class="mono">[ {i:02d} ]</span><b>{n[0]}</b><p>{n[1]}<em>{n[2]}</em></p></div>'
                for i, n in enumerate(b["nums"], 1)) + "</div>"
        if b.get("gallery"):
            inner += '<div class="cs-gallery">' + "".join(img(*g) for g in b["gallery"]) + "</div>"
        if b.get("video"):
            v = b["video"]
            inner += (f'<figure class="cs-video"><iframe src="https://player.bilibili.com/player.html?bvid={v["bvid"]}&autoplay=0&danmaku=0&high_quality=1" '
                      f'title="{html.escape(v["title"])}" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></figure>'
                      f'<p class="cs-note mono"><a href="https://www.bilibili.com/video/{v["bvid"]}/" target="_blank" rel="noopener">{v["title"]} · 在 B 站观看 Watch on Bilibili ↗</a></p>')
        if b.get("cards"):
            cs = ""
            for cd in b["cards"]:
                href, im, t, sub = cd[:4]; badge = cd[4] if len(cd) > 4 else ""
                bd = f'<span class="card__badge mono">{badge}</span>' if badge else ""
                fig = f'<figure>{bd}<img src="../assets/work/{im}.jpg" alt="" loading="lazy" /></figure>' if not im.startswith("text:") else f'<figure>{bd}<span>{im[5:]}</span></figure>'
                cls = "card" + (" card--text" if im.startswith("text:") else "")
                ext = ' target="_blank" rel="noopener"' if href.startswith("http") else ""
                tag = f'a class="{cls}" href="{href}"{ext}' if href else f'div class="{cls}"'
                end = "a" if href else "div"
                cs += f'<{tag}>{fig}<h3>{t}</h3><p>{sub}</p></{end}>'
            inner += f'<div class="cs-cards">{cs}</div>'
        if b.get("note"):
            inner += f'<p class="cs-note mono">{b["note"]}</p>'
        sid = f' id="{b["id"]}"' if b.get("id") else ""
        return f'<section class="cs-block g4"{sid}><p class="mono">{b["label"]}</p>{inner}</section>'
    raise ValueError(t)

def page(c, nxt, idx, total):
    title_lines = "".join(f'<span class="{cls}">{txt}</span>' for cls, txt in c["title"])
    facts = "".join(f'<div><p class="mono">{f[0]}</p><strong>{f[1]}</strong>{f[2]}<em>{f[3]}</em></div>' for f in c["facts"])
    labels = "".join(f"<span>[ {l} ]</span>" for l in c["labels"])
    link = f'<a class="mono" href="{c["link"][1]}" target="_blank" rel="noopener">[ {c["link"][0]} ↗ ]</a>' if c.get("link") else "<span></span>"
    nt = "".join(f"{t}<br />" for t in nxt["next_title"]).removesuffix("<br />")
    return f'''<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{c["page_title"]} — 彭震宇 EINOR</title>
  <meta name="description" content="{html.escape(c["desc"])}" />
  <link rel="stylesheet" href="../styles.css" />
</head>
<body class="page">
  <!-- 本页由 _build/build.py 生成，改内容请编辑 _build/data_*.py -->
  <div class="lines" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  <header class="nav g4 mono">
    <a href="../index.html" class="nav__logo"><span class="ast">✳</span> EINOR</a>
    <a href="../index.html#{c.get("back", "works")}">← {c.get("back_label", "All Works<em>全部作品</em>")}</a>
    <span class="nav__crumb">{c.get("crumb", f"Case {idx:02d} / {total:02d}")}</span>
    <a href="../index.html#contact">Contact<em>联系</em></a>
  </header>
  <main>
    <section class="cs-hero">
      <div class="intro__labels g4 mono">{labels}</div>
      <h1 class="cs-title">{title_lines}</h1>
      <div class="cs-sub g4"><div></div><p class="zh">{c["zh"]}<em>{c["zh_en"]}</em></p>{link}</div>
      {img(c["cover"], "cs-cover " + c.get("cover_cls", "")) if c.get("cover") else ""}
    </section>
    <section class="cs-facts g4">{facts}</section>
    {"".join(block(b) for b in c["blocks"])}
    <a class="cs-next" href="{nxt["slug"]}.html">
      <div class="g4">
        <p class="mono">{c.get("next_label", "Next Case 下一个案例")}<br />[ {nxt["labels"][0]} ]</p>
        <h2>{nt}</h2>
        {img(nxt["cover"]) if nxt.get("cover") else "<span></span>"}
      </div>
    </a>
  </main>
  <footer class="footer g4 mono">
    <span>© 2026 彭震宇 EINOR</span><span>[ {c["labels"][0]} ]</span><span>Shenzhen, CN</span><a href="../index.html">Back home ↑</a>
  </footer>
  <script src="../script.js"></script>
</body>
</html>
'''

if __name__ == "__main__":
    cases = load_cases(); os.makedirs(OUT, exist_ok=True)
    for group in ("case", "topic", "job"):
        gs = [c for c in cases if c.get("kind", "case") == group]
        for i, c in enumerate(gs):
            nxt = gs[(i + 1) % len(gs)]
            open(os.path.join(OUT, c["slug"] + ".html"), "w").write(page(c, nxt, i + 1, len(gs)))
            print("work/" + c["slug"] + ".html")
