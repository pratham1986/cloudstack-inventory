'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  LayoutDashboard, Cloud, Server, Network, HardDrive,
  Package, AlertTriangle, Upload, Download, Menu, X, Zap, Sun, Moon, ChevronLeft, ChevronRight
} from 'lucide-react';
import { useState, useEffect } from 'react';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/sites', label: 'Cloud Sites', icon: Cloud },
  { href: '/servers', label: 'Servers', icon: Server },
  { href: '/network', label: 'Network', icon: Network },
  { href: '/racks', label: 'Racks', icon: HardDrive },
  { href: '/software', label: 'Software', icon: Package },
  { href: '/eos-eol', label: 'EOS/EOL Tracker', icon: AlertTriangle },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const handleExport = async () => {
    const res = await fetch('/api/export');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'CloudStack_Inventory_Export.xlsx';
    a.click();
    URL.revokeObjectURL(url);
  };

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  const toggleTheme = () => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed top-4 left-4 z-50 p-2.5 bg-card border border-border rounded-lg lg:hidden shadow-sm"
      >
        {open ? <X size={18} /> : <Menu size={18} />}
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 lg:hidden" onClick={() => setOpen(false)} />
      )}

      <aside className={`
        fixed top-0 left-0 h-full bg-sidebar border-r border-sidebar-border z-40
        transform transition-all duration-300 ease-in-out
        ${isCollapsed ? 'w-[80px]' : 'w-64'}
        ${open ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
        flex flex-col
      `}>
        {/* Logo */}
        <div className={`px-5 py-4 border-b border-sidebar-border flex items-center justify-between`}>
          <div className="flex items-center gap-2.5 overflow-hidden whitespace-nowrap">
            <div className="w-8 h-8 min-w-[32px] rounded-lg bg-primary/10 flex items-center justify-center">
              <Zap size={16} className="text-primary" />
            </div>
            <div className={`transition-opacity duration-200 ${isCollapsed ? 'opacity-0 w-0' : 'opacity-100'}`}>
              <h1 className="text-[13px] font-bold tracking-wide text-sidebar-fg">CloudStack</h1>
              <p className="text-[10px] text-sidebar-muted tracking-wider uppercase">Inventory</p>
            </div>
          </div>
          <button onClick={() => setIsCollapsed(!isCollapsed)} className="hidden lg:flex items-center justify-center p-1.5 rounded-md hover:bg-sidebar-hover text-sidebar-muted transition-colors">
            {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Section label */}
        <div className={`px-5 pt-5 pb-1.5 transition-opacity duration-200 ${isCollapsed ? 'opacity-0 hidden' : 'opacity-100 block'}`}>
          <span className="text-[10px] uppercase tracking-[0.15em] text-sidebar-muted font-medium">Navigation</span>
        </div>

        <nav className={`flex-1 overflow-y-auto ${isCollapsed ? 'px-2 pt-4' : 'px-3'}`}>
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`
                  flex items-center gap-3 py-2 text-[13px] rounded-lg mb-0.5 transition-all duration-150 group relative
                  ${isCollapsed ? 'px-0 justify-center' : 'px-3'}
                  ${active
                    ? 'bg-sidebar-active text-primary font-medium'
                    : 'text-sidebar-muted hover:text-sidebar-fg hover:bg-sidebar-hover'}
                `}
                title={isCollapsed ? label : undefined}
              >
                {active && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 bg-primary rounded-r-full" />
                )}
                <Icon size={isCollapsed ? 18 : 16} className={`${active ? 'text-primary' : 'text-sidebar-muted group-hover:text-sidebar-fg'} shrink-0`} />
                {!isCollapsed && <span>{label}</span>}
                {href === '/eos-eol' && !isCollapsed && (
                  <span className="ml-auto w-2 h-2 rounded-full bg-danger animate-[pulse-glow_2s_ease-in-out_infinite]" />
                )}
                {href === '/eos-eol' && isCollapsed && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-danger animate-[pulse-glow_2s_ease-in-out_infinite]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className={`py-3 border-t border-sidebar-border space-y-0.5 ${isCollapsed ? 'px-2' : 'px-3'}`}>
          <span className={`block px-3 pb-1.5 text-[10px] uppercase tracking-[0.15em] text-sidebar-muted font-medium ${isCollapsed ? 'hidden' : 'block'}`}>Data</span>
          <Link
            href="/import"
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 py-2 text-[13px] text-sidebar-muted hover:text-sidebar-fg hover:bg-sidebar-hover rounded-lg transition-all ${isCollapsed ? 'justify-center px-0' : 'px-3'}`}
            title={isCollapsed ? "Import" : undefined}
          >
            <Upload size={15} className="shrink-0" />
            {!isCollapsed && <span>Import</span>}
          </Link>
          <button
            onClick={handleExport}
            className={`flex items-center gap-3 py-2 text-[13px] text-sidebar-muted hover:text-sidebar-fg hover:bg-sidebar-hover rounded-lg transition-all w-full ${isCollapsed ? 'justify-center px-0' : 'px-3'}`}
            title={isCollapsed ? "Export" : undefined}
          >
            <Download size={15} className="shrink-0" />
            {!isCollapsed && <span>Export</span>}
          </button>
        </div>

        {/* Footer: theme toggle + status */}
        <div className={`py-3 border-t border-sidebar-border flex items-center ${isCollapsed ? 'px-2 flex-col gap-3 justify-center' : 'px-4 justify-between'}`}>
          <div className="flex items-center gap-2" title={isCollapsed ? "Online" : undefined}>
            <span className="w-1.5 h-1.5 shrink-0 rounded-full bg-success animate-[pulse-glow_3s_ease-in-out_infinite]" />
            {!isCollapsed && <span className="text-[10px] text-sidebar-muted uppercase tracking-wider">Online</span>}
          </div>
          {mounted && (
            <button
              onClick={toggleTheme}
              className="p-1.5 rounded-md text-sidebar-muted hover:text-sidebar-fg hover:bg-sidebar-hover transition-colors"
              title={resolvedTheme === 'dark' ? 'Switch to light' : 'Switch to dark'}
            >
              {resolvedTheme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
