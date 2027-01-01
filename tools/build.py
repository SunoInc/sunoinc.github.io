#!/usr/bin/env python3
"""トップページを書き出す: python3 tools/build.py

文章は tools/index.src.html(トップ)と tools/trivia.src.html(脱出ゲームシリーズ)、tools/privacy.src.html(このサイトのプライバシー)にある。
日本語が本文、英語は data-en。
・ドメインを付けたら BASE を書き換える
・アプリの配信が始まったら APP_ID に番号を入れる
書き換えたら、もう一度このスクリプトを動かす。
"""
import hashlib
import json
import re
from pathlib import Path

BASE = "https://sunosuno.jp"
APP_ID = {"fish": "6852492329", "himeji": "6853162241", "skycity": "", "running": "", "peppa": ""}  # Peppa 6804417373(ストアで見られるようになったら入れる)

ROOT = Path(__file__).resolve().parent.parent
SRC = {"": (ROOT / "tools/index.src.html").read_text(), "trivia/": (ROOT / "tools/trivia.src.html").read_text(), "privacy/": (ROOT / "tools/privacy.src.html").read_text()}
HEAD = {"": {
    "ja": ("SUNOSUNO | ひと息つけるプロダクトスタジオ", "お茶を飲みながら、ふう〜っとできるプロダクトを。水槽、脱出ゲーム、ランニング、ジャーナル、お薬の記録、ゲームの記録。SUNOSUNOのアプリのホームページです。"),
    "en": ("SUNOSUNO | A product studio for a tea break", "Products that let you breathe out, over a cup of tea: an aquarium, escape games, a running app, a journal, a medicine log and a game log."),
}, "trivia/": {
    "ja": ("脱出ゲームシリーズ | SUNOSUNO", "この部屋から、出られますか。花鳥風月の錠をあけて、つぎの部屋へ。SUNOSUNOの脱出ゲームシリーズです。"),
    "en": ("Escape game series | SUNOSUNO", "Can you get out of this room? Open the lock and step into the next one. The escape game series by SUNOSUNO."),
}, "privacy/": {
    "ja": ("このサイトのプライバシー | SUNOSUNO", "SUNOSUNOのホームページでの、アクセス解析と情報の扱いについて。"),
    "en": ("Privacy on this website | SUNOSUNO", "How the SUNOSUNO website uses visitor statistics and handles information."),
}}

# 計測: Googleタグマネージャー。公開しているサイトだけで動かし、手元の確認は数えない。
# 広告用のCookieは使わない。EEA・イギリス・スイスでは計測用のCookieも使わない(説明は privacy/)
GTM = "GTM-MFB329C5"
NO_COOKIE = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH".split()
TAG = f"""<meta name="google-site-verification" content="0_gKEIWPoyGZNhApIIEIFmkDFp1n5xXyu0INvnZ4RMo">
<script>
if (location.hostname === "sunosuno.jp") {{
  window.dataLayer = window.dataLayer || [];
  function gtag() {{ dataLayer.push(arguments); }}
  const ads = {{ ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" }};
  gtag("consent", "default", {{ ...ads, analytics_storage: "granted" }});
  gtag("consent", "default", {{ ...ads, analytics_storage: "denied", region: {json.dumps(NO_COOKIE)} }});
  dataLayer.push({{ "gtm.start": Date.now(), event: "gtm.js" }});
  const s = document.createElement("script");
  s.async = true; s.src = "https://www.googletagmanager.com/gtm.js?id={GTM}";
  document.head.append(s);
}}
</script>"""

SHOTS = {
    "fish": [("記号の魚が泳ぐ水槽", "The aquarium, with fish drawn in symbols"), ("泳ぐ生き物を選ぶ画面", "Choosing which creatures swim"), ("魚の進化先が見える画面", "A fish and what it evolves into")],
    "himeji": [("姫路の題字と桜のお城", "The title sign and the castle in cherry blossom"), ("城下町の通り", "A street in the castle town"), ("からくり屋敷の部屋", "A room in the clockwork house")],
    "skycity": [("題字と、夕焼けの雲に浮かぶ離宮", "The title above a retreat in sunset clouds"), ("水の階段", "The water steps"), ("石柱の庭", "The garden of stone pillars")],
    "running": [("走る前の画面。今年120回目のランと、走った道の地図", "Ready to run: this year’s 120th run, over a map of past routes"), ("距離と消費カロリーの関係を表すグラフ", "A chart of distance against calories"), ("月ごとの距離のグラフと、年ごとの表", "A monthly distance chart and a yearly table")],
    "clarify": [("新しい記録を選ぶ画面", "Starting a new entry"), ("質問や不安を燃やすプロジェクト", "Prompts, and burning a worry"), ("これまでの記録の一覧", "The timeline of past entries")],
    "kartee": [("通院の記録が並ぶホーム画面", "Home, with clinic visits"), ("お薬リスト", "The medicine list"), ("通院と服薬のカレンダー", "The calendar of visits and doses")],
    "peppa": [("ゲームを探す画面", "Browsing games"), ("検索の画面", "Search"), ("あとで整理する画面", "The Later list")],
}
def version(folder):
    return hashlib.sha1((ROOT / folder / "app.js").read_bytes() + (ROOT / folder / "style.css").read_bytes()).hexdigest()[:8]


