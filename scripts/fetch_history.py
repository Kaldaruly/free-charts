# Качает историю с Yahoo Finance для всех тикеров из tickers.js -> data/<EXCHANGE>_<SYMBOL>.json
# d: дневные свечи за всё время, h: часовые за 2 года (только акции). Цены уже с учётом сплитов.
import json, os, re, sys, time
from datetime import datetime, timezone

import pandas as pd
import yfinance as yf

CRYPTO_EX = {"BINANCE", "BYBIT", "OKX", "COINBASE", "HYPERLIQUID", "BITGET", "MEXC"}
src = open("tickers.js", encoding="utf-8").read()
os.makedirs("data", exist_ok=True)


def rnd(v):
    v = float(v)
    return round(v, 6) if abs(v) < 1 else round(v, 4)


def rows(df, daily):
    out = []
    for idx, r in df.iterrows():
        if pd.isna(r["Close"]):
            continue
        if daily:
            ts = int(datetime(idx.year, idx.month, idx.day, tzinfo=timezone.utc).timestamp())
        else:
            ts = int(idx.timestamp())
        out.append([ts, rnd(r["Open"]), rnd(r["High"]), rnd(r["Low"]), rnd(r["Close"]), int(r["Volume"] or 0)])
    return out


ok = 0
for line in src.splitlines():
    tv = re.search(r'tv:\s*"([^"]+)"', line)
    if not tv:
        continue
    tv = tv.group(1)
    ex, sym = tv.split(":") if ":" in tv else ("", tv)
    yfm = re.search(r'yf:\s*"([^"]+)"', line)
    crypto = ex in CRYPTO_EX
    if yfm:
        ysym = yfm.group(1)
    elif crypto:
        continue
    else:
        ysym = sym.replace(".", "-")
    try:
        t = yf.Ticker(ysym)
        d = rows(t.history(period="max", interval="1d", auto_adjust=False, actions=False), True)
        h = [] if crypto else rows(t.history(period="730d", interval="1h", auto_adjust=False, actions=False), False)
        if not d:
            print("empty", tv, ysym); continue
        path = f"data/{tv.replace(':', '_')}.json"
        with open(path, "w") as f:
            json.dump({"symbol": ysym, "d": d, "h": h}, f, separators=(",", ":"))
        ok += 1
        print(f"{tv:22} {ysym:16} daily={len(d)} hourly={len(h)} from {datetime.fromtimestamp(d[0][0], timezone.utc):%Y-%m-%d}")
    except Exception as e:
        print("fail", tv, ysym, e)
    time.sleep(1)

print("done", ok)
sys.exit(0 if ok else 1)
