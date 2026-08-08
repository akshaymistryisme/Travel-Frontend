import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  Calendar,
  Bus,
  Users,
  Grid,
  BookmarkCheck,
  Truck,
  CreditCard,
  BarChart3,
  Settings,
  X,
  UserCheck,
} from 'lucide-react';

export const Sidebar = ({ collapsed, setCollapsed }) => {
  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Tours & Itineraries', href: '/tours', icon: Compass },
    { name: 'Tour Schedules', href: '/schedules', icon: Calendar },
    { name: 'Vehicles', href: '/vehicles', icon: Bus },
    { name: 'Seat Maps', href: '/seat-maps', icon: Grid },
    { name: 'Drivers', href: '/drivers', icon: UserCheck },
    { name: 'Tour Bookings', href: '/bookings', icon: BookmarkCheck },
    { name: 'Vehicle Bookings', href: '/vehicle-bookings', icon: Truck },
    { name: 'Customers', href: '/customers', icon: Users },
    { name: 'Payments', href: '/payments', icon: CreditCard },
    { name: 'Reports', href: '/reports', icon: BarChart3 },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 bg-white border-r border-gray-200 transition-all duration-300 flex flex-col ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-gray-100">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
            T
          </div>
          {!collapsed && (
            <span className="font-bold text-base text-gray-900 tracking-tight whitespace-nowrap">
              Travelia Portal
            </span>
          )}
        </div>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-blue-50 text-blue-600 font-semibold border border-blue-100'
                    : 'text-gray-600 hover:bg-gray-100/80 hover:text-gray-900'
                }`
              }
              title={collapsed ? item.name : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.name}</span>}
            </NavLink>
          );
        })}
      </div>
    </aside>
  );
};
