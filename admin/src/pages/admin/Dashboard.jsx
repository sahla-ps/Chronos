
import { useState } from "react";
import {
  IndianRupee,
  ShoppingBag,
  TrendingUp,
  RefreshCw,
  CalendarDays,
} from "lucide-react";

const salesCards = [
  {
    title: "Total Sales",
    value: "—",
    description: "All-time non-cancelled orders",
    icon: IndianRupee,
  },
  {
    title: "Today's Sales",
    value: "—",
    description: "Today's non-cancelled orders",
    icon: ShoppingBag,
  },
  {
    title: "Monthly Sales",
    value: "—",
    description: "Current month's sales",
    icon: TrendingUp,
  },
];

function Dashboard() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const handleClear = () => {
    setFromDate("");
    setToDate("");
  };

  return (
    <div className="space-y-6">

      {/* Dashboard heading */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold tracking-[2px] text-[#98765f]">
            CHRONOS ADMIN
          </p>

          <h1 className="mt-2 text-2xl font-medium text-[#39221d]">
            Dashboard
          </h1>

          <p className="mt-1 text-xs text-gray-500">
            Overview of your store performance
          </p>
        </div>

        <button
          type="button"
          className="rounded-lg border border-[#e9e2da] bg-white p-3 text-[#60372e] hover:bg-[#f8f3ed]"
          aria-label="Refresh dashboard"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Sales cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {salesCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-xl border border-[#eee9e2] bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs text-gray-500">{card.title}</p>

                <div className="rounded-lg bg-[#f7eee8] p-2 text-[#754b3d]">
                  <Icon size={17} />
                </div>
              </div>

              <h2 className="mt-4 text-2xl font-medium text-[#39221d]">
                {card.value}
              </h2>

              <p className="mt-1 text-[10px] text-gray-400">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Sales overview */}
      <section className="rounded-xl border border-[#eee9e2] bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="text-sm font-medium text-[#39221d]">
            Sales Overview
          </h2>

          <p className="mt-1 text-[11px] text-gray-400">
            Monthly income and order performance
          </p>
        </div>

        {/* Date filter */}
        <div className="flex flex-col justify-between gap-4 rounded-lg border border-[#eee9e2] bg-[#faf8f5] p-3 md:flex-row md:items-center">
          <div className="flex items-center gap-2 text-xs text-[#765448]">
            <CalendarDays size={16} />
            Filter by date
          </div>

          <div className="flex flex-wrap items-end gap-2">
            <div>
              <label className="mb-1 block text-[10px] text-gray-500">
                From
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="rounded-md border border-[#e9e2da] bg-white px-2 py-2 text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] text-gray-500">
                To
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="rounded-md border border-[#e9e2da] bg-white px-2 py-2 text-xs"
              />
            </div>

            <button
              onClick={handleClear}
              className="rounded-md bg-[#451b17] px-4 py-2 text-xs text-white hover:bg-[#603027]"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Chart placeholder */}
        <div className="mt-5 flex h-48 items-center justify-center rounded-lg border border-dashed border-[#e9e2da] text-xs text-gray-400">
          Sales chart will appear here after connecting dashboard API.
        </div>
      </section>

      {/* Recent orders */}
      <section className="rounded-xl border border-[#eee9e2] bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-medium text-[#39221d]">
              Recent Orders
            </h2>

            <p className="mt-1 text-[11px] text-gray-400">
              Latest customer orders
            </p>
          </div>

          <button className="rounded-lg border border-[#e9e2da] px-4 py-2 text-xs text-[#60372e] hover:bg-[#faf8f5]">
            View All Orders ↗
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="bg-[#faf8f5] text-[10px] uppercase text-gray-500">
              <tr>
                <th className="px-3 py-3">Order ID</th>
                <th className="px-3 py-3">Customer</th>
                <th className="px-3 py-3">Date</th>
                <th className="px-3 py-3">Amount</th>
                <th className="px-3 py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td colSpan="5" className="py-10 text-center text-xs text-gray-400">
                  No order data connected yet.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
