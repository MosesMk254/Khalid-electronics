export default function DeliveryEstimate({
  city = "nairobi",
  deliveryType = "standard",
}) {
  const calculateDelivery = () => {
    const now = new Date();
    const currentHour = now.getHours();
    const cityKey = city.toLowerCase();

    if (cityKey.includes("nairobi")) {
      if (currentHour < 14) {
        const deliveryStart = new Date(now.getTime() + 2 * 60 * 60 * 1000);
        const deliveryEnd = new Date(now.getTime() + 4 * 60 * 60 * 1000);

        return {
          minDate: deliveryStart.toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
          }),
          maxDate: deliveryEnd.toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
          }),
          timeRange: `${deliveryStart.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          })} - ${deliveryEnd.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          })}`,
          isSameDay: true,
        };
      } else {
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);

        return {
          minDate: tomorrow.toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
          }),
          maxDate: tomorrow.toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
          }),
          timeRange: "9:00 AM - 5:00 PM",
          isSameDay: false,
        };
      }
    } else {
      const deliveryStart = new Date(now);
      deliveryStart.setDate(deliveryStart.getDate() + 1);

      const deliveryEnd = new Date(now);
      deliveryEnd.setDate(deliveryEnd.getDate() + 2);

      return {
        minDate: deliveryStart.toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
        }),
        maxDate: deliveryEnd.toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
        }),
        timeRange: null,
        isSameDay: false,
      };
    }
  };

  const delivery = calculateDelivery();
  const { minDate, maxDate, timeRange, isSameDay } = delivery;

  return (
    <div className="flex items-center gap-2 text-sm">
      <svg
        className="w-5 h-5 text-green-600 flex-shrink-0"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
        <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
      </svg>
      <div>
        <p className="font-medium text-gray-900">
          Delivery: {minDate === maxDate ? minDate : `${minDate} - ${maxDate}`}
        </p>
        <p className="text-xs text-gray-500">
          {isSameDay && timeRange
            ? `Same day (${timeRange})`
            : timeRange
              ? timeRange
              : "Standard Delivery"}
        </p>
      </div>
    </div>
  );
}
