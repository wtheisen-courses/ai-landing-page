import json, math, time, urllib.request, urllib.parse, urllib.error
T = """fchollet/2019152128779186563 boxmining/2022562038384566643 stalkermustang/2022673276095369464 goosewin/2022747934866243989
haroutkhack/2023168502874698187 mit_csail/2022717550530899998 karpathy/2031792523187040643 rasbt/2035700481033482688
terriblemaps/2036783457003774072 emollick/2036272478331249028 techbromemes/2028550668215091259 alxfazio/2083908101548175832""".split()
B = "0123456789abcdefghijklmnopqrstuvwxyz"
def token(i):  # react-tweet's: ((id/1e15)*PI).toString(36) without zeros and the dot
    x = int(i) / 1e15 * math.pi; n = int(x); f = x - n; s = ""
    while n: s = B[n % 36] + s; n //= 36
    for _ in range(10): f *= 36; s += B[int(f)]; f -= int(f)
    return s.replace("0", "")
def get(u):
    try:
        with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=15) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e: return e.code, b""
    except Exception as e: return type(e).__name__, b""
for t in T:
    u, i = t.split("/")
    s1, b1 = get("https://publish.twitter.com/oembed?omit_script=true&url=" + urllib.parse.quote(f"https://x.com/{u}/status/{i}"))
    s2, b2 = get(f"https://cdn.syndication.twimg.com/tweet-result?id={i}&lang=en&token={token(i)}")
    d = json.loads(b2) if b2 else {}
    m = d.get("mediaDetails") or []
    pic = get(m[0]["media_url_https"])[0] if m else "-"
    print(t, "| oembed", s1, len(b1), "| synd", s2, d.get("__typename"), "text", len(d.get("text", "")), "media", [x["type"] for x in m], "pic", pic, "quoted", "quoted_tweet" in d)
    time.sleep(.3)
