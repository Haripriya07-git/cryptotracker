import { useEffect, useState } from "react";
import axios from "axios";
import "./home.css";

export default function Home({ currency }) {
  const [coins, setCoins] = useState([]);
  const [search, setSearch] = useState("");
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🔥 FETCH DATA BASED ON CURRENCY
  useEffect(() => {
    setLoading(true);

    axios
      .get("https://api.coingecko.com/api/v3/coins/markets", {
        params: {
          vs_currency: currency,
          order: "market_cap_desc",
          per_page: 20,
          page: 1,
          sparkline: false,
        },
      })
      .then((res) => {
        setCoins(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.log("API Error:", err);
        setLoading(false);
      });
  }, [currency]);

  // 🔍 FILTER
  const filteredCoins = coins.filter((coin) =>
    coin.name.toLowerCase().includes(search.toLowerCase())
  );

  // ⭐ ADD TO WATCHLIST
  const addToWatchlist = (coin) => {
    if (!watchlist.find((c) => c.id === coin.id)) {
      setWatchlist([...watchlist, coin]);
    }
  };

  return (
    <div className="home">

      <h1 className="title">🚀 Crypto Tracker</h1>

      {/* SEARCH */}
      <input
        className="search"
        placeholder="Search Cryptocurrency..."
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* LOADING */}
      {loading && <p style={{ color: "white" }}>Loading...</p>}

      {/* TABLE */}
      <table className="table">
        <thead>
          <tr>
            <th>Coin</th>
            <th>Price</th>
            <th>Market Cap</th>
            <th>24h</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {filteredCoins.map((coin) => (
            <tr key={coin.id}>
              
              <td>
                <img src={coin.image} width="25" alt="" />{" "}
                {coin.name}
              </td>

              {/* 💰 PRICE */}
              <td>
                {currency === "usd" ? "$" : "₹"}{" "}
                {coin.current_price != null
                  ? coin.current_price.toLocaleString()
                  : "N/A"}
              </td>

              {/* 💰 MARKET CAP */}
              <td>
                {currency === "usd" ? "$" : "₹"}{" "}
                {coin.market_cap != null
                  ? coin.market_cap.toLocaleString()
                  : "N/A"}
              </td>

              {/* 📉 24H CHANGE */}
              <td
                style={{
                  color:
                    coin.price_change_percentage_24h > 0
                      ? "lime"
                      : coin.price_change_percentage_24h < 0
                      ? "red"
                      : "white",
                }}
              >
                {coin.price_change_percentage_24h != null
                  ? coin.price_change_percentage_24h.toFixed(2) + "%"
                  : "N/A"}
              </td>

              {/* ⭐ BUTTON */}
              <td>
                <button onClick={() => addToWatchlist(coin)}>
                  ⭐ Add
                </button>
              </td>

            </tr>
          ))}
        </tbody>
      </table>

      {/* ⭐ WATCHLIST */}
      <h2>⭐ Watchlist</h2>

      <div className="watchlist">
        {watchlist.map((coin) => (
          <div key={coin.id} className="card">
            <img src={coin.image} width="30" alt="" />
            <p>{coin.name}</p>
          </div>
        ))}
      </div>

    </div>
  );
}