def shots(app, en):
    out = []
    for i, alt in enumerate(SHOTS[app], 1):
        name = f"{app}-{i}-en" if en and (ROOT / f"home/shots/{app}-{i}-en.webp").exists() else f"{app}-{i}"
        out.append(f'<img src="/home/shots/{name}.webp" alt="{alt[en]}" width="480" height="{975 if app == "running" else 816}" loading="lazy">')
    if app == "running":
        out.append(f'<span class="watch"><img src="/home/shots/running-watch.webp" alt="{("Apple Watchのラン中の画面。5.24 KM", "Mid-run on Apple Watch: 5.24 km")[en]}" width="416" height="496" loading="lazy"></span>')
    return f'<div class="shots">{"".join(out)}</div>'


def page(lang, where=""):
    en = lang == "en"
    title, desc = HEAD[where][lang]
    url = f"{BASE}/en/{where}" if en else f"{BASE}/{where}"
    og = "trivia/og" if where == "trivia/" else "home/og"
    store = "https://apps.apple.com/app/" if en else "https://apps.apple.com/jp/app/"
    s = SRC[where]
    if en:
        s = s.replace('<html lang="ja">', '<html lang="en">')
        s = re.sub(r'<(\w+)([^<>]*?) data-en="([^"]*)"([^<>]*)>.*?</\1>', r"<\1\2\4>\3</\1>", s, flags=re.S)
        for name, key in (("placeholder", "ph"), ("aria-label", "aria"), ("alt", "alt"), ("data-tag", "tag")):
            s = re.sub(rf'{name}="[^"]*" data-en-{key}="([^"]*)"', rf'{name}="\1"', s)
    else:
        s = re.sub(r' data-en(-\w+)?="[^"]*"', "", s)
    head = f"""{TAG}
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="ja" href="{BASE}/{where}">
<link rel="alternate" hreflang="en" href="{BASE}/en/{where}">
<link rel="alternate" hreflang="x-default" href="{BASE}/{where}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="SUNOSUNO">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}/{og}-{lang}.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/home/icon.svg?2" sizes="any" type="image/svg+xml">
<link rel="apple-touch-icon" href="/home/touch.png?2">
<script type="application/ld+json">{json.dumps({"@context": "https://schema.org", "@type": "Organization", "name": "SUNOSUNO", "url": BASE + "/", "logo": BASE + "/home/touch.png", "description": desc}, ensure_ascii=False)}</script>"""
    out = {
        "head": head,
        "v": version("home"),
        "tv": version("trivia"),
        "en": "en" if en else "",
        "hl": lang,
        "home": "/en/" if en else "/",
        "trivia": "/en/trivia/" if en else "/trivia/",
        **{f"shots:{app}": shots(app, en) for app in SHOTS},
        "lang": '<a id="lang" href="/' + where + '" lang="ja" hreflang="ja">日本語</a>' if en else '<a id="lang" href="/en/' + where + '" lang="en" hreflang="en">English</a>',
        "store": store,
        "title:skycity": '<img src="/trivia/skycity-title-en.webp" alt="Escape Game: Ancient Sky City" width="960" height="453">' if en else '<img src="/trivia/skycity-title-ja.webp" alt="脱出ゲーム 古代の空中都市" width="960" height="581">',
        "fish": "/sunosuno/fish/" + ("en/" if en else ""),
        "himeji": "/sunosuno/himeji/" + ("en/" if en else ""),
    }
    soon = "<span>Coming soon</span>" if en else "<span>近日公開</span>"
    sale = {"fish": ("無料・広告なし", "Free, no ads"), "himeji": ("無料で最後まで遊べます", "Free to the very end")}
    sale["skycity"] = sale["himeji"]
    sale["running"] = ("公開中", "Out now")
    sale["peppa"] = ("公開中・無料・英語のアプリ", "Free on the App Store")
    for app, number in APP_ID.items():
        link = f"{store}id{number}"
        out[f"state:{app}"] = f"<span>{sale[app][en]}</span>" if number else soon
        out[f"link:{app}"] = f'<a href="{link}">App Store</a>' if number else ""
        out[f"menu:{app}"] = f'<a class="btn" href="{link}">App Store</a>' if number else soon
    s = re.sub(r"\{\{([\w:]+)\}\}", lambda m: out[m[1]], s)
    assert "{{" not in s and "data-en" not in s
    return s


for where in SRC:
    for folder, lang in (("", "ja"), ("en/", "en")):
        (ROOT / folder / where).mkdir(parents=True, exist_ok=True)
        (ROOT / folder / where / "index.html").write_text(page(lang, where))
paths = ["/", "/en/", "/trivia/", "/en/trivia/", "/privacy/", "/en/privacy/", "/kartee/", "/kartee-help/", "/privacy-policy.html"]
(ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{BASE}{p}</loc></url>\n" for p in paths) + "</urlset>\n")
(ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n")
print("トップとトリビアとプライバシーを、日本語と英語で書き出しました:", BASE)
