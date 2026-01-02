
import React, { useState, useEffect } from 'react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, FileText, ShoppingCart, Image as ImageIcon, 
  Users, Globe, Settings, Menu as MenuIcon, Search, 
  ChevronDown, LogOut, ChevronRight, X, Sun, Moon,
  ChevronsLeft, ChevronsRight, Search as SearchIcon
} from 'lucide-react';
import { cn } from './ui';
import { Button } from './ui';
import { Toaster } from 'sonner';

interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  to: string;
  active: boolean;
  subItems?: { label: string, to: string }[];
  isCollapsed: boolean;
  isExpanded: boolean;
  onToggle: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ 
  icon: Icon, 
  label, 
  to, 
  active, 
  subItems, 
  isCollapsed, 
  isExpanded, 
  onToggle 
}) => {
  const hasSub = subItems && subItems.length > 0;
  const navigate = useNavigate();

  const handleClick = (e: React.MouseEvent) => {
    if (hasSub) {
      e.preventDefault();
      onToggle();
    }
  };

  return (
    <div className="mb-1 group relative">
      {hasSub ? (
        <button 
          onClick={handleClick}
          className={cn(
            "w-full flex items-center transition-all duration-200 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-accent",
            isCollapsed ? "justify-center p-3" : "justify-between px-3 py-2.5",
            active ? "bg-accent/10 text-accent" : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
          )}
          title={isCollapsed ? label : undefined}
        >
          <div className={cn("flex items-center", isCollapsed ? "gap-0" : "gap-3")}>
            <Icon size={isCollapsed ? 22 : 20} className="shrink-0 transition-transform duration-200 group-hover:scale-105" />
            <span className={cn("text-sm font-medium whitespace-nowrap transition-all duration-300 origin-left", isCollapsed ? "w-0 opacity-0 hidden" : "w-auto opacity-100")}>
              {label}
            </span>
          </div>
          {!isCollapsed && (
            <ChevronRight size={16} className={cn("transition-transform duration-200 opacity-70", isExpanded && "rotate-90")} />
          )}
        </button>
      ) : (
        <Link 
          to={to} 
          className={cn(
            "flex items-center transition-all duration-200 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-accent",
            isCollapsed ? "justify-center p-3" : "gap-3 px-3 py-2.5",
            active ? "bg-accent/10 text-accent" : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
          )}
          title={isCollapsed ? label : undefined}
        >
          <Icon size={isCollapsed ? 22 : 20} className="shrink-0 transition-transform duration-200 group-hover:scale-105" />
          <span className={cn("text-sm font-medium whitespace-nowrap transition-all duration-300 origin-left", isCollapsed ? "w-0 opacity-0 hidden" : "w-auto opacity-100")}>
            {label}
          </span>
        </Link>
      )}
      
      {/* Submenu Accordion */}
      {hasSub && (
        <div className={cn(
          "overflow-hidden transition-all duration-300 ease-in-out",
          isExpanded && !isCollapsed ? "max-h-[500px] opacity-100 mt-1" : "max-h-0 opacity-0"
        )}>
          <div className="ml-4 border-l-2 border-slate-100 dark:border-slate-800 pl-3 space-y-1 my-1">
            {subItems.map((sub) => (
              <Link 
                key={sub.to} 
                to={sub.to}
                className={cn(
                  "block px-3 py-2 rounded-md text-sm transition-colors truncate relative",
                  location.hash.includes(sub.to) // Using hash routing check implicitly
                  || window.location.hash.includes(sub.to)
                    ? "text-accent bg-accent/5 font-medium" 
                    : "text-slate-500 dark:text-slate-500 hover:text-slate-900 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                )}
              >
                {sub.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const Layout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);
  
  const location = useLocation();
  const path = location.pathname;

  const isActive = (route: string) => path.startsWith(route);

  // Initial Theme Check
  useEffect(() => {
    const isDark = localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setIsDarkMode(isDark);
    document.documentElement.classList.toggle('dark', isDark);
  }, []);

  // Sync Expanded Menu with URL
  useEffect(() => {
    if (isActive('/posts') || isActive('/post-categories') || isActive('/comments')) {
      setExpandedMenu('Quản lý bài viết');
    } else if (isActive('/products') || isActive('/categories') || isActive('/customers')) {
      setExpandedMenu('E-Commerce');
    } else if (isActive('/users') || isActive('/roles')) {
      setExpandedMenu('Người dùng');
    } else if (isActive('/menus') || isActive('/home-components')) {
      setExpandedMenu('Website');
    }
  }, [path]); // Only when path changes significantly, mostly on mount/nav

  const toggleTheme = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    document.documentElement.classList.toggle('dark', newMode);
    localStorage.theme = newMode ? 'dark' : 'light';
  };

  const handleMenuToggle = (label: string) => {
    if (isSidebarCollapsed) {
      setIsSidebarCollapsed(false);
      setExpandedMenu(label);
    } else {
      setExpandedMenu(expandedMenu === label ? null : label);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 flex font-sans">
      <Toaster position="top-right" richColors theme={isDarkMode ? 'dark' : 'light'} />
      
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed lg:sticky top-0 left-0 h-screen bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-50 transition-all duration-300 ease-in-out flex flex-col shadow-lg lg:shadow-none",
        isSidebarCollapsed ? "lg:w-[80px]" : "lg:w-[280px]",
        mobileMenuOpen ? "translate-x-0 w-[280px]" : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Sidebar Header */}
        <div className={cn("h-16 flex items-center border-b border-slate-100 dark:border-slate-800 transition-all duration-300", isSidebarCollapsed ? "justify-center px-0" : "px-6 justify-between")}>
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-accent rounded-xl flex items-center justify-center text-white shadow-md shrink-0">
              <span className="font-bold text-lg">V</span>
            </div>
            <span className={cn("font-bold text-xl text-slate-800 dark:text-slate-100 whitespace-nowrap transition-opacity duration-300", isSidebarCollapsed ? "opacity-0 w-0 hidden" : "opacity-100 w-auto")}>
              VietAdmin
            </span>
          </div>
          <button className="lg:hidden" onClick={() => setMobileMenuOpen(false)}>
            <X size={20} className="text-slate-500" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 py-6 px-3 space-y-6 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
          
          {/* Section: Overview */}
          <div className="space-y-1">
             {!isSidebarCollapsed && <div className="px-3 mb-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Tổng quan</div>}
            <SidebarItem 
              icon={LayoutDashboard} 
              label="Dashboard" 
              to="/dashboard" 
              active={path === '/dashboard'} 
              isCollapsed={isSidebarCollapsed}
              isExpanded={false}
              onToggle={() => {}}
            />
          </div>

          {/* Section: Content */}
          <div className="space-y-1">
            {!isSidebarCollapsed && <div className="px-3 mb-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Nội dung</div>}
            <SidebarItem 
              icon={FileText} 
              label="Quản lý bài viết" 
              to="/posts" 
              active={isActive('/posts') || isActive('/post-categories') || isActive('/comments')}
              isCollapsed={isSidebarCollapsed}
              isExpanded={expandedMenu === 'Quản lý bài viết'}
              onToggle={() => handleMenuToggle('Quản lý bài viết')}
              subItems={[
                { label: 'Tất cả bài viết', to: '/posts' },
                { label: 'Danh mục bài viết', to: '/post-categories' },
                { label: 'Bình luận', to: '/comments' },
              ]}
            />
          </div>

          {/* Section: Commerce */}
          <div className="space-y-1">
            {!isSidebarCollapsed && <div className="px-3 mb-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Bán hàng</div>}
            <SidebarItem 
              icon={ShoppingCart} 
              label="E-Commerce" 
              to="/products"
              active={isActive('/products') || isActive('/categories') || isActive('/customers')}
              isCollapsed={isSidebarCollapsed}
              isExpanded={expandedMenu === 'E-Commerce'}
              onToggle={() => handleMenuToggle('E-Commerce')}
              subItems={[
                { label: 'Sản phẩm', to: '/products' },
                { label: 'Danh mục sản phẩm', to: '/categories' },
                { label: 'Khách hàng', to: '/customers' },
              ]}
            />
          </div>

          {/* Section: Media */}
          <div className="space-y-1">
            {!isSidebarCollapsed && <div className="px-3 mb-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Media</div>}
            <SidebarItem 
              icon={ImageIcon} 
              label="Thư viện ảnh" 
              to="/images" 
              active={isActive('/images')} 
              isCollapsed={isSidebarCollapsed}
              isExpanded={false}
              onToggle={() => {}}
            />
          </div>

          {/* Section: System */}
          <div className="space-y-1">
            {!isSidebarCollapsed && <div className="px-3 mb-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Hệ thống</div>}
            <SidebarItem 
              icon={Users} 
              label="Người dùng" 
              to="/users"
              active={isActive('/users') || isActive('/roles')}
              isCollapsed={isSidebarCollapsed}
              isExpanded={expandedMenu === 'Người dùng'}
              onToggle={() => handleMenuToggle('Người dùng')}
              subItems={[
                { label: 'Danh sách User', to: '/users' },
                { label: 'Phân quyền', to: '/roles' },
              ]}
            />
            <SidebarItem 
              icon={Globe} 
              label="Website" 
              to="/menus"
              active={isActive('/menus') || isActive('/home-components')}
              isCollapsed={isSidebarCollapsed}
              isExpanded={expandedMenu === 'Website'}
              onToggle={() => handleMenuToggle('Website')}
              subItems={[
                { label: 'Menu', to: '/menus' },
                { label: 'Giao diện trang chủ', to: '/home-components' },
              ]}
            />
            <SidebarItem 
              icon={Settings} 
              label="Cài đặt" 
              to="/settings" 
              active={isActive('/settings')} 
              isCollapsed={isSidebarCollapsed}
              isExpanded={false}
              onToggle={() => {}}
            />
          </div>
        </div>

        {/* Sidebar Footer / Toggle */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
           {/* Collapse Button (Desktop Only) */}
           <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="hidden lg:flex items-center justify-center w-full h-9 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-accent hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            title={isSidebarCollapsed ? "Mở rộng" : "Thu gọn"}
           >
              {isSidebarCollapsed ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}
           </button>

          <div className={cn("flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer", isSidebarCollapsed ? "justify-center" : "")}>
            <div className="relative">
               <img src="https://picsum.photos/100/100?random=999" alt="User" className="w-9 h-9 rounded-full ring-2 ring-white dark:ring-slate-700" />
               <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white dark:border-slate-800"></div>
            </div>
            
            {!isSidebarCollapsed && (
              <div className="flex-1 overflow-hidden">
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">Admin User</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">admin@vietadmin.com</div>
              </div>
            )}
            {!isSidebarCollapsed && <LogOut size={16} className="text-slate-400 hover:text-red-500" />}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300">
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 flex items-center justify-between px-4 lg:px-8 transition-colors">
          <div className="flex items-center gap-4">
            <button className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 rounded-md" onClick={() => setMobileMenuOpen(true)}>
              <MenuIcon size={24} />
            </button>
            <nav className="hidden md:flex items-center text-sm text-slate-500 dark:text-slate-400">
              <Link to="/dashboard" className="hover:text-accent transition-colors">Home</Link>
              {path.split('/').filter(Boolean).map((segment, index, array) => {
                 if (segment === 'dashboard' && index === 0) return null;
                 const to = `/${array.slice(0, index + 1).join('/')}`;
                 const isLast = index === array.length - 1;
                 return (
                   <React.Fragment key={to}>
                     <ChevronRight size={14} className="mx-2 text-slate-300" />
                     <Link 
                       to={to} 
                       className={cn(
                         "capitalize hover:text-accent transition-colors",
                         isLast ? "font-medium text-slate-900 dark:text-slate-100" : ""
                       )}
                     >
                       {segment.replace(/-/g, ' ')}
                     </Link>
                   </React.Fragment>
                 )
              })}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden md:block group">
              <SearchIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-accent transition-colors" />
              <input 
                type="text" 
                placeholder="Tìm kiếm..." 
                className="pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800 dark:text-slate-200 border border-transparent focus:border-accent/50 rounded-full text-sm w-64 focus:ring-4 focus:ring-accent/10 outline-none transition-all"
              />
            </div>
            
            <button 
              onClick={toggleTheme}
              className="p-2.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 rounded-full transition-colors focus:outline-none"
              title={isDarkMode ? "Chế độ sáng" : "Chế độ tối"}
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 overflow-x-hidden w-full max-w-[1600px] mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
