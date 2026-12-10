
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Layers,
  Tags,
  LogOut,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Products", path: "/admin/products", icon: Package },
  { name: "Orders", path: "/admin/orders", icon: ShoppingCart },
  { name: "Customers", path: "/admin/customers", icon: Users },
  { name: "Categories", path: "/admin/categories", icon: Layers },
  { name: "Brands", path: "/admin/brands", icon: Tags },
];

function Sidebar() {
  return (
    <aside className="flex h-screen w-[237px] shrink-0 flex-col overflow-hidden bg-[#451b17] text-white">
      {/* Logo */}
      <div className="flex h-[107px] flex-col justify-center border-b border-[#70413a] px-6">
        <h1 className="text-[23px] font-semibold tracking-[4px]">
          CHRONOS
        </h1>
        <p className="mt-1 text-[10px] tracking-[2px] text-[#c6a58a]">
          ADMIN PANEL
        </p>
      </div>

      {/* Navigation */}
      <nav className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 py-6">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-[13px] font-medium transition ${
                  isActive
                    ? "bg-[#78372e] text-[#e7b64e]"
                    : "text-[#ead9cc] hover:bg-[#603027]"
                }`
              }
            >
              <Icon size={18} />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="border-t border-[#70413a] p-4">
        <button className="flex w-full items-center gap-3 px-2 py-3 text-sm text-[#ead9cc] hover:text-white">
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
