import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders crypto tracker brand", () => {
  render(<App />);
  const linkElement = screen.getByText(/cryptotrack/i);
  expect(linkElement).toBeInTheDocument();
});
