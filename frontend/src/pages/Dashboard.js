import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import "./dashboard.css";

// ✅ CHART IMPORTS
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function Dashboard() {
  const [coins, setCoins] = useState([]);
  const [selected, setSelected] = useState("bitcoin");
  const [quantity, setQuantity] = useState("");
  const [portfolio, setPortfolio] = useState([]);
  const [chartData, setChartData] = useState(null);

  const token = localStorage.getItem("token");

  // ================= FETCH COINS =================
  useEffect(() => {
    axios
      .get("https://api.coingecko.com/api/v3/coins/markets", {
        params: {
          vs_currency: "usd",
          per_page: 10,
        },
      })
      .then((res) => setCoins(res.data))
      .catch((err) => console.log("Coin API error:", err));
  }, []);

  // ================= FETCH PORTFOLIO =================
  const fetchPortfolio = useCallback(async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/portfolio",
        {
          headers: { Authorization: token },
        }
      );
      setPortfolio(res.data);
    } catch (err) {
      console.log("Portfolio error:", err);
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchPortfolio();
  }, [fetchPortfolio, token]);

  const selectedCoin = coins.find((c) => c.id === selected);

  // ================= FETCH CHART DATA =================
  useEffect(() => {
    if (!selected) return;

    axios
      .get(
        `https://api.coingecko.com/api/v3/coins/${selected}/market_chart`,
        {
          params: {
            vs_currency: "usd",
            days: 7,
          },
        }
      )
      .then((res) => {
        const prices = res.data.prices;

        const labels = prices.map((p) =>
          new Date(p[0]).toLocaleDateString()
        );

        const values = prices.map((p) => p[1]);

        // ✅ GREEN / RED LOGIC
        const colors = values.map((price, i) => {
          if (i === 0) return "green";
          return price >= values[i - 1] ? "green" : "red";
        });

        setChartData({
          labels,
          datasets: [
            {
              label: `${selected.toUpperCase()} Price`,
              data: values,
              backgroundColor: colors,

              // ✅ GAP SETTINGS (IMPORTANT)
              barThickness: 20,
              maxBarThickness: 25,
              categoryPercentage: 0.6,
              barPercentage: 0.5,
            },
          ],
        });
      })
      .catch((err) => console.log("Chart error:", err));
  }, [selected]);

  // ================= BUY =================
  const handleBuy = async () => {
    if (!quantity || !selectedCoin) return;

    try {
      await axios.post(
        "http://localhost:5000/api/portfolio/trade",
        {
          coin: selected,
          quantity: Number(quantity),
          price: selectedCoin.current_price,
          type: "BUY",
        },
        {
          headers: { Authorization: token },
        }
      );

      fetchPortfolio();
      setQuantity("");
    } catch (err) {
      console.log("Buy error:", err);
    }
  };

  // ================= SELL =================
  const handleSell = async () => {
    if (!quantity || !selectedCoin) return;

    try {
      await axios.post(
        "http://localhost:5000/api/portfolio/trade",
        {
          coin: selected,
          quantity: Number(quantity),
          price: selectedCoin.current_price,
          type: "SELL",
        },
        {
          headers: { Authorization: token },
        }
      );

      fetchPortfolio();
      setQuantity("");
    } catch (err) {
      console.log("Sell error:", err);
    }
  };

  // ================= CALCULATE PORTFOLIO =================
  const calculatePortfolio = () => {
    let result = {};

    portfolio.forEach((item) => {
      if (!result[item.coin]) {
        result[item.coin] = {
          quantity: 0,
          invested: 0,
        };
      }

      if (item.type === "BUY") {
        result[item.coin].quantity += item.quantity;
        result[item.coin].invested += item.quantity * item.price;
      } else {
        result[item.coin].quantity -= item.quantity;
        result[item.coin].invested -= item.quantity * item.price;
      }
    });

    return result;
  };

  const portfolioData = calculatePortfolio();

  // ================= TOTAL BALANCE =================
  let totalBalance = 0;
  let totalInvested = 0;

  Object.keys(portfolioData).forEach((coinId) => {
    const coinData = portfolioData[coinId];
    const liveCoin = coins.find((c) => c.id === coinId);

    if (liveCoin) {
      const currentValue =
        coinData.quantity * liveCoin.current_price;

      totalBalance += currentValue;
      totalInvested += coinData.invested;
    }
  });

  const profitLoss = totalBalance - totalInvested;

  return (
    <div className="dashboard">
      <h1 className="dash-title">🚀 Crypto Trading Dashboard</h1>

      {/* SUMMARY */}
      <div style={{ textAlign: "center", marginBottom: "20px" }}>
        <h2>Total Balance: ${totalBalance.toFixed(2)}</h2>

        <h3 style={{ color: profitLoss >= 0 ? "lime" : "red" }}>
          P/L: ${profitLoss.toFixed(2)}
        </h3>
      </div>

      <div className="dash-container">

        {/* LEFT */}
        <div className="left-card">
          <h2>{selectedCoin?.name || "Loading..."}</h2>

          <h1>
            ${selectedCoin?.current_price?.toFixed(2) || "0.00"}
          </h1>

          <input
            placeholder="Quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />

          <div className="btns">
            <button onClick={handleBuy}>BUY</button>
            <button onClick={handleSell}>SELL</button>
          </div>
        </div>

        {/* CENTER CHART */}
        <div className="chart">
          <select onChange={(e) => setSelected(e.target.value)}>
            {coins.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {chartData ? (
            <Bar
              data={chartData}
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    labels: { color: "white" },
                  },
                },
                scales: {
                  x: {
                    ticks: {
                      color: "white",
                      maxTicksLimit: 6, // ✅ reduce crowd
                    },
                    grid: { display: false },
                  },
                  y: {
                    ticks: { color: "white" },
                    grid: { color: "#333" },
                  },
                },
                layout: {
                  padding: 10,
                },
              }}
            />
          ) : (
            <p style={{ color: "white" }}>Loading chart...</p>
          )}
        </div>

        {/* RIGHT */}
        <div className="right-card">
          <h3>Top Coins</h3>

          {coins.map((coin) => (
            <div key={coin.id} className="coin-row">
              <span>{coin.name}</span>
              <span>${coin.current_price}</span>
              <span
                style={{
                  color:
                    coin.price_change_percentage_24h > 0
                      ? "lime"
                      : "red",
                }}
              >
                {coin.price_change_percentage_24h?.toFixed(2)}%
              </span>
            </div>
          ))}
        </div>

      </div>

      {/* PORTFOLIO */}
      <div className="portfolio-section">
        <h2>📊 Your Holdings</h2>

        {Object.keys(portfolioData).map((coin) => (
          <div key={coin}>
            {coin} → {portfolioData[coin].quantity} coins
          </div>
        ))}
      </div>
    </div>
  );
}