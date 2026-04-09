import { useEffect, useRef } from "react";

export default function Chart({ coin }) {
  const container = useRef();

  useEffect(() => {
    const script = document.createElement("script");

    script.src = "https://s3.tradingview.com/tv.js";
    script.async = true;

    script.onload = () => {
      new window.TradingView.widget({
        container_id: container.current.id,
        width: "100%",
        height: 400,
        symbol: `BINANCE:${coin}USDT`,
        interval: "D",
        timezone: "Asia/Kolkata",
        theme: "dark",
        style: "1", // candlestick
        locale: "en",
        toolbar_bg: "#1e1e2f",
        enable_publishing: false,
        hide_top_toolbar: false,
        allow_symbol_change: true,
      });
    };

    container.current.innerHTML = "";
    container.current.appendChild(script);
  }, [coin]);

  return <div id="tradingview_chart" ref={container}></div>;
}