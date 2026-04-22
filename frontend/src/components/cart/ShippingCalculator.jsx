import { useCart } from "../../context/CartContext";

export default function ShippingCalculator({
  cartTotal,
  selectedCity,
  setSelectedCity,
}) {
  const { customCityName, setCustomCityName } = useCart();
  const shippingRates = {
    nairobi: 300,
    mombasa: 500,
    kisumu: 500,
    nakuru: 500,
    eldoret: 500,
    other: 500,
  };

  const deliveryTimes = {
    nairobi: "Same day if ordered before 2pm",
    other: "1-2 business days",
  };

  const shippingCost = shippingRates[selectedCity];

  const deliveryTime =
    selectedCity === "nairobi" ? deliveryTimes.nairobi : deliveryTimes.other;

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
      <h3 className="text-sm font-bold text-gray-900 uppercase mb-3">
        Shipping Calculator
      </h3>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
        <p className="text-xs text-blue-800">
          📦 <span className="font-bold">{deliveryTime}</span>
        </p>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Select Delivery City
          </label>
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="nairobi">Nairobi - KES 300</option>
            <option value="mombasa">Mombasa - KES 500</option>
            <option value="kisumu">Kisumu - KES 500</option>
            <option value="nakuru">Nakuru - KES 500</option>
            <option value="eldoret">Eldoret - KES 500</option>
            <option value="other">Other Cities - KES 500</option>
          </select>
        </div>

        {selectedCity === "other" && (
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Specify Your City
            </label>
            <input
              type="text"
              value={customCityName}
              onChange={(e) => setCustomCityName(e.target.value)}
              placeholder="Enter your city name"
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
            />
          </div>
        )}

        <div className="pt-3 border-t border-gray-300">
          <div className="flex justify-between items-center">
            <span className="text-sm font-bold text-gray-900">
              Shipping Cost:
            </span>
            <span className="text-lg font-bold text-accent-500">
              KES {shippingCost.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-gray-600">Estimated Delivery:</span>
            <span className="text-xs font-medium text-gray-900">
              {deliveryTime}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
