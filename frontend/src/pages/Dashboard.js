import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config";
import { useAuth } from "../context/AuthContext";
import { getAuthHeader } from "../utils/auth";
import "./dashboard.css";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value || 0);

export default function Dashboard() {
  const [coins, setCoins] = useState([]);
  const [selected, setSelected] = useState("bitcoin");
  const [quantity, setQuantity] = useState("");
  const [portfolio, setPortfolio] = useState([]);
  const [ohlcData, setOhlcData] = useState([]);
  const [message, setMessage] = useState("");
  const { token, logout, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("https://api.coingecko.com/api/v3/coins/markets", {
        params: {
          vs_currency: "usd",
          per_page: 10,
        },
      })
      .then((res) => setCoins(res.data))
      .catch(() => setMessage("Unable to load market data right now."));
  }, []);

  useEffect(() => {
    if (!token) {
      return;
    }

    axios
      .get(`${API_BASE_URL}/api/portfolio`, {
        headers: getAuthHeader(token),
      })
      .then((res) => setPortfolio(res.data))
      .catch((err) => {
        setMessage(
          err.response?.data?.error || "Unable to load your portfolio."
        );
      });
  }, [token]);

  useEffect(() => {
    if (!selected) {
      return;
    }

    axios
      .get(`https://api.coingecko.com/api/v3/coins/${selected}/ohlc`, {
        params: {
          vs_currency: "usd",
          days: 7,
        },
      })
      .then((res) => {
        setOhlcData(res.data || []);
      })
      .catch(() => setMessage("Unable to load price chart right now."));
  }, [selected]);

  const selectedCoin = coins.find((coin) => coin.id === selected);

  const holdings = useMemo(() => {
    const result = {};

    portfolio.forEach((item) => {
      if (!result[item.coin]) {
        result[item.coin] = 0;
      }

      result[item.coin] += item.type === "BUY" ? item.quantity : -item.quantity;
    });

    return result;
  }, [portfolio]);

  const totalBalance = useMemo(() => {
    return Object.entries(holdings).reduce((sum, [coinId, heldQuantity]) => {
      const liveCoin = coins.find((coin) => coin.id === coinId);

      if (!liveCoin || heldQuantity <= 0) {
        return sum;
      }

      return sum + heldQuantity * liveCoin.current_price;
    }, 0);
  }, [coins, holdings]);

  const holdingsSummary = useMemo(() => {
    return Object.entries(holdings)
      .map(([coinId, heldQuantity]) => {
        const liveCoin = coins.find((coin) => coin.id === coinId);
        const currentValue =
          liveCoin && heldQuantity > 0
            ? heldQuantity * liveCoin.current_price
            : 0;

        return {
          coinId,
          name: liveCoin?.name || coinId,
          symbol:
            liveCoin?.symbol?.toUpperCase() ||
            coinId.slice(0, 4).toUpperCase(),
          quantity: heldQuantity,
          currentValue,
        };
      })
      .filter((item) => item.quantity > 0)
      .sort((first, second) => second.currentValue - first.currentValue);
  }, [coins, holdings]);

  const chartModel = useMemo(() => {
    if (!ohlcData.length) {
      return null;
    }

    const lows = ohlcData.map((item) => item[3]);
    const highs = ohlcData.map((item) => item[2]);
    const min = Math.min(...lows);
    const max = Math.max(...highs);
    const range = Math.max(max - min, 1);
    const chartHeight = 260;
    const chartWidth = 660;
    const leftPad = 52;
    const rightPad = 12;
    const topPad = 16;
    const bottomPad = 38;
    const innerWidth = chartWidth - leftPad - rightPad;
    const innerHeight = chartHeight - topPad - bottomPad;
    const candleSlot = innerWidth / ohlcData.length;
    const candleWidth = Math.max(4, candleSlot * 0.54);

    const mapY = (price) => topPad + ((max - price) / range) * innerHeight;

    const candles = ohlcData.map((item, index) => {
      const [time, open, high, low, close] = item;
      const x = leftPad + candleSlot * index + candleSlot / 2;
      const bullish = close >= open;

      return {
        time,
        x,
        openY: mapY(open),
        closeY: mapY(close),
        highY: mapY(high),
        lowY: mapY(low),
        width: candleWidth,
        color: bullish ? "#43d17c" : "#ff6767",
      };
    });

    const yTicks = Array.from({ length: 5 }, (_, index) => {
      const value = min + ((max - min) / 4) * (4 - index);
      return {
        value,
        y: topPad + (innerHeight / 4) * index,
      };
    });

    const xTicks = ohlcData
      .filter((_, index) => index % Math.ceil(ohlcData.length / 6) === 0)
      .map((item, index, arr) => ({
        x: leftPad + (innerWidth / Math.max(arr.length - 1, 1)) * index,
        label: new Date(item[0]).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        }),
      }));

    return {
      candles,
      yTicks,
      xTicks,
      chartHeight,
      chartWidth,
      leftPad,
      rightPad,
      topPad,
      bottomPad,
    };
  }, [ohlcData]);

  const refreshPortfolio = async () => {
    const res = await axios.get(`${API_BASE_URL}/api/portfolio`, {
      headers: getAuthHeader(token),
    });
    setPortfolio(res.data);
  };

  const submitTrade = async (type) => {
    if (!quantity || !selectedCoin) {
      setMessage("Please enter a valid quantity.");
      return;
    }

    try {
      const res = await axios.post(
        `${API_BASE_URL}/api/portfolio/trade`,
        {
          coin: selected,
          quantity: Number(quantity),
          price: selectedCoin.current_price,
          type,
        },
        {
          headers: getAuthHeader(token),
        }
      );

      setMessage(res.data.message || `${type} completed.`);
      setQuantity("");
      await refreshPortfolio();
    } catch (err) {
      setMessage(err.response?.data?.error || `${type} failed.`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="dashboard">
      <div className="dash-topbar">
        <div>
          <p className="dash-kicker">Trading View</p>
          <h1 className="dash-title">Crypto Trading Dashboard</h1>
          <p className="mini-copy">Signed in as {user?.username || "Trader"}</p>
        </div>
        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {message && <p className="dashboard-message">{message}</p>}

      <div className="dash-layout">
        <aside className="trade-card">
          <h2>{selectedCoin?.name || "Bitcoin"}</h2>
          <div className="trade-price">
            {formatCurrency(selectedCoin?.current_price)}
          </div>
          <p className="trade-balance">
            Total Balance: {formatCurrency(totalBalance)}
          </p>

          <input
            placeholder="Quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />

          <div className="trade-actions">
            <button onClick={() => submitTrade("BUY")}>BUY</button>
            <button className="sell-button" onClick={() => submitTrade("SELL")}>
              SELL
            </button>
          </div>
        </aside>

        <section className="chart-card">
          <div className="chart-header">
            <select
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
            >
              {coins.map((coin) => (
                <option key={coin.id} value={coin.id}>
                  {coin.name}
                </option>
              ))}
            </select>
            <div className="chart-tools">
              <span>+</span>
              <span>-</span>
              <span>Zoom</span>
              <span>Pan</span>
              <span>Fit</span>
              <span>Grid</span>
            </div>
          </div>

          {chartModel ? (
            <div className="chart-wrap">
              <svg
                viewBox={`0 0 ${chartModel.chartWidth} ${chartModel.chartHeight}`}
                className="candles-svg"
                role="img"
                aria-label="7 day candlestick chart"
              >
                {chartModel.yTicks.map((tick) => (
                  <g key={tick.y}>
                    <line
                      x1={chartModel.leftPad}
                      y1={tick.y}
                      x2={chartModel.chartWidth - chartModel.rightPad}
                      y2={tick.y}
                      className="chart-grid-line"
                    />
                    <text x="8" y={tick.y + 4} className="chart-axis-label">
                      {tick.value.toFixed(2)}
                    </text>
                  </g>
                ))}

                {chartModel.candles.map((candle) => (
                  <g key={candle.time}>
                    <line
                      x1={candle.x}
                      y1={candle.highY}
                      x2={candle.x}
                      y2={candle.lowY}
                      stroke={candle.color}
                      strokeWidth="2"
                    />
                    <rect
                      x={candle.x - candle.width / 2}
                      y={Math.min(candle.openY, candle.closeY)}
                      width={candle.width}
                      height={Math.max(
                        Math.abs(candle.closeY - candle.openY),
                        4
                      )}
                      fill={candle.color}
                      rx="1"
                    />
                  </g>
                ))}

                {chartModel.xTicks.map((tick) => (
                  <text
                    key={tick.label}
                    x={tick.x}
                    y={chartModel.chartHeight - 10}
                    textAnchor="middle"
                    className="chart-axis-label"
                  >
                    {tick.label}
                  </text>
                ))}
              </svg>
            </div>
          ) : (
            <p className="mini-copy">Loading chart...</p>
          )}
        </section>

        <aside className="coins-card">
          <h3>Top 10 Cryptocurrencies</h3>
          {coins.map((coin) => (
            <div key={coin.id} className="coin-row">
              <div className="coin-row-left">
                <img src={coin.image} alt={coin.name} width="26" height="26" />
                <span>
                  {coin.name} ({coin.symbol.toUpperCase()})
                </span>
              </div>
              <div className="coin-row-right">
                <strong>{formatCurrency(coin.current_price)}</strong>
                <span
                  className={
                    coin.price_change_percentage_24h >= 0 ? "profit" : "loss"
                  }
                >
                  {coin.price_change_percentage_24h?.toFixed(2)}%
                </span>
              </div>
            </div>
          ))}
        </aside>
      </div>

      <section className="holdings-section">
        <h2>Your Holdings</h2>
        <p className="holding-subcopy">
          A beginner-friendly summary of what you currently own and what each
          asset is worth.
        </p>

        <div className="holdings-grid">
          <div className="holdings-summary-card">
            <span>Total Portfolio Value</span>
            <strong>{formatCurrency(totalBalance)}</strong>
            <p className="holding-subcopy">Based on current market prices.</p>
          </div>

          <div className="holdings-summary-card">
            <span>Assets Held</span>
            <strong>{holdingsSummary.length}</strong>
            <p className="holding-subcopy">Coins with a positive balance.</p>
          </div>
        </div>

        <div className="holdings-list">
          {holdingsSummary.length === 0 ? (
            <p className="holding-empty">
              Your holdings will appear here after your first successful buy.
            </p>
          ) : (
            holdingsSummary.map((item) => (
              <div key={item.coinId} className="holding-row">
                <div className="holding-left">
                  <span>{item.name}</span>
                  <small>{item.symbol}</small>
                </div>
                <div className="holding-right">
                  <strong>{formatCurrency(item.currentValue)}</strong>
                  <span>{item.quantity.toFixed(6)} units</span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
