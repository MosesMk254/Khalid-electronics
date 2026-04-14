import { useState, useEffect } from "react";
import api from "../../services/api";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalCustomers: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [allOrdersRes, productsRes, usersRes] = await Promise.all([
          api.get("/orders/admin/all"),
          api.get("/products/admin/all"),
          api.get("/user/admin/all"),
        ]);

        const allOrders = allOrdersRes.data.orders || allOrdersRes.data || [];
        const products = productsRes.data || [];
        const users = usersRes.data || [];

        const deliveredRevenue = allOrders
          .filter((order) => order.status === "Delivered")
          .reduce((sum, order) => sum + parseFloat(order.total_amount || 0), 0);

        const activeOrders = allOrders.filter(
          (order) =>
            order.status !== "Cancelled" && order.status !== "Delivered",
        ).length;

        const totalProducts = products.length;

        const customerCount = users.filter(
          (user) => user.role === "Customer",
        ).length;

        setStats({
          totalRevenue: deliveredRevenue,
          totalOrders: activeOrders,
          totalProducts: totalProducts,
          totalCustomers: customerCount,
        });

        const lowStock = [];
        products.forEach((product) => {
          const totalStock = product.total_stock || 0;

          if (totalStock <= 5) {
            lowStock.push({
              ...product,
              stockLevel: totalStock,
              isProductLevel: true,
            });
          }

          if (product.variants && product.variants.length > 0) {
            product.variants.forEach((variant) => {
              if (variant.stock_quantity <= 5) {
                lowStock.push({
                  id: `${product.id}-${variant.id}`,
                  name: `${product.name} (${variant.name})`,
                  stockLevel: variant.stock_quantity,
                  isProductLevel: false,
                });
              }
            });
          }
        });

        setLowStockProducts(lowStock);

        if (lowStock.length > 0) {
          setShowNotification(true);
          setTimeout(() => {
            setShowNotification(false);
          }, 60000);
        }

        setRecentOrders(allOrders.slice(0, 5));
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const statCards = [
    {
      title: "Total Revenue",
      value: `KES ${stats.totalRevenue.toLocaleString()}`,
      icon: "💰",
      color: "bg-green-500",
    },
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: "🛒",
      color: "bg-blue-500",
    },
    {
      title: "Total Products",
      value: stats.totalProducts,
      icon: "📦",
      color: "bg-purple-500",
    },
    {
      title: "Total Customers",
      value: stats.totalCustomers,
      icon: "👥",
      color: "bg-orange-500",
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {showNotification && lowStockProducts.length > 0 && (
        <div className="fixed bottom-4 right-4 left-4 md:left-auto z-50 md:max-w-md animate-slide-in">
          <div className="bg-white rounded-lg shadow-xl border-l-4 border-orange-500 p-4">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl">⚠️</span>
                <h3 className="font-bold text-gray-900">Low Stock Alert</h3>
              </div>
              <button
                onClick={() => setShowNotification(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-3">
              {lowStockProducts.length} product
              {lowStockProducts.length > 1 ? "s" : ""}{" "}
              {lowStockProducts.length > 1 ? "are" : "is"} low on stock or out
              of stock:
            </p>
            <div className="max-h-40 overflow-y-auto space-y-2">
              {lowStockProducts.slice(0, 5).map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between text-sm bg-gray-50 p-2 rounded"
                >
                  <span className="font-medium text-gray-900 truncate">
                    {product.name}
                  </span>
                  <span
                    className={`ml-2 px-2 py-1 rounded text-xs font-bold ${
                      product.stockLevel === 0
                        ? "bg-red-100 text-red-800"
                        : "bg-orange-100 text-orange-800"
                    }`}
                  >
                    {product.stockLevel === 0
                      ? "Out of Stock"
                      : `${product.stockLevel} left`}
                  </span>
                </div>
              ))}
              {lowStockProducts.length > 5 && (
                <p className="text-xs text-gray-500 text-center pt-2">
                  +{lowStockProducts.length - 5} more products
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Welcome to Khalid Electronics Admin
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 uppercase tracking-wider">
                  {stat.title}
                </p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {stat.value}
                </p>
              </div>
              <div
                className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center text-2xl`}
              >
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">Recent Orders</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Order ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {recentOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-8 text-center text-gray-500"
                  >
                    No orders yet
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {order.tracking_id}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {order.customer_name}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                      KES {parseFloat(order.total_amount).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          order.status === "Delivered"
                            ? "bg-green-100 text-green-800"
                            : order.status === "Pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : order.status === "Shipped"
                                ? "bg-blue-100 text-blue-800"
                                : order.status === "Confirmed"
                                  ? "bg-purple-100 text-purple-800"
                                  : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <a
          href="/admin/products"
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
        >
          <div className="text-3xl mb-3">📦</div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">
            Manage Products
          </h3>
          <p className="text-sm text-gray-600">
            Add, edit, or remove products from your store
          </p>
        </a>

        <a
          href="/admin/orders"
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
        >
          <div className="text-3xl mb-3">🛒</div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">View Orders</h3>
          <p className="text-sm text-gray-600">
            Process and manage customer orders
          </p>
        </a>

        <a
          href="/admin/categories"
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
        >
          <div className="text-3xl mb-3">📁</div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">
            Manage Categories
          </h3>
          <p className="text-sm text-gray-600">
            Organize products into categories
          </p>
        </a>
      </div>
    </div>
  );
}
