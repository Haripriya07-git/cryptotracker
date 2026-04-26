import { useState } from "react";
import axios from "axios";
import "./info-pages.css";

const COIN_ALIASES = {
  btc: "bitcoin",
  bitcoin: "bitcoin",
  eth: "ethereum",
  ethereum: "ethereum",
  sol: "solana",
  solana: "solana",
  xrp: "ripple",
  ripple: "ripple",
  ada: "cardano",
  cardano: "cardano",
  doge: "dogecoin",
  dogecoin: "dogecoin",
  bnb: "binancecoin",
  litecoin: "litecoin",
  ltc: "litecoin",
  avax: "avalanche-2",
  avalanche: "avalanche-2",
  trx: "tron",
  tron: "tron",
  dot: "polkadot",
  polkadot: "polkadot",
  link: "chainlink",
  chainlink: "chainlink",
  matic: "matic-network",
  polygon: "matic-network",
  shib: "shiba-inu",
  shiba: "shiba-inu",
  pepe: "pepe",
  sui: "sui",
};

const formatCurrency = (value) => {
  if (value == null || Number.isNaN(value)) {
    return "N/A";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value >= 1 ? 2 : 6,
  }).format(value);
};

const formatNumber = (value) => {
  if (value == null || Number.isNaN(value)) {
    return "N/A";
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(value);
};

const formatPercent = (value) => {
  if (value == null || Number.isNaN(value)) {
    return "N/A";
  }

  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
};

const includesAny = (text, words) => words.some((word) => text.includes(word));

const detectCoinId = async (question) => {
  const tokens = question
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  for (const token of tokens) {
    if (COIN_ALIASES[token]) {
      return COIN_ALIASES[token];
    }
  }

  const searchText = question.trim();

  if (!searchText) {
    return null;
  }

  const response = await axios.get("https://api.coingecko.com/api/v3/search", {
    params: { query: searchText },
  });

  return response.data?.coins?.[0]?.id || null;
};

const getConceptReply = (question) => {
  const prompt = question.toLowerCase();

  if (includesAny(prompt, ["blockchain", "block chain"])) {
    return "A blockchain is a shared digital ledger that records transactions in linked blocks. It helps make crypto transfers transparent and hard to change retroactively.";
  }

  if (includesAny(prompt, ["wallet", "cold wallet", "hot wallet"])) {
    return "A crypto wallet stores the keys that let you access your coins. Hot wallets are convenient for active use, while cold wallets are generally safer for long-term storage.";
  }

  if (includesAny(prompt, ["coin", "token", "difference"])) {
    return "A coin usually runs on its own blockchain, like Bitcoin or Ether on Ethereum. A token is usually built on top of another blockchain and can represent utility, governance, rewards, or assets.";
  }

  if (includesAny(prompt, ["market cap", "market capitalization"])) {
    return "Market cap means current price multiplied by circulating supply. It is used to compare the size of crypto projects, but it does not guarantee safety or future performance.";
  }

  if (includesAny(prompt, ["bull market", "bear market"])) {
    return "A bull market usually means prices are rising with stronger optimism, while a bear market means prices are falling and risk sentiment is weaker.";
  }

  if (includesAny(prompt, ["trading", "trade crypto"])) {
    return "Crypto trading means buying and selling digital assets based on price movement. The safest starting point is small position sizes, risk limits, and avoiding emotional decisions.";
  }

  if (includesAny(prompt, ["profit", "loss", "pnl", "p&l"])) {
    return "Profit means your current value or selling value is above your buying cost. Loss means it is below. A simple formula is: (current price - buy price) x quantity, minus fees.";
  }

  if (includesAny(prompt, ["risk", "beginner", "start crypto"])) {
    return "For beginners, capital protection matters more than fast returns. Start small, avoid overtrading, learn volatility, and never risk money you cannot afford to lose.";
  }

  if (includesAny(prompt, ["staking"])) {
    return "Staking means locking supported crypto to help secure a network and earn rewards. Returns vary, and staking still carries price risk and platform risk.";
  }

  if (includesAny(prompt, ["mining"])) {
    return "Mining is the process of using computing power to validate transactions on proof-of-work blockchains like Bitcoin. Miners earn rewards, but mining also has hardware and electricity costs.";
  }

  if (includesAny(prompt, ["defi"])) {
    return "DeFi stands for decentralized finance. It refers to blockchain-based financial services such as lending, borrowing, trading, and earning yield without relying on traditional intermediaries.";
  }

  if (includesAny(prompt, ["nft", "nfts"])) {
    return "NFT stands for non-fungible token. It represents a unique digital asset on a blockchain, unlike cryptocurrencies such as Bitcoin where each unit is interchangeable.";
  }

  if (includesAny(prompt, ["stablecoin", "usdt", "usdc"])) {
    return "A stablecoin is a cryptocurrency designed to stay close to a reference value, usually 1 US dollar. Examples include USDT and USDC, but stability still depends on reserves, structure, and trust.";
  }

  if (includesAny(prompt, ["gas fee", "network fee", "transaction fee"])) {
    return "Gas fees are transaction costs paid to blockchain validators or miners. Fees depend on the network, demand, and how complex the transaction is.";
  }

  if (includesAny(prompt, ["smart contract"])) {
    return "A smart contract is code stored on a blockchain that runs automatically when conditions are met. It powers many DeFi apps, tokens, and on-chain services.";
  }

  return "I can answer live crypto price questions, weekly comparisons, market cap and rank questions, or basics like blockchain, wallets, staking, DeFi, tokens, profit and loss, and trading risk.";
};

const buildLiveCoinReply = (question, marketCoin, detailCoin) => {
  const prompt = question.toLowerCase();
  const currentPrice = marketCoin.current_price;
  const weeklyPercent = marketCoin.price_change_percentage_7d_in_currency;
  const previousWeekPrice =
    weeklyPercent == null || weeklyPercent === -100
      ? null
      : currentPrice / (1 + weeklyPercent / 100);
  const weeklyDifference =
    previousWeekPrice == null ? null : currentPrice - previousWeekPrice;

  if (
    includesAny(prompt, [
      "week",
      "7 day",
      "7-day",
      "compared",
      "difference",
      "last week",
    ])
  ) {
    return `${marketCoin.name} is ${formatCurrency(currentPrice)} today. About a week ago it was near ${formatCurrency(
      previousWeekPrice
    )}, so the price difference is ${formatCurrency(
      weeklyDifference
    )} and the 7-day move is ${formatPercent(weeklyPercent)}.`;
  }

  if (includesAny(prompt, ["market cap", "market capitalization"])) {
    return `${marketCoin.name} has a market cap of ${formatCurrency(
      marketCoin.market_cap
    )} and is ranked #${marketCoin.market_cap_rank ?? "N/A"} by market cap right now.`;
  }

  if (includesAny(prompt, ["rank", "ranking"])) {
    return `${marketCoin.name} is currently ranked #${marketCoin.market_cap_rank ?? "N/A"} by market cap. Its current price is ${formatCurrency(
      currentPrice
    )}.`;
  }

  if (includesAny(prompt, ["high", "ath", "all time high"])) {
    return `${marketCoin.name} has an all-time high of ${formatCurrency(
      detailCoin.market_data?.ath?.usd
    )}. Its current price is ${formatCurrency(
      currentPrice
    )}, which is ${formatPercent(detailCoin.market_data?.ath_change_percentage?.usd)} from that peak.`;
  }

  if (includesAny(prompt, ["low", "atl", "all time low"])) {
    return `${marketCoin.name} has an all-time low of ${formatCurrency(
      detailCoin.market_data?.atl?.usd
    )}. Its current price is ${formatCurrency(currentPrice)} today.`;
  }

  if (includesAny(prompt, ["supply", "circulating supply"])) {
    return `${marketCoin.name} has a circulating supply of ${formatNumber(
      detailCoin.market_data?.circulating_supply
    )} coins and a max supply of ${formatNumber(
      detailCoin.market_data?.max_supply
    )}.`;
  }

  if (includesAny(prompt, ["volume", "trading volume"])) {
    return `${marketCoin.name} has a 24-hour trading volume of ${formatCurrency(
      marketCoin.total_volume
    )}. Its 24-hour price change is ${formatPercent(
      marketCoin.price_change_percentage_24h
    )}.`;
  }

  if (
    includesAny(prompt, [
      "what is",
      "tell me about",
      "about",
      "overview",
      "describe",
    ])
  ) {
    const description =
      detailCoin.description?.en
        ?.replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 260) || "";

    if (description) {
      return `${marketCoin.name} is currently priced at ${formatCurrency(
        currentPrice
      )}. ${description}${description.endsWith(".") ? "" : "."}`;
    }
  }

  return `${marketCoin.name} is trading at ${formatCurrency(
    currentPrice
  )} today. Its 24-hour move is ${formatPercent(
    marketCoin.price_change_percentage_24h
  )}, its 7-day move is ${formatPercent(
    marketCoin.price_change_percentage_7d_in_currency
  )}, and its market cap rank is #${marketCoin.market_cap_rank ?? "N/A"}.`;
};

