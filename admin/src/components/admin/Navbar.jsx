
import { Search, Bell, UserCircle } from "lucide-react";

function Navbar() {
  return (
    <header className="flex h-[75px] w-full items-center justify-between border-b border-[#e9e3dc] bg-white px-7">
      {/* Welcome message */}
      <div>
        <h2 className="text-[18px] font-semibold text-[#451b17]">
          Welcome to CHRONOS
        </h2>

        <p className="mt-1 text-[12px] text-gray-500">
          Manage your luxury store
        </p>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-6">
        <button
          type="button"
          aria-label="Search"
          className="text-gray-500 transition hover:text-[#451b17]"
        >
          <Search size={21} strokeWidth={1.8} />
        </button>

        <button
          type="button"
          aria-label="Notifications"
          className="relative text-gray-500 transition hover:text-[#451b17]"
        >
          <Bell size={21} strokeWidth={1.8} />
          <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-[#a44b3e]" />
        </button>

        {/* Admin profile */}
        <div className="flex items-center gap-3">
          <UserCircle
            size={30}
            strokeWidth={1.8}
            className="text-[#451b17]"
          />

          <div>
            <p className="text-[12px] font-semibold text-[#451b17]">
              Chronos Admin
            </p>

            <p className="text-[10px] text-gray-500">
              Administrator
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
