import { createContext, useContext, useState, useEffect } from "react";

const CurrencyContext = createContext();

export const currencies = {
  KES: {
    code: "KES",
    symbol: "KES",
    name: "Kenyan Shilling",
    rate: 1,
  },
  USD: {
    code: "USD",
    symbol: "$",
    name: "US Dollar",
    rate: 0.0077,
  },
  EUR: {
    code: "EUR",
    symbol: "€",
    name: "Euro",
    rate: 0.0071,
  },
  AED: {
    code: "AED",
    symbol: "AED",
    name: "UAE Dirham",
    rate: 0.028,
  },
};

export function CurrencyProvider({ children }) {
  const [currency, setCurrency] = useState(() => {
    if (typeof window === 'undefined') return "KES"; // SSR-safe
    const saved = localStorage.getItem("selectedCurrency");
    return saved || "KES";
  });

  useEffect(() => {
    if (typeof window === 'undefined') return; // SSR-safe
    localStorage.setItem("selectedCurrency", currency);
  }, [currency]);

  const formatPrice = (price) => {
    if (!price) return "";
    
    const selectedCurrency = currencies[currency];
    const convertedPrice = price * selectedCurrency.rate;
    
    const formatted = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: currency === "KES" ? 0 : 2,
      maximumFractionDigits: currency === "KES" ? 0 : 2,
    }).format(convertedPrice);

    if (currency === "USD") {
      return `$${formatted}`;
    } else if (currency === "EUR") {
      return `€${formatted}`;
    } else {
      return `${selectedCurrency.symbol} ${formatted}`;
    }
  };

  const value = {
    currency,
    setCurrency,
    formatPrice,
    currencies,
  };

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return context;
}
