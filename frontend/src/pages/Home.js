import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./home.css";

const formatCurrency = (value, currency) => {
  if (value == null) {
    return "N/A";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency === "inr" ? "INR" : "USD",
    maximumFractionDigits: value > 1 ? 2 : 6,
  }).format(value);
};

export default function Home({ currency }) {
  const [coins, setCoins] = useState([]);
  const [search, setSearch] = useState("");
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setLoading(true);

    axios
      .get("https://api.coingecko.com/api/v3/coins/markets", {
        params: {
          vs_currency: currency,
          order: "market_cap_desc",
          per_page: 100,
          page: 1,
          sparkline: false,
        },
      })
      .then((res) => setCoins(res.data))
      .catch(() => setMessage("Unable to load market data right now."))
      .finally(() => setLoading(false));
  }, [currency]);

  const filteredCoins = useMemo(
    () =>
      coins.filter(
        (coin) =>
          coin.name.toLowerCase().includes(search.toLowerCase()) ||
          coin.symbol.toLowerCase().includes(search.toLowerCase())
      ),
    [coins, search]
  );

  const addToWatchlist = (coin) => {
    setWatchlist((current) => {
      if (current.find((item) => item.id === coin.id)) {
        setMessage("Already in watchlist.");
        return current;
      }

      setMessage("Added to watchlist.");
      return [...current, coin];
    });
  };

  const removeFromWatchlist = (coinId) => {
    setWatchlist((current) => current.filter((item) => item.id !== coinId));
    setMessage("Removed from watchlist.");
  };

  return (
    <div className="home">
      <section className="hero-panel">
        <div className="hero-copy-block">
          <p className="eyebrow">Professional market overview</p>
          <h1 className="title">Cryptocurrency Portfolio Tracking System</h1>
        </div>
      </section>

      <section className="market-shell">
        <div className="market-toolbar">
          <div>
            <p className="toolbar-kicker">Market Scanner</p>
            <h2>Coins</h2>
          </div>
          <div className="search-row">
            <input
              className="search"
              placeholder="Search by coin or symbol"
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading && <p className="loading-copy">Loading market data...</p>}
        {message && <p className="status-copy">{message}</p>}

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Coin</th>
                <th>Symbol</th>
                <th>Price</th>
                <th>Market Cap</th>
                <th>24h</th>
                <th>Rank</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredCoins.map((coin) => (
                <tr key={coin.id}>
                  <td className="coin-cell">
                    <img src={coin.image} width="28" alt={coin.name} />
                    <div className="coin-meta">
                      <span>{coin.name}</span>
                    </div>
                  </td>
                  <td className="symbol-cell">{coin.symbol.toUpperCase()}</td>
                  <td>{formatCurrency(coin.current_price, currency)}</td>
                  <td>{formatCurrency(coin.market_cap, currency)}</td>
                  <td
                    className={
                      coin.price_change_percentage_24h > 0 ? "profit" : "loss"
                    }
                  >
                    {coin.price_change_percentage_24h != null
                      ? `${coin.price_change_percentage_24h.toFixed(2)}%`
                      : "N/A"}
                  </td>
                  <td>#{coin.market_cap_rank ?? "-"}</td>
                  <td>
                    <button onClick={() => addToWatchlist(coin)}>Add</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="content-section">
        <div className="section-head">
          <div>
            <p className="toolbar-kicker">Quick Watch</p>
            <h2>Watchlist</h2>
          </div>
        </div>

        <div className="watchlist">
          {watchlist.length === 0 ? (
            <div className="watchlist-empty">
              <strong>No coins added yet</strong>
            </div>
          ) : (
            watchlist.map((coin) => (
              <div key={coin.id} className="watch-card">
                <div className="watch-card-top">
                  <img src={coin.image} width="34" alt={coin.name} />
                  <div>
                    <strong>{coin.name}</strong>
                    <p>{coin.symbol.toUpperCase()}</p>
                  </div>
                </div>
                <button onClick={() => removeFromWatchlist(coin.id)}>
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