export default function About() {
  const [draftQuestion, setDraftQuestion] = useState("");
  const [question, setQuestion] = useState("Ask any cryptocurrency question");
  const [botReply, setBotReply] = useState(
    "Ask about live prices, weekly differences, market cap, rankings, all-time highs, supply, or crypto basics."
  );
  const [loading, setLoading] = useState(false);

  const handleAsk = async (event) => {
    event.preventDefault();
    const nextQuestion = draftQuestion.trim();

    if (!nextQuestion) {
      setQuestion("Ask a cryptocurrency question");
      setBotReply(
        "Ask about live prices, weekly differences, market cap, rankings, all-time highs, supply, or crypto basics."
      );
      return;
    }

    setQuestion(nextQuestion);
    setLoading(true);

    try {
      const coinId = await detectCoinId(nextQuestion);

      if (coinId) {
        const [marketResponse, detailResponse] = await Promise.all([
          axios.get("https://api.coingecko.com/api/v3/coins/markets", {
            params: {
              vs_currency: "usd",
              ids: coinId,
              price_change_percentage: "7d",
            },
          }),
          axios.get(`https://api.coingecko.com/api/v3/coins/${coinId}`, {
            params: {
              localization: false,
              tickers: false,
              market_data: true,
              community_data: false,
              developer_data: false,
              sparkline: false,
            },
          }),
        ]);

        const marketCoin = marketResponse.data?.[0];
        const detailCoin = detailResponse.data;

        if (marketCoin && detailCoin) {
          setBotReply(buildLiveCoinReply(nextQuestion, marketCoin, detailCoin));
          return;
        }
      }

      setBotReply(getConceptReply(nextQuestion));
    } catch (error) {
      setBotReply(
        "I could not fetch the crypto answer right now. Please try again in a moment."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="info-page info-page-chatbot">
      <div className="info-hero chatbot-hero">
        <div>
          <p className="info-kicker">About</p>
          <h1>CryptoChatBot</h1>
          <p>Ask any cryptocurrency question and get an instant answer.</p>
        </div>
      </div>

      <section className="info-panel chatbot-search-panel">
        <form className="chatbot-search-form" onSubmit={handleAsk}>
          <input
            type="search"
            placeholder="Ask any question related to cryptocurrency"
            value={draftQuestion}
            onChange={(event) => setDraftQuestion(event.target.value)}
          />
          <button type="submit">Ask</button>
        </form>
      </section>

      <section className="info-panel chatbot-panel">
        <div className="chatbot-window">
          <div className="chat-row user">
            <div className="chat-bubble">
              <p className="chat-label">You ask</p>
              <strong>{question}</strong>
            </div>
          </div>

          <div className="chat-row bot">
            <div className="chat-bubble">
              <p className="chat-label">CryptoChatBot answers</p>
              <span>{loading ? "Loading crypto answer..." : botReply}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
