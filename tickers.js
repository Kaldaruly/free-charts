// Список активов. Чтобы добавить новый — скопируй строку и поменяй значения.
// tv    — символ в TradingView (как в их поиске)
// hl    — монета на Hyperliquid для цены в списке (крипта: "BTC", акции: "xyz:NVDA"); можно не указывать
// group — в какой вкладке показывать
// yf    — символ Yahoo Finance для длинной истории (у акций берётся сам, у крипты нужно указать)
// splits — сплиты акции: at — когда цена на Hyperliquid перешла на новую, ratio — во сколько раз (8 = сплит 8 к 1)

window.TICKERS = [
  // Крипта
  { tv: "BINANCE:BTCUSDT.P",  name: "Bitcoin",   group: "Крипта", hl: "BTC", yf: "BTC-USD" },
  { tv: "BINANCE:ETHUSDT.P",  name: "Ethereum",  group: "Крипта", hl: "ETH", yf: "ETH-USD" },
  { tv: "BINANCE:SOLUSDT.P",  name: "Solana",    group: "Крипта", hl: "SOL", yf: "SOL-USD" },
  { tv: "BINANCE:XRPUSDT.P",  name: "XRP",       group: "Крипта", hl: "XRP", yf: "XRP-USD" },
  { tv: "BINANCE:BNBUSDT.P",  name: "BNB",       group: "Крипта", hl: "BNB", yf: "BNB-USD" },
  { tv: "BINANCE:DOGEUSDT.P", name: "Dogecoin",  group: "Крипта", hl: "DOGE", yf: "DOGE-USD" },
  { tv: "BYBIT:HYPEUSDT.P",   name: "Hyperliquid", group: "Крипта", hl: "HYPE", yf: "HYPE32196-USD" },

  // Tech акции
  { tv: "NASDAQ:NVDA",  name: "NVIDIA",     group: "Tech акции", hl: "xyz:NVDA" },
  { tv: "NASDAQ:AAPL",  name: "Apple",      group: "Tech акции", hl: "xyz:AAPL" },
  { tv: "NASDAQ:MSFT",  name: "Microsoft",  group: "Tech акции", hl: "xyz:MSFT" },
  { tv: "NASDAQ:GOOGL", name: "Alphabet",   group: "Tech акции", hl: "xyz:GOOGL" },
  { tv: "NASDAQ:AMZN",  name: "Amazon",     group: "Tech акции", hl: "xyz:AMZN" },
  { tv: "NASDAQ:META",  name: "Meta",       group: "Tech акции", hl: "xyz:META" },
  { tv: "NASDAQ:TSLA",  name: "Tesla",      group: "Tech акции", hl: "xyz:TSLA" },
  { tv: "NASDAQ:AMD",   name: "AMD",        group: "Tech акции", hl: "xyz:AMD" },
  { tv: "NASDAQ:AVGO",  name: "Broadcom",   group: "Tech акции", hl: "xyz:AVGO" },
  { tv: "NYSE:TSM",     name: "TSMC",       group: "Tech акции", hl: "xyz:TSM" },
  { tv: "NASDAQ:MU",    name: "Micron",     group: "Tech акции", hl: "xyz:MU" },
  { tv: "NASDAQ:SNDK",  name: "SanDisk",    group: "Tech акции", hl: "xyz:SNDK", splits: [{ at: "2026-11-20T01:00:00Z", ratio: 8 }] },
  { tv: "NASDAQ:INTC",  name: "Intel",      group: "Tech акции", hl: "xyz:INTC" },
  { tv: "NASDAQ:NFLX",  name: "Netflix",    group: "Tech акции", hl: "xyz:NFLX" },
  { tv: "NASDAQ:PLTR",  name: "Palantir",   group: "Tech акции", hl: "xyz:PLTR" },
  { tv: "NYSE:ORCL",    name: "Oracle",     group: "Tech акции", hl: "xyz:ORCL" },
  { tv: "NYSE:CRM",     name: "Salesforce", group: "Tech акции" },  // нет на Hyperliquid — только история биржи
  { tv: "NASDAQ:COIN",  name: "Coinbase",   group: "Tech акции", hl: "xyz:COIN" },
  { tv: "NASDAQ:MSTR",  name: "Strategy",   group: "Tech акции", hl: "xyz:MSTR" },
  { tv: "NASDAQ:HOOD",  name: "Robinhood",  group: "Tech акции", hl: "xyz:HOOD" },
];
