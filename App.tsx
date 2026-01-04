

import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate, Link, useNavigate, useParams } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { 
  Button, Card, CardHeader, CardTitle, CardContent, Input, Label, Badge, 
  Table, TableHeader, TableRow, TableHead, TableBody, TableCell, cn
} from './components/ui';
import { toast } from 'sonner';
import { 
  mockPosts, mockProducts, mockCustomers, mockUsers, mockRoles, mockImages, 
  mockCategories, mockPostCategories, mockComments, mockMenus, mockHomeComponents, mockOrders, mockMenuItems
} from './mockData';
import { MenuItem, HomeComponent } from './types';
import { 
  Plus, Trash2, Edit, Save, Upload, MoreHorizontal, ArrowUpDown, 
  MessageSquare, Check, X as XIcon, AlertCircle, FileText, ExternalLink,
  ShoppingBag, User as UserIcon, MapPin, Package, Tag, Layers, Shield, Lock, Eye,
  ArrowUp, ArrowDown, GripVertical, ChevronRight, CornerDownRight, ToggleLeft, ToggleRight, LayoutTemplate,
  Image as ImageIcon, HelpCircle, Phone, Briefcase, Star, Award, Grid, MousePointerClick, Users, Search,
  Layout as LayoutIcon, AlignCenter, AlignLeft, AlignRight, Maximize, SlidersHorizontal, ChevronDown as ChevronDownIcon,
  Calendar, Hash, Mail, Monitor, Tablet, Smartphone, ChevronLeft, Globe, Heart, ShoppingCart, User, Settings
} from 'lucide-react';
import { LexicalEditor } from './components/LexicalEditor';

// --- REUSABLE TABLE UTILITIES ---

// Column Toggle Dropdown Component
const ColumnToggle = ({ columns, visibleColumns, onToggle }: {
  columns: { key: string; label: string; required?: boolean }[];
  visibleColumns: string[];
  onToggle: (key: string) => void;
}) => {
  const [open, setOpen] = useState(false);
  
  return (
    <div className="relative">
      <Button variant="outline" size="sm" className="gap-2 h-9" onClick={() => setOpen(!open)}>
        <SlidersHorizontal size={14} />
        Cột hiển thị
        <ChevronDownIcon size={14} />
      </Button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg z-50 py-2">
            <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Chọn cột hiển thị</div>
            {columns.map(col => (
              <label key={col.key} className={cn(
                "flex items-center gap-3 px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer",
                col.required && "opacity-50 cursor-not-allowed"
              )}>
                <input
                  type="checkbox"
                  checked={visibleColumns.includes(col.key)}
                  onChange={() => !col.required && onToggle(col.key)}
                  disabled={col.required}
                  className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-accent focus:ring-accent"
                />
                <span className="text-sm text-slate-700 dark:text-slate-300">{col.label}</span>
                {col.required && <span className="text-xs text-slate-400 ml-auto">Bắt buộc</span>}
              </label>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// Sortable Table Header Component
const SortableHeader = ({ label, sortKey, sortConfig, onSort, className }: {
  label: string;
  sortKey: string;
  sortConfig: { key: string | null; direction: 'asc' | 'desc' };
  onSort: (key: string) => void;
  className?: string;
}) => (
  <TableHead
    className={cn("cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors select-none", className)}
    onClick={() => onSort(sortKey)}
  >
    <div className="flex items-center">
      {label}
      <ArrowUpDown size={14} className={cn("ml-2", sortConfig.key === sortKey ? "text-slate-900 dark:text-slate-100" : "text-slate-300 dark:text-slate-600")} />
    </div>
  </TableHead>
);

// Generic sort function
const useSortableData = <T,>(items: T[], config: { key: string | null; direction: 'asc' | 'desc' }) => {
  return React.useMemo(() => {
    const sortableItems = [...items];
    if (config.key) {
      sortableItems.sort((a: any, b: any) => {
        const aVal = a[config.key!];
        const bVal = b[config.key!];
        if (aVal < bVal) return config.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return config.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return sortableItems;
  }, [items, config]);
};

// Bulk Action Bar Component
const BulkActionBar = ({ selectedCount, onDelete, onClearSelection }: {
  selectedCount: number;
  onDelete: () => void;
  onClearSelection: () => void;
}) => {
  if (selectedCount === 0) return null;
  
  return (
    <div className="bg-accent/10 border border-accent/20 rounded-lg p-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-accent">Đã chọn {selectedCount} mục</span>
        <button onClick={onClearSelection} className="text-xs text-slate-500 hover:text-slate-700 underline">
          Bỏ chọn
        </button>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="destructive" size="sm" className="gap-2 h-8" onClick={onDelete}>
          <Trash2 size={14} />
          Xóa ({selectedCount})
        </Button>
      </div>
    </div>
  );
};

// Checkbox for table row selection
const SelectCheckbox = ({ checked, onChange, indeterminate }: { 
  checked: boolean; 
  onChange: () => void;
  indeterminate?: boolean;
}) => {
  const ref = React.useRef<HTMLInputElement>(null);
  
  React.useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = indeterminate || false;
    }
  }, [indeterminate]);

  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      onChange={onChange}
      className="w-4 h-4 rounded border-slate-300 text-accent focus:ring-accent cursor-pointer"
    />
  );
};

// --- POST CATEGORIES MANAGEMENT ---
const PostCategoriesList = () => {
  const [categories, setCategories] = useState(mockPostCategories);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string | null; direction: 'asc' | 'desc' }>({ key: null, direction: 'asc' });
  const [visibleColumns, setVisibleColumns] = useState(['select', 'name', 'slug', 'count', 'actions']);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const columns = [
    { key: 'select', label: 'Chọn' },
    { key: 'name', label: 'Tên danh mục', required: true },
    { key: 'slug', label: 'Slug' },
    { key: 'count', label: 'Số bài viết' },
    { key: 'actions', label: 'Hành động', required: true }
  ];

  const handleSort = (key: string) => {
    setSortConfig(prev => ({ key, direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc' }));
  };

  const toggleColumn = (key: string) => {
    setVisibleColumns(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };

  const filteredData = React.useMemo(() => {
    let data = [...categories];
    if (searchTerm) {
      data = data.filter(cat => cat.name.toLowerCase().includes(searchTerm.toLowerCase()) || cat.slug.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    return data;
  }, [categories, searchTerm]);

  const sortedData = useSortableData(filteredData, sortConfig);

  const toggleSelectAll = () => {
    if (selectedIds.length === sortedData.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(sortedData.map(item => item.id));
    }
  };

  const toggleSelectItem = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleDelete = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa danh mục này?')) {
      setCategories(prev => prev.filter(c => c.id !== id));
      toast.success('Đã xóa danh mục thành công');
    }
  };

  const handleBulkDelete = () => {
    if (confirm(`Xóa ${selectedIds.length} danh mục đã chọn?`)) {
      setCategories(prev => prev.filter(c => !selectedIds.includes(c.id)));
      setSelectedIds([]);
      toast.success(`Đã xóa ${selectedIds.length} danh mục`);
    }
  };

  const openFrontend = (slug: string) => {
    window.open(`https://example.com/category/${slug}`, '_blank');
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Danh mục bài viết</h1>
           <p className="text-sm text-slate-500 dark:text-slate-400">Quản lý phân loại nội dung cho website</p>
        </div>
        <Link to="/post-categories/create"><Button className="gap-2"><Plus size={16}/> Thêm danh mục</Button></Link>
      </div>

      <BulkActionBar selectedCount={selectedIds.length} onDelete={handleBulkDelete} onClearSelection={() => setSelectedIds([])} />
      
      <Card>
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex gap-4 flex-1">
            <div className="relative max-w-xs flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input placeholder="Tìm kiếm danh mục..." className="pl-9" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
          </div>
          <ColumnToggle columns={columns} visibleColumns={visibleColumns} onToggle={toggleColumn} />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              {visibleColumns.includes('select') && (
                <TableHead className="w-[40px]">
                  <SelectCheckbox checked={selectedIds.length === sortedData.length && sortedData.length > 0} onChange={toggleSelectAll} indeterminate={selectedIds.length > 0 && selectedIds.length < sortedData.length} />
                </TableHead>
              )}
              {visibleColumns.includes('name') && <SortableHeader label="Tên danh mục" sortKey="name" sortConfig={sortConfig} onSort={handleSort} />}
              {visibleColumns.includes('slug') && <SortableHeader label="Slug" sortKey="slug" sortConfig={sortConfig} onSort={handleSort} />}
              {visibleColumns.includes('count') && <SortableHeader label="Số bài viết" sortKey="count" sortConfig={sortConfig} onSort={handleSort} className="text-center" />}
              {visibleColumns.includes('actions') && <TableHead className="text-right">Hành động</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedData.map(cat => (
              <TableRow key={cat.id} className={selectedIds.includes(cat.id) ? 'bg-accent/5' : ''}>
                {visibleColumns.includes('select') && (
                  <TableCell><SelectCheckbox checked={selectedIds.includes(cat.id)} onChange={() => toggleSelectItem(cat.id)} /></TableCell>
                )}
                {visibleColumns.includes('name') && <TableCell className="font-medium">{cat.name}</TableCell>}
                {visibleColumns.includes('slug') && <TableCell className="text-slate-500 font-mono text-sm">{cat.slug}</TableCell>}
                {visibleColumns.includes('count') && <TableCell className="text-center"><Badge variant="secondary">{cat.count}</Badge></TableCell>}
                {visibleColumns.includes('actions') && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                       <Button variant="ghost" size="icon" className="text-blue-600 hover:text-blue-700" title="Xem trên web" onClick={() => openFrontend(cat.slug)}><ExternalLink size={16}/></Button>
                      <Link to={`/post-categories/${cat.id}/edit`}><Button variant="ghost" size="icon"><Edit size={16}/></Button></Link>
                      <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600" onClick={() => handleDelete(cat.id)}><Trash2 size={16}/></Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
            {sortedData.length === 0 && (
              <TableRow>
                <TableCell colSpan={visibleColumns.length} className="text-center py-8 text-slate-500">
                  {searchTerm ? 'Không tìm thấy kết quả phù hợp' : 'Chưa có danh mục nào'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {sortedData.length > 0 && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-500">
            Hiển thị {sortedData.length} / {categories.length} danh mục
          </div>
        )}
      </Card>
    </div>
  );
};

const PostCategoryForm = ({ isEdit = false }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const currentCategory = isEdit ? mockPostCategories.find(c => c.id === id) : null;
  
  const [activeTab, setActiveTab] = useState('info'); // info | posts
  const [name, setName] = useState(currentCategory?.name || '');
  const [slug, setSlug] = useState(currentCategory?.slug || '');

  // Relationship Manager: Filter posts belonging to this category
  const relatedPosts = isEdit && currentCategory 
    ? mockPosts.filter(p => p.category === currentCategory.name)
    : [];

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setName(val);
    if (!isEdit) {
      const generatedSlug = val.toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[đĐ]/g, "d")
        .replace(/[^a-z0-9\s]/g, '')
        .replace(/\s+/g, '-');
      setSlug(generatedSlug);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Saving category:", { name, slug }); 
    toast.success(isEdit ? "Đã cập nhật danh mục" : "Đã tạo danh mục mới");
    navigate('/post-categories');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{isEdit ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}</h1>
          <Link to="/post-categories" className="text-sm text-blue-600 hover:underline">Quay lại danh sách</Link>
        </div>
        {isEdit && (
          <Button variant="outline" className="gap-2" onClick={() => window.open(`https://example.com/category/${slug}`, '_blank')}>
            <ExternalLink size={16}/> Xem trên web
          </Button>
        )}
      </div>

      {isEdit && (
        <div className="flex border-b border-slate-200">
          <button
            onClick={() => setActiveTab('info')}
            className={cn(
              "px-6 py-3 text-sm font-medium border-b-2 transition-colors",
              activeTab === 'info' ? "border-accent text-accent" : "border-transparent text-slate-500 hover:text-slate-700"
            )}
          >
            Thông tin chung
          </button>
          <button
            onClick={() => setActiveTab('posts')}
            className={cn(
              "px-6 py-3 text-sm font-medium border-b-2 transition-colors",
              activeTab === 'posts' ? "border-accent text-accent" : "border-transparent text-slate-500 hover:text-slate-700"
            )}
          >
            Bài viết thuộc danh mục <Badge variant="secondary" className="ml-1">{relatedPosts.length}</Badge>
          </button>
        </div>
      )}

      {activeTab === 'info' ? (
        <Card className="max-w-md mx-auto md:mx-0">
          <form onSubmit={handleSubmit}>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-2">
                <Label>Tên danh mục <span className="text-red-500">*</span></Label>
                <Input value={name} onChange={handleNameChange} required placeholder="Ví dụ: Công nghệ, Đời sống..." autoFocus />
              </div>
            </CardContent>
            
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 rounded-b-lg flex justify-end gap-3">
               <Button type="button" variant="ghost" onClick={() => navigate('/post-categories')}>Hủy bỏ</Button>
               <Button type="submit" className="bg-accent">{isEdit ? 'Lưu thay đổi' : 'Tạo danh mục'}</Button>
            </div>
          </form>
        </Card>
      ) : (
        /* Relationship Manager Tab */
        <Card>
          <Table>
            <TableHeader>
               <TableRow>
                 <TableHead>Hình ảnh</TableHead>
                 <TableHead>Tiêu đề bài viết</TableHead>
                 <TableHead>Ngày tạo</TableHead>
                 <TableHead className="text-right">Hành động</TableHead>
               </TableRow>
            </TableHeader>
            <TableBody>
              {relatedPosts.map(post => (
                <TableRow key={post.id}>
                  <TableCell><img src={post.thumbnail} className="w-10 h-8 object-cover rounded" alt="" /></TableCell>
                  <TableCell className="font-medium">{post.title}</TableCell>
                  <TableCell className="text-slate-500 text-xs">{new Date(post.created).toLocaleDateString('vi-VN')}</TableCell>
                  <TableCell className="text-right">
                     <Link to={`/posts/${post.id}/edit`}>
                        <Button variant="ghost" size="sm" className="h-8">Sửa</Button>
                     </Link>
                  </TableCell>
                </TableRow>
              ))}
              {relatedPosts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-slate-500">
                    Chưa có bài viết nào trong danh mục này.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
};

// --- PRODUCT CATEGORIES MANAGEMENT ---
const ProductCategoriesList = () => {
  const [categories, setCategories] = useState(mockCategories);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string | null; direction: 'asc' | 'desc' }>({ key: null, direction: 'asc' });
  const [visibleColumns, setVisibleColumns] = useState(['select', 'name', 'slug', 'count', 'actions']);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const columns = [
    { key: 'select', label: 'Chọn' },
    { key: 'name', label: 'Tên danh mục', required: true },
    { key: 'slug', label: 'Slug' },
    { key: 'count', label: 'Số sản phẩm' },
    { key: 'actions', label: 'Hành động', required: true }
  ];

  const handleSort = (key: string) => {
    setSortConfig(prev => ({ key, direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc' }));
  };

  const toggleColumn = (key: string) => {
    setVisibleColumns(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };

  const filteredData = React.useMemo(() => {
    let data = [...categories];
    if (searchTerm) {
      data = data.filter(cat => cat.name.toLowerCase().includes(searchTerm.toLowerCase()) || cat.slug.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    return data;
  }, [categories, searchTerm]);

  const sortedData = useSortableData(filteredData, sortConfig);

  const toggleSelectAll = () => setSelectedIds(selectedIds.length === sortedData.length ? [] : sortedData.map(item => item.id));
  const toggleSelectItem = (id: string) => setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  const handleDelete = (id: string) => {
    if (confirm('Xóa danh mục này?')) {
      setCategories(prev => prev.filter(c => c.id !== id));
      toast.success('Đã xóa danh mục');
    }
  };

  const handleBulkDelete = () => {
    if (confirm(`Xóa ${selectedIds.length} danh mục đã chọn?`)) {
      setCategories(prev => prev.filter(c => !selectedIds.includes(c.id)));
      setSelectedIds([]);
      toast.success(`Đã xóa ${selectedIds.length} danh mục`);
    }
  };

  const openFrontend = (slug: string) => {
    window.open(`https://example.com/shop/category/${slug}`, '_blank');
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Danh mục sản phẩm</h1>
           <p className="text-sm text-slate-500">Tổ chức cây thư mục cho cửa hàng</p>
        </div>
        <Link to="/categories/create"><Button className="gap-2"><Plus size={16}/> Thêm danh mục</Button></Link>
      </div>

      <BulkActionBar selectedCount={selectedIds.length} onDelete={handleBulkDelete} onClearSelection={() => setSelectedIds([])} />
      
      <Card>
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative max-w-xs flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input placeholder="Tìm kiếm danh mục..." className="pl-9" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <ColumnToggle columns={columns} visibleColumns={visibleColumns} onToggle={toggleColumn} />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              {visibleColumns.includes('select') && <TableHead className="w-[40px]"><SelectCheckbox checked={selectedIds.length === sortedData.length && sortedData.length > 0} onChange={toggleSelectAll} indeterminate={selectedIds.length > 0 && selectedIds.length < sortedData.length} /></TableHead>}
              {visibleColumns.includes('name') && <SortableHeader label="Tên danh mục" sortKey="name" sortConfig={sortConfig} onSort={handleSort} />}
              {visibleColumns.includes('slug') && <SortableHeader label="Slug" sortKey="slug" sortConfig={sortConfig} onSort={handleSort} />}
              {visibleColumns.includes('count') && <SortableHeader label="Số sản phẩm" sortKey="count" sortConfig={sortConfig} onSort={handleSort} className="text-center" />}
              {visibleColumns.includes('actions') && <TableHead className="text-right">Hành động</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedData.map(cat => (
              <TableRow key={cat.id} className={selectedIds.includes(cat.id) ? 'bg-accent/5' : ''}>
                {visibleColumns.includes('select') && <TableCell><SelectCheckbox checked={selectedIds.includes(cat.id)} onChange={() => toggleSelectItem(cat.id)} /></TableCell>}
                {visibleColumns.includes('name') && <TableCell className="font-medium">{cat.name}</TableCell>}
                {visibleColumns.includes('slug') && <TableCell className="text-slate-500 font-mono text-sm">{cat.slug}</TableCell>}
                {visibleColumns.includes('count') && <TableCell className="text-center"><Badge variant="secondary">{cat.count}</Badge></TableCell>}
                {visibleColumns.includes('actions') && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                       <Button variant="ghost" size="icon" className="text-blue-600 hover:text-blue-700" title="Xem trên web" onClick={() => openFrontend(cat.slug)}><ExternalLink size={16}/></Button>
                      <Link to={`/categories/${cat.id}/edit`}><Button variant="ghost" size="icon"><Edit size={16}/></Button></Link>
                      <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600" onClick={() => handleDelete(cat.id)}><Trash2 size={16}/></Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
            {sortedData.length === 0 && (
              <TableRow>
                <TableCell colSpan={visibleColumns.length} className="text-center py-8 text-slate-500">
                  {searchTerm ? 'Không tìm thấy kết quả phù hợp' : 'Chưa có danh mục nào'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {sortedData.length > 0 && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-500">
            Hiển thị {sortedData.length} / {categories.length} danh mục
          </div>
        )}
      </Card>
    </div>
  );
};

const ProductCategoryForm = ({ isEdit = false }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const currentCategory = isEdit ? mockCategories.find(c => c.id === id) : null;
  
  const [activeTab, setActiveTab] = useState('info'); // info | products
  const [name, setName] = useState(currentCategory?.name || '');
  const [parent, setParent] = useState(currentCategory?.parent || '');
  const [slug, setSlug] = useState(currentCategory?.slug || '');

  // Relationship Manager: Filter products belonging to this category
  const relatedProducts = isEdit && currentCategory
    ? mockProducts.filter(p => p.category === currentCategory.name)
    : [];

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setName(val);
    if (!isEdit) {
       const generatedSlug = val.toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[đĐ]/g, "d")
        .replace(/[^a-z0-9\s]/g, '')
        .replace(/\s+/g, '-');
      setSlug(generatedSlug);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Saving product category:", { name, slug, parent }); 
    toast.success(isEdit ? "Đã cập nhật danh mục" : "Đã tạo danh mục mới");
    navigate('/categories');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{isEdit ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}</h1>
           <Link to="/categories" className="text-sm text-blue-600 hover:underline">Quay lại danh sách</Link>
        </div>
         {isEdit && (
          <Button variant="outline" className="gap-2" onClick={() => window.open(`https://example.com/shop/category/${slug}`, '_blank')}>
            <ExternalLink size={16}/> Xem trên web
          </Button>
        )}
      </div>

       {isEdit && (
        <div className="flex border-b border-slate-200">
          <button
            onClick={() => setActiveTab('info')}
            className={cn(
              "px-6 py-3 text-sm font-medium border-b-2 transition-colors",
              activeTab === 'info' ? "border-accent text-accent" : "border-transparent text-slate-500 hover:text-slate-700"
            )}
          >
            Thông tin chung
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={cn(
              "px-6 py-3 text-sm font-medium border-b-2 transition-colors",
              activeTab === 'products' ? "border-accent text-accent" : "border-transparent text-slate-500 hover:text-slate-700"
            )}
          >
            Sản phẩm thuộc danh mục <Badge variant="secondary" className="ml-1">{relatedProducts.length}</Badge>
          </button>
        </div>
      )}

      {activeTab === 'info' ? (
        <Card className="max-w-md mx-auto md:mx-0">
          <form onSubmit={handleSubmit}>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-2">
                <Label>Tên danh mục <span className="text-red-500">*</span></Label>
                <Input value={name} onChange={handleNameChange} required placeholder="Ví dụ: Điện thoại, Áo sơ mi..." autoFocus />
              </div>
              
              <div className="space-y-2">
                <Label>Danh mục cha</Label>
                <select 
                  value={parent}
                  onChange={(e) => setParent(e.target.value)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">-- Không có (Danh mục gốc) --</option>
                  {mockCategories.filter(c => c.id !== id).map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </CardContent>
            
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 rounded-b-lg flex justify-end gap-3">
              <Button type="button" variant="ghost" onClick={() => navigate('/categories')}>Hủy bỏ</Button>
              <Button type="submit" className="bg-accent">{isEdit ? 'Lưu thay đổi' : 'Tạo danh mục'}</Button>
            </div>
          </form>
        </Card>
      ) : (
         /* Relationship Manager Tab for Products */
        <Card>
          <Table>
            <TableHeader>
               <TableRow>
                 <TableHead>Hình ảnh</TableHead>
                 <TableHead>Tên sản phẩm</TableHead>
                 <TableHead>Giá bán</TableHead>
                 <TableHead>Kho</TableHead>
                 <TableHead className="text-right">Hành động</TableHead>
               </TableRow>
            </TableHeader>
            <TableBody>
              {relatedProducts.map(prod => (
                <TableRow key={prod.id}>
                  <TableCell><img src={prod.image} className="w-10 h-10 object-cover rounded bg-slate-100" alt="" /></TableCell>
                  <TableCell className="font-medium">{prod.name}</TableCell>
                  <TableCell>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(prod.price)}</TableCell>
                  <TableCell>{prod.stock}</TableCell>
                  <TableCell className="text-right">
                     <Link to={`/products/${prod.id}/edit`}>
                        <Button variant="ghost" size="sm" className="h-8">Sửa</Button>
                     </Link>
                  </TableCell>
                </TableRow>
              ))}
              {relatedProducts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-slate-500">
                    Chưa có sản phẩm nào trong danh mục này.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
};

// --- COMMENTS MANAGEMENT (SIMPLIFIED - KISS) ---
const CommentsList = () => {
  const [comments, setComments] = useState(mockComments);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const toggleSelectAll = () => setSelectedIds(selectedIds.length === comments.length ? [] : comments.map(c => c.id));
  const toggleSelectItem = (id: string) => setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  const handleDelete = (id: string) => {
    if(confirm('Xóa vĩnh viễn bình luận này?')) {
       setComments(prev => prev.filter(c => c.id !== id));
       toast.success('Đã xóa bình luận');
    }
  };

  const handleBulkDelete = () => {
    if (confirm(`Xóa ${selectedIds.length} bình luận đã chọn?`)) {
      setComments(prev => prev.filter(c => !selectedIds.includes(c.id)));
      setSelectedIds([]);
      toast.success(`Đã xóa ${selectedIds.length} bình luận`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Quản lý bình luận</h1>
           <p className="text-sm text-slate-500">Xem danh sách bình luận mới nhất</p>
        </div>
      </div>

      <BulkActionBar selectedCount={selectedIds.length} onDelete={handleBulkDelete} onClearSelection={() => setSelectedIds([])} />

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40px]"><SelectCheckbox checked={selectedIds.length === comments.length && comments.length > 0} onChange={toggleSelectAll} indeterminate={selectedIds.length > 0 && selectedIds.length < comments.length} /></TableHead>
              <TableHead className="w-[200px]">Người dùng</TableHead>
              <TableHead>Nội dung</TableHead>
              <TableHead className="w-[180px]">Bài viết / Sản phẩm</TableHead>
              <TableHead className="w-[120px]">Thời gian</TableHead>
              <TableHead className="text-right w-[80px]">Xóa</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {comments.map(comment => (
              <TableRow key={comment.id} className={selectedIds.includes(comment.id) ? 'bg-accent/5' : ''}>
                <TableCell><SelectCheckbox checked={selectedIds.includes(comment.id)} onChange={() => toggleSelectItem(comment.id)} /></TableCell>
                <TableCell>
                   <div className="font-medium">{comment.author}</div>
                   <div className="text-xs text-slate-400">IP: 192.168.1.1</div>
                </TableCell>
                <TableCell><p className="text-sm text-slate-700">{comment.content}</p></TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 truncate max-w-[180px]">
                    <FileText size={12} /> {comment.target}
                  </div>
                </TableCell>
                <TableCell className="text-xs text-slate-500">{new Date(comment.created).toLocaleString('vi-VN')}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600 hover:bg-red-50" title="Xóa" onClick={() => handleDelete(comment.id)}><Trash2 size={16}/></Button>
                </TableCell>
              </TableRow>
            ))}
            {comments.length === 0 && (
               <TableRow>
                 <TableCell colSpan={6} className="h-24 text-center text-slate-500">Không có bình luận nào.</TableCell>
               </TableRow>
            )}
          </TableBody>
        </Table>
        {comments.length > 0 && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-500">Hiển thị {comments.length} bình luận</div>
        )}
      </Card>
    </div>
  );
};


// --- POSTS PAGES ---
const PostsList = () => {
  const [posts, setPosts] = useState(mockPosts);
  const [sortConfig, setSortConfig] = useState<{ key: string | null; direction: 'asc' | 'desc' }>({ key: null, direction: 'asc' });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const filteredPosts = React.useMemo(() => {
    let data = [...posts];
    if (searchTerm) {
      data = data.filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    if (filterStatus) {
      data = data.filter(p => p.status === filterStatus);
    }
    return data;
  }, [posts, searchTerm, filterStatus]);

  const sortedPosts = useSortableData(filteredPosts, sortConfig);

  const handleSort = (key: string) => {
    setSortConfig(prev => ({ key, direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc' }));
  };

  const toggleSelectAll = () => setSelectedIds(selectedIds.length === sortedPosts.length ? [] : sortedPosts.map(p => p.id));
  const toggleSelectItem = (id: string) => setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  const handleDelete = (id: string) => {
    if (confirm('Xóa bài viết này?')) {
      setPosts(prev => prev.filter(p => p.id !== id));
      toast.success('Đã xóa bài viết');
    }
  };

  const handleBulkDelete = () => {
    if (confirm(`Xóa ${selectedIds.length} bài viết đã chọn?`)) {
      setPosts(prev => prev.filter(p => !selectedIds.includes(p.id)));
      setSelectedIds([]);
      toast.success(`Đã xóa ${selectedIds.length} bài viết`);
    }
  };

  const openFrontend = (id: string) => {
    window.open(`https://example.com/post/${id}`, '_blank');
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Quản lý bài viết</h1>
        <Link to="/posts/create"><Button className="gap-2"><Plus size={16}/> Thêm mới</Button></Link>
      </div>

      <BulkActionBar selectedCount={selectedIds.length} onDelete={handleBulkDelete} onClearSelection={() => setSelectedIds([])} />

      <Card>
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-4">
          <div className="relative max-w-xs flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input placeholder="Tìm kiếm bài viết..." className="pl-9" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <select className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">Tất cả trạng thái</option>
            <option value="Published">Đã xuất bản</option>
            <option value="Draft">Bản nháp</option>
            <option value="Archived">Lưu trữ</option>
          </select>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40px]"><SelectCheckbox checked={selectedIds.length === sortedPosts.length && sortedPosts.length > 0} onChange={toggleSelectAll} indeterminate={selectedIds.length > 0 && selectedIds.length < sortedPosts.length} /></TableHead>
              <TableHead className="w-[80px]">Thumbnail</TableHead>
              <SortableHeader label="Tiêu đề" sortKey="title" sortConfig={sortConfig} onSort={handleSort} />
              <SortableHeader label="Danh mục" sortKey="category" sortConfig={sortConfig} onSort={handleSort} />
              <SortableHeader label="Trạng thái" sortKey="status" sortConfig={sortConfig} onSort={handleSort} />
              <TableHead className="text-right">Hành động</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedPosts.map(post => (
              <TableRow key={post.id} className={selectedIds.includes(post.id) ? 'bg-accent/5' : ''}>
                <TableCell><SelectCheckbox checked={selectedIds.includes(post.id)} onChange={() => toggleSelectItem(post.id)} /></TableCell>
                <TableCell><img src={post.thumbnail} className="w-12 h-8 object-cover rounded" alt="" /></TableCell>
                <TableCell className="font-medium max-w-[300px] truncate">{post.title}</TableCell>
                <TableCell>{post.category}</TableCell>
                <TableCell>
                  <Badge variant={post.status === 'Published' ? 'success' : 'secondary'}>
                    {post.status === 'Published' ? 'Đã xuất bản' : post.status === 'Draft' ? 'Bản nháp' : 'Lưu trữ'}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon" className="text-blue-600 hover:text-blue-700" title="Xem bài viết" onClick={() => openFrontend(post.id)}><ExternalLink size={16}/></Button>
                    <Link to={`/posts/${post.id}/edit`}><Button variant="ghost" size="icon"><Edit size={16}/></Button></Link>
                    <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600" onClick={() => handleDelete(post.id)}><Trash2 size={16}/></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {sortedPosts.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                  {searchTerm || filterStatus ? 'Không tìm thấy kết quả phù hợp' : 'Chưa có bài viết nào'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {sortedPosts.length > 0 && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-500">Hiển thị {sortedPosts.length} / {posts.length} bài viết</div>
        )}
      </Card>
    </div>
  );
};

const PostForm = ({ isEdit = false }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const currentPost = isEdit ? mockPosts.find(p => p.id === id) : null;
  const [content, setContent] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(isEdit ? "Cập nhật bài viết thành công" : "Tạo bài viết mới thành công");
    navigate('/posts');
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-20">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{isEdit ? 'Chỉnh sửa bài viết' : 'Thêm bài viết mới'}</h1>
           <div className="text-sm text-slate-500 mt-1">{isEdit ? 'Cập nhật nội dung bài viết hiện có' : 'Tạo nội dung mới cho website'}</div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-2">
                <Label>Tiêu đề</Label>
                <Input defaultValue={currentPost?.title || ''} required />
              </div>
              
              <div className="space-y-2">
                <Label>Nội dung</Label>
                <LexicalEditor initialContent={content} onChange={setContent} />
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Xuất bản</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Trạng thái</Label>
                <select className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm" defaultValue={currentPost?.status || 'Draft'}>
                  <option value="Published">Đã xuất bản</option>
                  <option value="Draft">Bản nháp</option>
                  <option value="Archived">Lưu trữ</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Danh mục</Label>
                <select className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm" defaultValue={currentPost?.category || ''}>
                  {mockPostCategories.map(cat => (
                     <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader><CardTitle className="text-base">Ảnh đại diện</CardTitle></CardHeader>
            <CardContent>
              {currentPost?.thumbnail ? (
                <div className="relative">
                  <img src={currentPost.thumbnail} alt="" className="w-full h-40 object-cover rounded-lg" />
                  <Button variant="destructive" size="icon" className="absolute top-2 right-2 h-8 w-8"><Trash2 size={14} /></Button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors">
                  <Upload size={24} className="text-slate-400 mb-2"/>
                  <span className="text-sm text-slate-500">Kéo thả hoặc click để tải lên</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 lg:left-[260px] right-0 p-4 bg-white dark:bg-slate-900 border-t border-slate-200 flex justify-between items-center z-10">
        <Button type="button" variant="ghost" onClick={() => navigate('/posts')}>Hủy bỏ</Button>
        <div className="flex gap-2">
          <Button type="button" variant="secondary">Lưu nháp</Button>
          <Button type="submit" className="bg-accent hover:bg-accent/90">Đăng bài</Button>
        </div>
      </div>
    </form>
  )
}

// --- PRODUCT PAGES ---
const ProductsList = () => {
  const [products, setProducts] = useState(mockProducts);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string | null; direction: 'asc' | 'desc' }>({ key: null, direction: 'asc' });
  const [visibleColumns, setVisibleColumns] = useState(['select', 'image', 'name', 'sku', 'price', 'stock', 'status', 'actions']);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const columns = [
    { key: 'select', label: 'Chọn' },
    { key: 'image', label: 'Ảnh' },
    { key: 'name', label: 'Tên sản phẩm', required: true },
    { key: 'sku', label: 'SKU' },
    { key: 'category', label: 'Danh mục' },
    { key: 'price', label: 'Giá bán' },
    { key: 'stock', label: 'Tồn kho' },
    { key: 'status', label: 'Trạng thái' },
    { key: 'actions', label: 'Hành động', required: true }
  ];

  const handleSort = (key: string) => {
    setSortConfig(prev => ({ key, direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc' }));
  };

  const toggleColumn = (key: string) => {
    setVisibleColumns(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };

  const filteredData = React.useMemo(() => {
    let data = [...products];
    if (searchTerm) {
      data = data.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    if (filterCategory) {
      data = data.filter(p => p.category === filterCategory);
    }
    if (filterStatus) {
      data = data.filter(p => p.status === filterStatus);
    }
    return data;
  }, [products, searchTerm, filterCategory, filterStatus]);

  const sortedData = useSortableData(filteredData, sortConfig);

  const toggleSelectAll = () => setSelectedIds(selectedIds.length === sortedData.length ? [] : sortedData.map(p => p.id));
  const toggleSelectItem = (id: string) => setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  const openFrontend = (id: string) => {
    window.open(`https://example.com/product/${id}`, '_blank');
  };

  const handleDelete = (id: string) => {
    if (confirm('Xóa sản phẩm này?')) {
      setProducts(prev => prev.filter(p => p.id !== id));
      toast.success('Đã xóa sản phẩm');
    }
  };

  const handleBulkDelete = () => {
    if (confirm(`Xóa ${selectedIds.length} sản phẩm đã chọn?`)) {
      setProducts(prev => prev.filter(p => !selectedIds.includes(p.id)));
      setSelectedIds([]);
      toast.success(`Đã xóa ${selectedIds.length} sản phẩm`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Sản phẩm</h1>
           <p className="text-sm text-slate-500 dark:text-slate-400">Quản lý kho hàng và thông tin sản phẩm</p>
        </div>
        <Link to="/products/create"><Button className="gap-2"><Plus size={16}/> Thêm sản phẩm</Button></Link>
      </div>

      <BulkActionBar selectedCount={selectedIds.length} onDelete={handleBulkDelete} onClearSelection={() => setSelectedIds([])} />

      <Card>
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex flex-wrap gap-3 flex-1">
            <div className="relative max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input placeholder="Tìm tên, SKU..." className="pl-9 w-48" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
            <select className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
              <option value="">Tất cả danh mục</option>
              {mockCategories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
            <select className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="">Tất cả trạng thái</option>
              <option value="Active">Đang bán</option>
              <option value="Draft">Bản nháp</option>
              <option value="Archived">Lưu trữ</option>
            </select>
          </div>
          <ColumnToggle columns={columns} visibleColumns={visibleColumns} onToggle={toggleColumn} />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              {visibleColumns.includes('select') && <TableHead className="w-[40px]"><SelectCheckbox checked={selectedIds.length === sortedData.length && sortedData.length > 0} onChange={toggleSelectAll} indeterminate={selectedIds.length > 0 && selectedIds.length < sortedData.length} /></TableHead>}
              {visibleColumns.includes('image') && <TableHead className="w-[60px]">Ảnh</TableHead>}
              {visibleColumns.includes('name') && <SortableHeader label="Tên sản phẩm" sortKey="name" sortConfig={sortConfig} onSort={handleSort} />}
              {visibleColumns.includes('sku') && <SortableHeader label="SKU" sortKey="sku" sortConfig={sortConfig} onSort={handleSort} />}
              {visibleColumns.includes('category') && <SortableHeader label="Danh mục" sortKey="category" sortConfig={sortConfig} onSort={handleSort} />}
              {visibleColumns.includes('price') && <SortableHeader label="Giá bán" sortKey="price" sortConfig={sortConfig} onSort={handleSort} />}
              {visibleColumns.includes('stock') && <SortableHeader label="Tồn kho" sortKey="stock" sortConfig={sortConfig} onSort={handleSort} />}
              {visibleColumns.includes('status') && <SortableHeader label="Trạng thái" sortKey="status" sortConfig={sortConfig} onSort={handleSort} />}
              {visibleColumns.includes('actions') && <TableHead className="text-right">Hành động</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedData.map(product => (
              <TableRow key={product.id} className={selectedIds.includes(product.id) ? 'bg-accent/5' : ''}>
                {visibleColumns.includes('select') && <TableCell><SelectCheckbox checked={selectedIds.includes(product.id)} onChange={() => toggleSelectItem(product.id)} /></TableCell>}
                {visibleColumns.includes('image') && <TableCell><img src={product.image} className="w-10 h-10 object-cover rounded bg-slate-100" alt="" /></TableCell>}
                {visibleColumns.includes('name') && <TableCell className="font-medium">{product.name}</TableCell>}
                {visibleColumns.includes('sku') && <TableCell className="font-mono text-xs text-slate-500">{product.sku}</TableCell>}
                {visibleColumns.includes('category') && <TableCell>{product.category}</TableCell>}
                {visibleColumns.includes('price') && <TableCell>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.price)}</TableCell>}
                {visibleColumns.includes('stock') && <TableCell className={product.stock < 10 ? 'text-red-500 font-medium' : ''}>{product.stock}</TableCell>}
                {visibleColumns.includes('status') && (
                  <TableCell>
                    <Badge variant={product.status === 'Active' ? 'success' : 'secondary'}>
                      {product.status === 'Active' ? 'Đang bán' : product.status === 'Draft' ? 'Bản nháp' : 'Lưu trữ'}
                    </Badge>
                  </TableCell>
                )}
                {visibleColumns.includes('actions') && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" className="text-blue-600 hover:text-blue-700" title="Xem trên web" onClick={() => openFrontend(product.id)}><ExternalLink size={16}/></Button>
                      <Link to={`/products/${product.id}/edit`}><Button variant="ghost" size="icon"><Edit size={16}/></Button></Link>
                      <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600" onClick={() => handleDelete(product.id)}><Trash2 size={16}/></Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
            {sortedData.length === 0 && (
              <TableRow>
                <TableCell colSpan={visibleColumns.length} className="text-center py-8 text-slate-500">
                  {searchTerm || filterCategory || filterStatus ? 'Không tìm thấy kết quả phù hợp' : 'Chưa có sản phẩm nào'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {sortedData.length > 0 && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-500">
            Hiển thị {sortedData.length} / {products.length} sản phẩm
          </div>
        )}
      </Card>
    </div>
  );
};

const ProductForm = ({ isEdit = false }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const currentProduct = isEdit ? mockProducts.find(p => p.id === id) : null;
  const [activeTab, setActiveTab] = useState('general');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(isEdit ? "Đã cập nhật sản phẩm" : "Đã tạo sản phẩm mới");
    navigate('/products');
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-20">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{isEdit ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}</h1>
           <div className="text-sm text-slate-500 mt-1">{isEdit ? `Cập nhật thông tin: ${currentProduct?.name}` : 'Tạo mới sản phẩm vào kho hàng'}</div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 border-b border-slate-200 sticky top-16 z-10 flex gap-6 px-4">
             {['general', 'pricing', 'images'].map(tab => (
               <button 
                 key={tab}
                 type="button"
                 onClick={() => setActiveTab(tab)}
                 className={cn(
                   "py-3 text-sm font-medium border-b-2 transition-colors capitalize",
                   activeTab === tab ? "border-accent text-accent" : "border-transparent text-slate-500 hover:text-slate-800"
                 )}
               >
                 {tab === 'general' ? 'Thông tin chung' : tab === 'pricing' ? 'Giá & Kho' : 'Hình ảnh'}
               </button>
             ))}
          </div>

          <div className="space-y-6">
             {activeTab === 'general' && (
                <Card>
                  <CardContent className="p-6 space-y-4">
                    <div className="space-y-2">
                      <Label>Tên sản phẩm</Label>
                      <Input defaultValue={currentProduct?.name} required />
                    </div>
                    <div className="space-y-2">
                      <Label>Mã SKU</Label>
                      <Input defaultValue={currentProduct?.sku} placeholder="VD: SKU-12345" />
                    </div>
                    <div className="space-y-2">
                      <Label>Mô tả chi tiết</Label>
                      <LexicalEditor initialContent={currentProduct?.description} />
                    </div>
                  </CardContent>
                </Card>
             )}

             {activeTab === 'pricing' && (
                <Card>
                  <CardContent className="p-6 space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                       <div className="space-y-2">
                          <Label>Giá bán (VNĐ)</Label>
                          <Input type="number" defaultValue={currentProduct?.price} required />
                       </div>
                       <div className="space-y-2">
                          <Label>Giá khuyến mãi (VNĐ)</Label>
                          <Input type="number" defaultValue={currentProduct?.salePrice} placeholder="Nhập 0 nếu không giảm" />
                       </div>
                       <div className="space-y-2">
                          <Label>Số lượng tồn kho</Label>
                          <Input type="number" defaultValue={currentProduct?.stock} />
                       </div>
                    </div>
                  </CardContent>
                </Card>
             )}

             {activeTab === 'images' && (
                <Card>
                   <CardContent className="p-6">
                      <div className="grid grid-cols-4 gap-4 mb-4">
                         {[1,2,3,4].map(i => (
                           <div key={i} className="aspect-square bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center relative group">
                              {i === 1 && currentProduct?.image ? (
                                <img src={currentProduct.image} className="w-full h-full object-cover rounded-lg" alt="" />
                              ) : (
                                <span className="text-xs text-slate-400">Ảnh {i}</span>
                              )}
                              {i === 1 && (
                                <div className="absolute top-1 right-1 bg-green-500 text-white text-[10px] px-1.5 py-0.5 rounded">Cover</div>
                              )}
                           </div>
                         ))}
                      </div>
                      <div className="border-2 border-dashed border-slate-200 rounded-lg p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors">
                        <Upload size={32} className="text-slate-400 mb-2"/>
                        <span className="text-sm font-medium text-slate-600">Tải ảnh lên</span>
                        <span className="text-xs text-slate-400 mt-1">PNG, JPG tối đa 5MB</span>
                     </div>
                   </CardContent>
                </Card>
             )}
          </div>
        </div>
        
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Phân loại</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Trạng thái</Label>
                <select className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
                  <option value="Active">Đang bán</option>
                  <option value="Draft">Bản nháp</option>
                  <option value="Archived">Ngừng kinh doanh</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Danh mục sản phẩm</Label>
                <select className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
                  {mockCategories.map(cat => (
                     <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                 <Label>Tags</Label>
                 <Input placeholder="Nhập tag và nhấn Enter" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 lg:left-[260px] right-0 p-4 bg-white dark:bg-slate-900 border-t border-slate-200 flex justify-between items-center z-10">
        <Button type="button" variant="ghost" onClick={() => navigate('/products')}>Hủy bỏ</Button>
        <div className="flex gap-2">
          <Button type="submit" className="bg-accent hover:bg-accent/90">{isEdit ? 'Lưu thay đổi' : 'Tạo sản phẩm'}</Button>
        </div>
      </div>
    </form>
  )
}

// --- CUSTOMERS MANAGEMENT ---
const CustomersList = () => {
  const [customers, setCustomers] = useState(mockCustomers);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string | null; direction: 'asc' | 'desc' }>({ key: null, direction: 'asc' });
  const [visibleColumns, setVisibleColumns] = useState(['select', 'customer', 'contact', 'orders', 'totalSpent', 'status', 'actions']);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const columns = [
    { key: 'select', label: 'Chọn' },
    { key: 'customer', label: 'Khách hàng', required: true },
    { key: 'contact', label: 'Liên hệ' },
    { key: 'orders', label: 'Đơn hàng' },
    { key: 'totalSpent', label: 'Tổng chi tiêu' },
    { key: 'joined', label: 'Ngày tham gia' },
    { key: 'status', label: 'Trạng thái' },
    { key: 'actions', label: 'Hành động', required: true }
  ];

  const handleSort = (key: string) => {
    setSortConfig(prev => ({ key, direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc' }));
  };

  const toggleColumn = (key: string) => {
    setVisibleColumns(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };

  const filteredData = React.useMemo(() => {
    let data = [...customers];
    if (searchTerm) {
      data = data.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.email.toLowerCase().includes(searchTerm.toLowerCase()) || c.phone.includes(searchTerm));
    }
    if (filterStatus) {
      data = data.filter(c => c.status === filterStatus);
    }
    return data;
  }, [customers, searchTerm, filterStatus]);

  const sortedData = useSortableData(filteredData, sortConfig);

  const toggleSelectAll = () => setSelectedIds(selectedIds.length === sortedData.length ? [] : sortedData.map(c => c.id));
  const toggleSelectItem = (id: string) => setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  const handleDelete = (id: string) => {
    if (confirm('Xóa khách hàng này?')) {
      setCustomers(prev => prev.filter(c => c.id !== id));
      toast.success('Đã xóa khách hàng');
    }
  };

  const handleBulkDelete = () => {
    if (confirm(`Xóa ${selectedIds.length} khách hàng đã chọn?`)) {
      setCustomers(prev => prev.filter(c => !selectedIds.includes(c.id)));
      setSelectedIds([]);
      toast.success(`Đã xóa ${selectedIds.length} khách hàng`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
         <div>
           <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Khách hàng</h1>
           <p className="text-sm text-slate-500">Danh sách người dùng và lịch sử mua hàng</p>
         </div>
         <Link to="/customers/create"><Button className="gap-2"><Plus size={16}/> Thêm mới</Button></Link>
      </div>

      <BulkActionBar selectedCount={selectedIds.length} onDelete={handleBulkDelete} onClearSelection={() => setSelectedIds([])} />

      <Card>
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex flex-wrap gap-3 flex-1">
            <div className="relative max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input placeholder="Tìm tên, email, SĐT..." className="pl-9 w-56" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
            <select className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="">Tất cả trạng thái</option>
              <option value="Active">Hoạt động</option>
              <option value="Inactive">Đã khóa</option>
            </select>
          </div>
          <ColumnToggle columns={columns} visibleColumns={visibleColumns} onToggle={toggleColumn} />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              {visibleColumns.includes('select') && <TableHead className="w-[40px]"><SelectCheckbox checked={selectedIds.length === sortedData.length && sortedData.length > 0} onChange={toggleSelectAll} indeterminate={selectedIds.length > 0 && selectedIds.length < sortedData.length} /></TableHead>}
              {visibleColumns.includes('customer') && <SortableHeader label="Khách hàng" sortKey="name" sortConfig={sortConfig} onSort={handleSort} />}
              {visibleColumns.includes('contact') && <TableHead>Liên hệ</TableHead>}
              {visibleColumns.includes('orders') && <SortableHeader label="Đơn hàng" sortKey="ordersCount" sortConfig={sortConfig} onSort={handleSort} className="text-center" />}
              {visibleColumns.includes('totalSpent') && <SortableHeader label="Tổng chi tiêu" sortKey="totalSpent" sortConfig={sortConfig} onSort={handleSort} className="text-right" />}
              {visibleColumns.includes('joined') && <SortableHeader label="Ngày tham gia" sortKey="joined" sortConfig={sortConfig} onSort={handleSort} />}
              {visibleColumns.includes('status') && <SortableHeader label="Trạng thái" sortKey="status" sortConfig={sortConfig} onSort={handleSort} className="text-center" />}
              {visibleColumns.includes('actions') && <TableHead className="text-right">Hành động</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedData.map(cus => (
               <TableRow key={cus.id} className={selectedIds.includes(cus.id) ? 'bg-accent/5' : ''}>
                  {visibleColumns.includes('select') && <TableCell><SelectCheckbox checked={selectedIds.includes(cus.id)} onChange={() => toggleSelectItem(cus.id)} /></TableCell>}
                  {visibleColumns.includes('customer') && (
                    <TableCell>
                       <div className="flex items-center gap-3">
                          <img src={cus.avatar} className="w-9 h-9 rounded-full object-cover" alt="" />
                          <div className="font-medium">{cus.name}</div>
                       </div>
                    </TableCell>
                  )}
                  {visibleColumns.includes('contact') && (
                    <TableCell>
                       <div className="text-sm">{cus.email}</div>
                       <div className="text-xs text-slate-500">{cus.phone}</div>
                    </TableCell>
                  )}
                  {visibleColumns.includes('orders') && <TableCell className="text-center"><Badge variant="secondary">{cus.ordersCount}</Badge></TableCell>}
                  {visibleColumns.includes('totalSpent') && <TableCell className="text-right font-medium">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(cus.totalSpent)}</TableCell>}
                  {visibleColumns.includes('joined') && <TableCell className="text-slate-500 text-sm">{new Date(cus.joined).toLocaleDateString('vi-VN')}</TableCell>}
                  {visibleColumns.includes('status') && (
                    <TableCell className="text-center">
                       <Badge variant={cus.status === 'Active' ? 'success' : 'secondary'}>{cus.status === 'Active' ? 'Hoạt động' : 'Đã khóa'}</Badge>
                    </TableCell>
                  )}
                  {visibleColumns.includes('actions') && (
                    <TableCell className="text-right">
                       <div className="flex justify-end gap-2">
                         <Link to={`/customers/${cus.id}/edit`}><Button variant="ghost" size="icon"><Edit size={16}/></Button></Link>
                         <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600" onClick={() => handleDelete(cus.id)}><Trash2 size={16}/></Button>
                       </div>
                    </TableCell>
                  )}
               </TableRow>
            ))}
            {sortedData.length === 0 && (
              <TableRow>
                <TableCell colSpan={visibleColumns.length} className="text-center py-8 text-slate-500">
                  {searchTerm || filterStatus ? 'Không tìm thấy kết quả phù hợp' : 'Chưa có khách hàng nào'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {sortedData.length > 0 && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-500">
            Hiển thị {sortedData.length} / {customers.length} khách hàng
          </div>
        )}
      </Card>
    </div>
  );
};

const CustomerForm = ({ isEdit = false }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const customer = isEdit ? mockCustomers.find(c => c.id === id) : null;
  const customerOrders = isEdit ? mockOrders.filter(o => o.customerId === id) : [];
  const [activeTab, setActiveTab] = useState('profile');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Đã lưu thông tin khách hàng");
    navigate('/customers');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
       <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{isEdit ? 'Thông tin khách hàng' : 'Thêm khách hàng'}</h1>
           <Link to="/customers" className="text-sm text-blue-600 hover:underline">Quay lại danh sách</Link>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
         {/* Sidebar Profile Card */}
         <div className="w-full md:w-1/3 space-y-6">
            <Card>
               <CardContent className="p-6 flex flex-col items-center text-center">
                  <div className="w-24 h-24 rounded-full bg-slate-100 mb-4 overflow-hidden">
                     {customer?.avatar ? <img src={customer.avatar} className="w-full h-full object-cover" /> : <UserIcon className="w-full h-full p-6 text-slate-300"/>}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{customer?.name || 'Khách hàng mới'}</h3>
                  <p className="text-slate-500 text-sm mb-4">{customer?.email || 'email@example.com'}</p>
                  
                  {isEdit && (
                     <div className="grid grid-cols-2 gap-4 w-full border-t border-slate-100 dark:border-slate-800 pt-4">
                        <div>
                           <div className="text-xl font-bold text-slate-900">{customer?.ordersCount}</div>
                           <div className="text-xs text-slate-500">Đơn hàng</div>
                        </div>
                        <div>
                           <div className="text-xl font-bold text-slate-900">{new Intl.NumberFormat('vi-VN', {notation: "compact"}).format(customer?.totalSpent || 0)}</div>
                           <div className="text-xs text-slate-500">Chi tiêu</div>
                        </div>
                     </div>
                  )}
               </CardContent>
            </Card>

            <Card>
               <CardHeader><CardTitle className="text-base">Ghi chú</CardTitle></CardHeader>
               <CardContent>
                  <textarea className="w-full h-32 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50" defaultValue={customer?.notes}></textarea>
               </CardContent>
            </Card>
         </div>

         {/* Main Content */}
         <div className="flex-1">
            <div className="flex border-b border-slate-200 mb-6">
               <button onClick={() => setActiveTab('profile')} className={cn("px-6 py-3 text-sm font-medium border-b-2 transition-colors", activeTab === 'profile' ? "border-accent text-accent" : "border-transparent text-slate-500")}>Hồ sơ & Địa chỉ</button>
               {isEdit && <button onClick={() => setActiveTab('orders')} className={cn("px-6 py-3 text-sm font-medium border-b-2 transition-colors", activeTab === 'orders' ? "border-accent text-accent" : "border-transparent text-slate-500")}>Lịch sử mua hàng</button>}
            </div>

            {activeTab === 'profile' && (
               <Card>
                  <form onSubmit={handleSubmit}>
                     <CardContent className="p-6 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <div className="space-y-2">
                              <Label>Họ và tên</Label>
                              <Input defaultValue={customer?.name} required />
                           </div>
                           <div className="space-y-2">
                              <Label>Số điện thoại</Label>
                              <Input defaultValue={customer?.phone} required />
                           </div>
                        </div>
                        <div className="space-y-2">
                           <Label>Email</Label>
                           <Input type="email" defaultValue={customer?.email} required />
                        </div>
                        <div className="space-y-2">
                           <Label>Địa chỉ</Label>
                           <Input defaultValue={customer?.address} placeholder="Số nhà, tên đường..." />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="space-y-2">
                              <Label>Thành phố / Tỉnh</Label>
                              <select className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
                                 <option>Hà Nội</option>
                                 <option>Hồ Chí Minh</option>
                                 <option>Đà Nẵng</option>
                              </select>
                           </div>
                           <div className="space-y-2">
                              <Label>Trạng thái</Label>
                              <select className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
                                 <option value="Active">Hoạt động</option>
                                 <option value="Inactive">Bị khóa</option>
                              </select>
                           </div>
                        </div>
                        <div className="pt-4 flex justify-end">
                           <Button type="submit" className="bg-accent">Lưu thay đổi</Button>
                        </div>
                     </CardContent>
                  </form>
               </Card>
            )}

            {activeTab === 'orders' && (
               <Card>
                  <Table>
                     <TableHeader>
                        <TableRow>
                           <TableHead>Mã đơn</TableHead>
                           <TableHead>Ngày đặt</TableHead>
                           <TableHead>Tổng tiền</TableHead>
                           <TableHead>Trạng thái</TableHead>
                        </TableRow>
                     </TableHeader>
                     <TableBody>
                        {customerOrders.map(order => (
                           <TableRow key={order.id}>
                              <TableCell className="font-medium text-accent cursor-pointer hover:underline">{order.id}</TableCell>
                              <TableCell className="text-slate-500 text-xs">{new Date(order.date).toLocaleDateString()}</TableCell>
                              <TableCell>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.total)}</TableCell>
                              <TableCell>
                                 <Badge variant={order.status === 'Completed' ? 'success' : order.status === 'Cancelled' ? 'destructive' : 'warning'}>
                                    {order.status}
                                 </Badge>
                              </TableCell>
                           </TableRow>
                        ))}
                        {customerOrders.length === 0 && (
                           <TableRow><TableCell colSpan={4} className="text-center py-6 text-slate-500">Chưa có đơn hàng nào.</TableCell></TableRow>
                        )}
                     </TableBody>
                  </Table>
               </Card>
            )}
         </div>
      </div>
    </div>
  );
};

// --- USERS & ROLES MANAGEMENT ---
const UsersList = () => {
   const [users, setUsers] = useState(mockUsers);
   const [searchTerm, setSearchTerm] = useState('');
   const [filterRole, setFilterRole] = useState('');
   const [selectedIds, setSelectedIds] = useState<string[]>([]);

   const filteredData = React.useMemo(() => {
      let data = [...users];
      if (searchTerm) {
         data = data.filter(u => u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.toLowerCase().includes(searchTerm.toLowerCase()));
      }
      if (filterRole) {
         data = data.filter(u => u.roleId === filterRole);
      }
      return data;
   }, [users, searchTerm, filterRole]);

   const toggleSelectAll = () => setSelectedIds(selectedIds.length === filteredData.length ? [] : filteredData.map(u => u.id));
   const toggleSelectItem = (id: string) => setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

   const handleDelete = (id: string) => {
      if(confirm('Bạn có chắc muốn xóa người dùng này?')) {
         setUsers(prev => prev.filter(u => u.id !== id));
         toast.success("Đã xóa người dùng");
      }
   };

   const handleBulkDelete = () => {
      if (confirm(`Xóa ${selectedIds.length} người dùng đã chọn?`)) {
         setUsers(prev => prev.filter(u => !selectedIds.includes(u.id)));
         setSelectedIds([]);
         toast.success(`Đã xóa ${selectedIds.length} người dùng`);
      }
   };

   return (
      <div className="space-y-4">
         <div className="flex justify-between items-center">
            <div>
               <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Người dùng hệ thống</h1>
               <p className="text-sm text-slate-500 dark:text-slate-400">Quản lý tài khoản truy cập vào Admin</p>
            </div>
            <Link to="/users/create"><Button className="gap-2"><Plus size={16}/> Thêm User</Button></Link>
         </div>

         <BulkActionBar selectedCount={selectedIds.length} onDelete={handleBulkDelete} onClearSelection={() => setSelectedIds([])} />

         <Card>
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex gap-4">
               <div className="relative max-w-xs flex-1">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input placeholder="Tìm kiếm theo tên, email..." className="pl-9" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
               </div>
               <select className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm" value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
                  <option value="">Tất cả vai trò</option>
                  {mockRoles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
               </select>
            </div>
            <Table>
               <TableHeader>
                  <TableRow>
                     <TableHead className="w-[40px]"><SelectCheckbox checked={selectedIds.length === filteredData.length && filteredData.length > 0} onChange={toggleSelectAll} indeterminate={selectedIds.length > 0 && selectedIds.length < filteredData.length} /></TableHead>
                     <TableHead>Người dùng</TableHead>
                     <TableHead>Vai trò</TableHead>
                     <TableHead>Trạng thái</TableHead>
                     <TableHead>Đăng nhập cuối</TableHead>
                     <TableHead className="text-right">Hành động</TableHead>
                  </TableRow>
               </TableHeader>
               <TableBody>
                  {filteredData.map(user => (
                     <TableRow key={user.id} className={selectedIds.includes(user.id) ? 'bg-accent/5' : ''}>
                        <TableCell><SelectCheckbox checked={selectedIds.includes(user.id)} onChange={() => toggleSelectItem(user.id)} /></TableCell>
                        <TableCell>
                           <div className="flex items-center gap-3">
                              <img src={user.avatar} className="w-9 h-9 rounded-full object-cover" />
                              <div>
                                 <div className="font-medium">{user.name}</div>
                                 <div className="text-xs text-slate-500">{user.email}</div>
                              </div>
                           </div>
                        </TableCell>
                        <TableCell>
                           <Badge variant={user.roleId === 'ROLE-ADMIN' ? 'default' : 'secondary'} className={user.roleId === 'ROLE-ADMIN' ? 'bg-purple-600' : ''}>
                              {user.role}
                           </Badge>
                        </TableCell>
                        <TableCell>
                           <Badge variant={user.status === 'Active' ? 'success' : 'destructive'}>
                              {user.status === 'Active' ? 'Hoạt động' : 'Đã khóa'}
                           </Badge>
                        </TableCell>
                        <TableCell className="text-slate-500 text-sm">{user.lastLogin}</TableCell>
                        <TableCell className="text-right">
                           <div className="flex justify-end gap-2">
                              <Link to={`/users/${user.id}/edit`}><Button variant="ghost" size="icon"><Edit size={16}/></Button></Link>
                              <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600" onClick={() => handleDelete(user.id)}><Trash2 size={16}/></Button>
                           </div>
                        </TableCell>
                     </TableRow>
                  ))}
                  {filteredData.length === 0 && (
                     <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                           {searchTerm || filterRole ? 'Không tìm thấy kết quả phù hợp' : 'Chưa có người dùng nào'}
                        </TableCell>
                     </TableRow>
                  )}
               </TableBody>
            </Table>
            {filteredData.length > 0 && (
               <div className="p-4 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-500">Hiển thị {filteredData.length} / {users.length} người dùng</div>
            )}
         </Card>
      </div>
   )
}

const UserForm = ({ isEdit = false }) => {
   const navigate = useNavigate();
   const { id } = useParams();
   const currentUser = isEdit ? mockUsers.find(u => u.id === id) : null;
   
   const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      toast.success(isEdit ? "Đã cập nhật người dùng" : "Đã tạo người dùng mới");
      navigate('/users');
   }

   return (
      <div className="max-w-2xl mx-auto space-y-6 pb-20">
         <div className="flex justify-between items-center">
            <div>
               <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{isEdit ? 'Sửa thông tin User' : 'Thêm User mới'}</h1>
               <Link to="/users" className="text-sm text-blue-600 hover:underline">Quay lại danh sách</Link>
            </div>
         </div>

         <Card>
            <form onSubmit={handleSubmit}>
               <CardContent className="p-6 space-y-6">
                  <div className="flex items-center gap-6">
                     <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center border-2 border-dashed border-slate-300 cursor-pointer hover:bg-slate-50 relative group overflow-hidden">
                        {currentUser?.avatar ? <img src={currentUser.avatar} className="w-full h-full object-cover" /> : <Upload className="text-slate-400" />}
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs">Upload</div>
                     </div>
                     <div className="flex-1 space-y-1">
                        <Label>Họ và tên</Label>
                        <Input defaultValue={currentUser?.name} required />
                     </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <Label>Email</Label>
                        <Input type="email" defaultValue={currentUser?.email} required />
                     </div>
                     <div className="space-y-2">
                        <Label>Số điện thoại</Label>
                        <Input defaultValue={currentUser?.phone} />
                     </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <Label>Vai trò</Label>
                        <select className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm" defaultValue={currentUser?.roleId}>
                           {mockRoles.map(r => (
                              <option key={r.id} value={r.id}>{r.name}</option>
                           ))}
                        </select>
                     </div>
                     <div className="space-y-2">
                        <Label>Trạng thái</Label>
                        <select className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm" defaultValue={currentUser?.status}>
                           <option value="Active">Hoạt động</option>
                           <option value="Inactive">Tạm khóa</option>
                           <option value="Banned">Cấm vĩnh viễn</option>
                        </select>
                     </div>
                  </div>

                  <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                     <Label>Mật khẩu {isEdit && <span className="text-xs font-normal text-slate-500">(Để trống nếu không đổi)</span>}</Label>
                     <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <Input type="password" className="pl-10" placeholder="••••••••" required={!isEdit} />
                     </div>
                  </div>

                  <div className="flex justify-end pt-4">
                     <Button type="submit" className="bg-accent">{isEdit ? 'Lưu thay đổi' : 'Tạo tài khoản'}</Button>
                  </div>
               </CardContent>
            </form>
         </Card>
      </div>
   )
}

const RolesList = () => {
   const [roles, setRoles] = useState(mockRoles);
   const [searchTerm, setSearchTerm] = useState('');
   const [filterType, setFilterType] = useState('');
   const [sortConfig, setSortConfig] = useState<{ key: string | null; direction: 'asc' | 'desc' }>({ key: null, direction: 'asc' });
   const [visibleColumns, setVisibleColumns] = useState(['select', 'name', 'description', 'usersCount', 'type', 'actions']);
   const [selectedIds, setSelectedIds] = useState<string[]>([]);

   const columns = [
      { key: 'select', label: 'Chọn' },
      { key: 'name', label: 'Tên vai trò', required: true },
      { key: 'description', label: 'Mô tả' },
      { key: 'usersCount', label: 'Số người dùng' },
      { key: 'type', label: 'Loại' },
      { key: 'actions', label: 'Hành động', required: true }
   ];

   const handleSort = (key: string) => {
      setSortConfig(prev => ({ key, direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc' }));
   };

   const toggleColumn = (key: string) => {
      setVisibleColumns(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
   };

   const filteredData = React.useMemo(() => {
      let data = [...roles];
      if (searchTerm) {
         data = data.filter(r => r.name.toLowerCase().includes(searchTerm.toLowerCase()) || r.description.toLowerCase().includes(searchTerm.toLowerCase()));
      }
      if (filterType === 'system') {
         data = data.filter(r => r.isSystem);
      } else if (filterType === 'custom') {
         data = data.filter(r => !r.isSystem);
      }
      return data;
   }, [roles, searchTerm, filterType]);

   const sortedData = useSortableData(filteredData, sortConfig);

   // Only allow selecting non-system roles
   const selectableRoles = sortedData.filter(r => !r.isSystem);
   const toggleSelectAll = () => setSelectedIds(selectedIds.length === selectableRoles.length ? [] : selectableRoles.map(r => r.id));
   const toggleSelectItem = (id: string) => setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

   const handleDelete = (id: string) => {
      const role = roles.find(r => r.id === id);
      if (role?.isSystem) {
         toast.error('Không thể xóa vai trò hệ thống');
         return;
      }
      if (confirm('Xóa vai trò này?')) {
         setRoles(prev => prev.filter(r => r.id !== id));
         toast.success('Đã xóa vai trò');
      }
   };

   const handleBulkDelete = () => {
      if (confirm(`Xóa ${selectedIds.length} vai trò đã chọn?`)) {
         setRoles(prev => prev.filter(r => !selectedIds.includes(r.id)));
         setSelectedIds([]);
         toast.success(`Đã xóa ${selectedIds.length} vai trò`);
      }
   };

   return (
      <div className="space-y-4">
         <div className="flex justify-between items-center">
            <div>
               <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Phân quyền vai trò</h1>
               <p className="text-sm text-slate-500">Định nghĩa quyền truy cập cho từng nhóm người dùng</p>
            </div>
            <Link to="/roles/create"><Button className="gap-2"><Plus size={16}/> Thêm vai trò</Button></Link>
         </div>

         <BulkActionBar selectedCount={selectedIds.length} onDelete={handleBulkDelete} onClearSelection={() => setSelectedIds([])} />

         <Card>
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-4 justify-between">
               <div className="flex flex-wrap gap-3 flex-1">
                  <div className="relative max-w-xs">
                     <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                     <Input placeholder="Tìm vai trò..." className="pl-9 w-48" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                  </div>
                  <select className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                     <option value="">Tất cả loại</option>
                     <option value="system">Hệ thống</option>
                     <option value="custom">Tùy chỉnh</option>
                  </select>
               </div>
               <ColumnToggle columns={columns} visibleColumns={visibleColumns} onToggle={toggleColumn} />
            </div>
            <Table>
               <TableHeader>
                  <TableRow>
                     {visibleColumns.includes('select') && <TableHead className="w-[40px]"><SelectCheckbox checked={selectedIds.length === selectableRoles.length && selectableRoles.length > 0} onChange={toggleSelectAll} indeterminate={selectedIds.length > 0 && selectedIds.length < selectableRoles.length} /></TableHead>}
                     {visibleColumns.includes('name') && <SortableHeader label="Tên vai trò" sortKey="name" sortConfig={sortConfig} onSort={handleSort} />}
                     {visibleColumns.includes('description') && <TableHead>Mô tả</TableHead>}
                     {visibleColumns.includes('usersCount') && <SortableHeader label="Số người dùng" sortKey="usersCount" sortConfig={sortConfig} onSort={handleSort} className="text-center" />}
                     {visibleColumns.includes('type') && <TableHead className="text-center">Loại</TableHead>}
                     {visibleColumns.includes('actions') && <TableHead className="text-right">Hành động</TableHead>}
                  </TableRow>
               </TableHeader>
               <TableBody>
                  {sortedData.map(role => (
                     <TableRow key={role.id} className={selectedIds.includes(role.id) ? 'bg-accent/5' : ''}>
                        {visibleColumns.includes('select') && (
                           <TableCell>
                              {role.isSystem ? (
                                 <span className="w-4 h-4 block" title="Không thể chọn vai trò hệ thống" />
                              ) : (
                                 <SelectCheckbox checked={selectedIds.includes(role.id)} onChange={() => toggleSelectItem(role.id)} />
                              )}
                           </TableCell>
                        )}
                        {visibleColumns.includes('name') && (
                           <TableCell>
                              <div className="flex items-center gap-2">
                                 <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                                    <Shield size={16} className="text-accent" />
                                 </div>
                                 <span className="font-medium">{role.name}</span>
                              </div>
                           </TableCell>
                        )}
                        {visibleColumns.includes('description') && (
                           <TableCell className="text-slate-500 max-w-[300px] truncate">{role.description}</TableCell>
                        )}
                        {visibleColumns.includes('usersCount') && (
                           <TableCell className="text-center">
                              <Badge variant="secondary">{role.usersCount}</Badge>
                           </TableCell>
                        )}
                        {visibleColumns.includes('type') && (
                           <TableCell className="text-center">
                              {role.isSystem ? (
                                 <Badge variant="info">Hệ thống</Badge>
                              ) : (
                                 <Badge variant="secondary">Tùy chỉnh</Badge>
                              )}
                           </TableCell>
                        )}
                        {visibleColumns.includes('actions') && (
                           <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                 <Link to={`/roles/${role.id}/edit`}>
                                    <Button variant="ghost" size="icon"><Edit size={16}/></Button>
                                 </Link>
                                 <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className={role.isSystem ? "text-slate-300 cursor-not-allowed" : "text-red-500 hover:text-red-600"} 
                                    onClick={() => handleDelete(role.id)}
                                    disabled={role.isSystem}
                                    title={role.isSystem ? "Không thể xóa vai trò hệ thống" : "Xóa"}
                                 >
                                    <Trash2 size={16}/>
                                 </Button>
                              </div>
                           </TableCell>
                        )}
                     </TableRow>
                  ))}
                  {sortedData.length === 0 && (
                     <TableRow>
                        <TableCell colSpan={visibleColumns.length} className="text-center py-8 text-slate-500">
                           {searchTerm || filterType ? 'Không tìm thấy kết quả phù hợp' : 'Chưa có vai trò nào'}
                        </TableCell>
                     </TableRow>
                  )}
               </TableBody>
            </Table>
            {sortedData.length > 0 && (
               <div className="p-4 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-500">
                  Hiển thị {sortedData.length} / {roles.length} vai trò
               </div>
            )}
         </Card>
      </div>
   )
}

const RoleForm = ({ isEdit = false }) => {
   const navigate = useNavigate();
   const { id } = useParams();
   const currentRole = isEdit ? mockRoles.find(r => r.id === id) : null;
   const [permissions, setPermissions] = useState<Record<string, string[]>>(currentRole?.permissions || {});

   const resources = [
      { key: 'posts', label: 'Bài viết' },
      { key: 'products', label: 'Sản phẩm' },
      { key: 'orders', label: 'Đơn hàng' },
      { key: 'customers', label: 'Khách hàng' },
      { key: 'users', label: 'Người dùng' },
      { key: 'settings', label: 'Cấu hình' },
   ];
   const actions = [
      { key: 'view', label: 'Xem' },
      { key: 'create', label: 'Thêm' },
      { key: 'edit', label: 'Sửa' },
      { key: 'delete', label: 'Xóa' },
   ];

   const togglePermission = (res: string, action: string) => {
      setPermissions(prev => {
         const resPerms = prev[res] || [];
         if (resPerms.includes(action)) {
            return { ...prev, [res]: resPerms.filter(a => a !== action) };
         } else {
            return { ...prev, [res]: [...resPerms, action] };
         }
      });
   };

   const toggleAll = (res: string) => {
      setPermissions(prev => {
         const resPerms = prev[res] || [];
         if (resPerms.length === actions.length) {
            return { ...prev, [res]: [] }; // Uncheck all
         } else {
            return { ...prev, [res]: actions.map(a => a.key) }; // Check all
         }
      });
   };

   return (
      <div className="max-w-4xl mx-auto space-y-6 pb-20">
         <div className="flex justify-between items-center">
            <div>
               <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{isEdit ? 'Cập nhật vai trò' : 'Tạo vai trò mới'}</h1>
               <Link to="/roles" className="text-sm text-blue-600 hover:underline">Quay lại danh sách</Link>
            </div>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="space-y-6">
               <Card>
                  <CardHeader><CardTitle className="text-base">Thông tin vai trò</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                     <div className="space-y-2">
                        <Label>Tên vai trò <span className="text-red-500">*</span></Label>
                        <Input defaultValue={currentRole?.name} required />
                     </div>
                     <div className="space-y-2">
                        <Label>Mô tả</Label>
                        <textarea className="w-full h-24 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50" defaultValue={currentRole?.description}></textarea>
                     </div>
                  </CardContent>
               </Card>
            </div>

            <div className="lg:col-span-2">
               <Card>
                  <CardHeader><CardTitle className="text-base">Phân quyền chi tiết (Permission Matrix)</CardTitle></CardHeader>
                  <Table>
                     <TableHeader>
                        <TableRow>
                           <TableHead className="w-[180px]">Tài nguyên</TableHead>
                           <TableHead className="text-center">Xem</TableHead>
                           <TableHead className="text-center">Thêm</TableHead>
                           <TableHead className="text-center">Sửa</TableHead>
                           <TableHead className="text-center">Xóa</TableHead>
                           <TableHead className="text-center">Tất cả</TableHead>
                        </TableRow>
                     </TableHeader>
                     <TableBody>
                        {resources.map(res => {
                           const currentPerms = permissions[res.key] || [];
                           const isAll = currentPerms.length === actions.length;
                           return (
                              <TableRow key={res.key}>
                                 <TableCell className="font-medium">{res.label}</TableCell>
                                 {actions.map(act => (
                                    <TableCell key={act.key} className="text-center">
                                       <input 
                                          type="checkbox" 
                                          className="w-4 h-4 rounded border-slate-300 text-accent focus:ring-accent"
                                          checked={currentPerms.includes(act.key)}
                                          onChange={() => togglePermission(res.key, act.key)}
                                       />
                                    </TableCell>
                                 ))}
                                 <TableCell className="text-center">
                                    <input 
                                       type="checkbox" 
                                       className="w-4 h-4 rounded border-slate-300 text-accent focus:ring-accent"
                                       checked={isAll}
                                       onChange={() => toggleAll(res.key)}
                                    />
                                 </TableCell>
                              </TableRow>
                           )
                        })}
                     </TableBody>
                  </Table>
                  <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                     <Button className="bg-accent" onClick={() => { toast.success("Đã lưu phân quyền"); navigate('/roles'); }}>
                        Lưu cấu hình
                     </Button>
                  </div>
               </Card>
            </div>
         </div>
      </div>
   )
}

// --- MENU MANAGEMENT (SIMPLIFIED - HEADER MENU ONLY) ---
const MenuBuilder = () => {
  // Hardcoded ID for Header Menu as requested
  const MENU_ID = 'M1'; 
  
  // In a real app, we would fetch items by menuId
  const [items, setItems] = useState<MenuItem[]>(mockMenuItems.filter(mi => mi.menuId === MENU_ID).sort((a,b) => a.order - b.order));
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
    // Set a transparent ghost image or default
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) return;

    const newItems = [...items];
    const draggedItem = newItems[draggedIndex];

    // Remove from old position
    newItems.splice(draggedIndex, 1);
    // Insert at new position
    newItems.splice(dropIndex, 0, draggedItem);

    // Reassign order
    const updatedItems = newItems.map((item, idx) => ({ ...item, order: idx + 1 }));
    
    setItems(updatedItems);
    setDraggedIndex(null);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === items.length - 1)) return;
    
    const newItems = [...items];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    
    // Swap order
    const tempOrder = newItems[index].order;
    newItems[index].order = newItems[swapIndex].order;
    newItems[swapIndex].order = tempOrder;

    // Swap elements
    [newItems[index], newItems[swapIndex]] = [newItems[swapIndex], newItems[index]];
    setItems(newItems);
  };

  const handleIndent = (index: number, direction: 'in' | 'out') => {
    const newItems = [...items];
    const item = newItems[index];
    if (direction === 'in') {
      if (item.depth < 2) item.depth += 1;
    } else {
      if (item.depth > 0) item.depth -= 1;
    }
    setItems(newItems);
  };

  const handleDelete = (index: number) => {
    if(confirm('Xóa liên kết này?')) {
      const newItems = items.filter((_, i) => i !== index);
      setItems(newItems);
    }
  };

  const handleAdd = () => {
    const newItem: MenuItem = {
      id: `NEW-${Date.now()}`,
      menuId: MENU_ID,
      label: 'Liên kết mới',
      url: '/',
      order: items.length + 1,
      depth: 0
    };
    setItems([...items, newItem]);
  };

  const updateItem = (index: number, field: keyof MenuItem, value: string) => {
    const newItems = [...items];
    (newItems[index] as any)[field] = value;
    setItems(newItems);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Header Menu</h1>
           <p className="text-sm text-slate-500 dark:text-slate-400">Quản lý các liên kết hiển thị trên thanh điều hướng chính (Header)</p>
        </div>
        <Button className="gap-2 bg-accent" onClick={() => toast.success("Đã lưu menu thành công")}>
            <Save size={16}/> Lưu thay đổi
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item, index) => (
            <div 
              key={item.id} 
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDrop={(e) => handleDrop(e, index)}
              className={cn(
                "flex items-center gap-3 p-3 bg-white dark:bg-slate-900 border rounded-lg shadow-sm group transition-all cursor-default",
                item.depth === 1 ? "ml-8 border-l-4 border-l-accent/20" : "",
                item.depth === 2 ? "ml-16 border-l-4 border-l-accent/40" : "border-slate-200",
                draggedIndex === index ? "opacity-50 border-dashed border-slate-400" : ""
              )}
            >
              <div className="flex flex-col gap-1 text-slate-300 cursor-move" title="Kéo để sắp xếp">
                <button onClick={() => handleMove(index, 'up')} className="hover:text-accent disabled:opacity-30" disabled={index === 0}><ArrowUp size={14}/></button>
                <GripVertical size={14} />
                <button onClick={() => handleMove(index, 'down')} className="hover:text-accent disabled:opacity-30" disabled={index === items.length - 1}><ArrowDown size={14}/></button>
              </div>
              
              <div className="flex-1 grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Nhãn hiển thị</Label>
                  <Input value={item.label} onChange={(e) => updateItem(index, 'label', e.target.value)} className="h-8 text-sm" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Đường dẫn (URL)</Label>
                  <Input value={item.url} onChange={(e) => updateItem(index, 'url', e.target.value)} className="h-8 text-sm font-mono text-xs" />
                </div>
              </div>

              <div className="flex items-center gap-1 border-l border-slate-100 pl-3">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleIndent(index, 'out')} disabled={item.depth === 0} title="Thụt lề trái"><ChevronRight size={14} className="rotate-180"/></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleIndent(index, 'in')} disabled={item.depth >= 2} title="Thụt lề phải"><ChevronRight size={14}/></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:bg-red-50" onClick={() => handleDelete(index)}><Trash2 size={14}/></Button>
              </div>
            </div>
          ))}

          <Button variant="outline" className="w-full border-dashed" onClick={handleAdd}>
            <Plus size={16} className="mr-2"/> Thêm liên kết mới
          </Button>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Hướng dẫn cấu trúc</CardTitle></CardHeader>
            <CardContent className="text-sm text-slate-500 space-y-4">
              <div className="p-3 bg-slate-50 rounded border border-slate-100">
                 <p className="font-medium text-slate-900 mb-1">Cấp 1 (Root)</p>
                 <p>Hiển thị trực tiếp trên thanh menu ngang.</p>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100 ml-4">
                 <p className="font-medium text-slate-900 mb-1">Cấp 2 (Dropdown)</p>
                 <p>Hiển thị khi di chuột vào mục cấp 1.</p>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-100 ml-8">
                 <p className="font-medium text-slate-900 mb-1">Cấp 3 (Sub-menu)</p>
                 <p>Hiển thị khi di chuột vào mục cấp 2.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Menu Preview Section */}
      <MenuPreview items={items} />
    </div>
  );
};

// ============ MENU PREVIEW COMPONENT ============
type MenuPreviewDevice = 'desktop' | 'tablet' | 'mobile';
type MenuPreviewStyle = 'classic' | 'centered' | 'transparent';

const MenuPreview = ({ 
  items, 
  brandColor = '#6366f1'
}: { 
  items: MenuItem[]; 
  brandColor?: string;
}) => {
  const [device, setDevice] = useState<MenuPreviewDevice>('desktop');
  const [previewStyle, setPreviewStyle] = useState<MenuPreviewStyle>('horizontal');
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileItems, setExpandedMobileItems] = useState<string[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  
  // Dynamic config for all styles
  const [config, setConfig] = useState({
    brandName: 'YourBrand',
    cta: { show: true, text: 'Liên hệ', url: '/contact' },
    topbar: {
      show: true,
      hotline: '1900 1234',
      email: 'contact@example.com',
      showTrackOrder: true,
      showStoreSystem: true,
    },
    search: { show: true, placeholder: 'Tìm kiếm...' },
    cart: { show: true },
    wishlist: { show: true },
    hero: {
      title: 'Chào mừng đến với',
      subtitle: 'Khám phá sản phẩm tuyệt vời',
      buttonText: 'Khám phá ngay',
      buttonUrl: '#',
    }
  });

  const devices = [
    { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
    { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
    { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' }
  ];

  const styles = [
    { id: 'classic' as const, label: 'Classic' },
    { id: 'topbar' as const, label: 'With Topbar' },
    { id: 'transparent' as const, label: 'Transparent' }
  ];

  const deviceWidths = {
    desktop: 'w-full',
    tablet: 'w-[768px] max-w-full',
    mobile: 'w-[375px] max-w-full'
  };

  // Build hierarchical menu structure
  const buildMenuTree = () => {
    const rootItems = items.filter(item => item.depth === 0);
    return rootItems.map(root => {
      const children = items.filter(item => item.depth === 1 && items.indexOf(item) > items.indexOf(root) && (items.findIndex((i, idx) => idx > items.indexOf(root) && i.depth === 0) === -1 || items.indexOf(item) < items.findIndex((i, idx) => idx > items.indexOf(root) && i.depth === 0)));
      
      // Simple approach: get children based on position
      const rootIndex = items.indexOf(root);
      const nextRootIndex = items.findIndex((item, idx) => idx > rootIndex && item.depth === 0);
      const childrenRange = nextRootIndex === -1 ? items.slice(rootIndex + 1) : items.slice(rootIndex + 1, nextRootIndex);
      
      return {
        ...root,
        children: childrenRange.filter(c => c.depth === 1).map(child => {
          const childIndex = items.indexOf(child);
          const nextChildIndex = childrenRange.findIndex((item, idx) => items.indexOf(item) > childIndex && item.depth <= 1);
          const subRange = nextChildIndex === -1 ? childrenRange.slice(childrenRange.indexOf(child) + 1) : childrenRange.slice(childrenRange.indexOf(child) + 1, nextChildIndex);
          return {
            ...child,
            children: subRange.filter(s => s.depth === 2)
          };
        })
      };
    });
  };

  const menuTree = buildMenuTree();

  const toggleMobileItem = (id: string) => {
    setExpandedMobileItems(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  // Style 1: Classic Navbar (Logo trái, menu phải - phổ biến nhất)
  const renderClassicStyle = () => (
    <div className="bg-white dark:bg-slate-900">
      {/* Header with logo and nav */}
      <div className="px-6 py-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: brandColor }}></div>
          <span className="font-semibold text-slate-900 dark:text-white">{config.brandName}</span>
        </div>

        {/* Desktop Navigation */}
        {device !== 'mobile' ? (
          <nav className="flex items-center gap-1">
            {menuTree.map((item) => (
              <div 
                key={item.id} 
                className="relative"
                onMouseEnter={() => setHoveredItem(item.id)}
                onMouseLeave={() => setHoveredItem(null)}
              >
                <button 
                  className={cn(
                    "px-4 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-1",
                    hoveredItem === item.id 
                      ? "text-white" 
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  )}
                  style={hoveredItem === item.id ? { backgroundColor: brandColor } : {}}
                >
                  {item.label}
                  {item.children.length > 0 && (
                    <ChevronDownIcon size={14} className={cn("transition-transform", hoveredItem === item.id && "rotate-180")} />
                  )}
                </button>

                {/* Dropdown */}
                {item.children.length > 0 && hoveredItem === item.id && (
                  <div className="absolute top-full left-0 mt-1 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 py-2 min-w-[200px] z-50">
                    {item.children.map((child: any) => (
                      <div key={child.id} className="relative group">
                        <a 
                          href={child.url}
                          className="flex items-center justify-between px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                        >
                          {child.label}
                          {child.children?.length > 0 && <ChevronRight size={14} />}
                        </a>
                        {/* Sub-dropdown */}
                        {child.children?.length > 0 && (
                          <div className="absolute left-full top-0 ml-1 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 py-2 min-w-[180px] hidden group-hover:block">
                            {child.children.map((sub: MenuItem) => (
                              <a 
                                key={sub.id}
                                href={sub.url}
                                className="block px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                              >
                                {sub.label}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
        ) : (
          /* Mobile Hamburger */
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <div className="w-5 h-4 flex flex-col justify-between">
              <span className={cn("w-full h-0.5 bg-slate-600 rounded transition-all", mobileMenuOpen && "rotate-45 translate-y-1.5")}></span>
              <span className={cn("w-full h-0.5 bg-slate-600 rounded transition-all", mobileMenuOpen && "opacity-0")}></span>
              <span className={cn("w-full h-0.5 bg-slate-600 rounded transition-all", mobileMenuOpen && "-rotate-45 -translate-y-1.5")}></span>
            </div>
          </button>
        )}

        {/* CTA Button */}
        {device !== 'mobile' && config.cta.show && (
          <a 
            href={config.cta.url}
            className="px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors hover:opacity-90"
            style={{ backgroundColor: brandColor }}
          >
            {config.cta.text}
          </a>
        )}
      </div>

      {/* Mobile Menu Drawer */}
      {device === 'mobile' && mobileMenuOpen && (
        <div className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
          {menuTree.map((item) => (
            <div key={item.id}>
              <button 
                onClick={() => item.children.length > 0 && toggleMobileItem(item.id)}
                className="w-full px-6 py-3 text-left flex items-center justify-between text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-colors"
              >
                {item.label}
                {item.children.length > 0 && (
                  <ChevronDownIcon size={16} className={cn("transition-transform", expandedMobileItems.includes(item.id) && "rotate-180")} />
                )}
              </button>
              {item.children.length > 0 && expandedMobileItems.includes(item.id) && (
                <div className="bg-white dark:bg-slate-800">
                  {item.children.map((child: any) => (
                    <a key={child.id} href={child.url} className="block px-8 py-2.5 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border-l-2 border-slate-200 dark:border-slate-600 ml-6">
                      {child.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
          {config.cta.show && (
            <div className="p-4">
              <a href={config.cta.url} className="block w-full py-2.5 text-sm font-medium text-white rounded-lg text-center" style={{ backgroundColor: brandColor }}>
                {config.cta.text}
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );

  // Style 2: With Topbar (Utility bar + Main navbar - E-commerce/Corporate style)
  const renderTopbarStyle = () => (
    <div className="bg-white dark:bg-slate-900">
      {/* Utility Top Bar */}
      {config.topbar.show && (
        <div className="px-4 py-2 text-xs border-b border-slate-100 dark:border-slate-800" style={{ backgroundColor: brandColor }}>
          <div className="flex items-center justify-between text-white">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <Phone size={12} />
                <span>{config.topbar.hotline}</span>
              </span>
              {device !== 'mobile' && (
                <span className="flex items-center gap-1">
                  <Mail size={12} />
                  <span>{config.topbar.email}</span>
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              {device !== 'mobile' && (
                <>
                  {config.topbar.showTrackOrder && <a href="#" className="hover:underline">Theo dõi đơn hàng</a>}
                  {config.topbar.showTrackOrder && config.topbar.showStoreSystem && <span>|</span>}
                  {config.topbar.showStoreSystem && <a href="#" className="hover:underline">Hệ thống cửa hàng</a>}
                  {(config.topbar.showTrackOrder || config.topbar.showStoreSystem) && <span>|</span>}
                </>
              )}
              <a href="#" className="hover:underline flex items-center gap-1">
                <User size={12} />
                Đăng nhập
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Main Navbar */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold" style={{ backgroundColor: brandColor }}>{config.brandName.charAt(0)}</div>
            <span className="font-bold text-lg text-slate-900 dark:text-white">{config.brandName}</span>
          </div>

          {/* Search Bar - Desktop/Tablet */}
          {device !== 'mobile' && config.search.show && (
            <div className="flex-1 max-w-md">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder={config.search.placeholder}
                  className="w-full pl-4 pr-10 py-2 rounded-full border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-opacity-50 text-slate-700 dark:text-slate-300"
                  style={{ '--tw-ring-color': brandColor } as any}
                />
                <button className="absolute right-1 top-1/2 -translate-y-1/2 p-2 rounded-full text-white" style={{ backgroundColor: brandColor }}>
                  <Search size={14} />
                </button>
              </div>
            </div>
          )}

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {device === 'mobile' ? (
              <>
                {config.search.show && (
                  <button className="p-2 text-slate-600 dark:text-slate-400">
                    <Search size={20} />
                  </button>
                )}
                {config.cart.show && (
                  <button className="p-2 text-slate-600 dark:text-slate-400 relative">
                    <ShoppingCart size={20} />
                    <span className="absolute -top-1 -right-1 w-5 h-5 text-[10px] font-bold text-white rounded-full flex items-center justify-center" style={{ backgroundColor: brandColor }}>0</span>
                  </button>
                )}
                <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2">
                  <div className="w-5 h-4 flex flex-col justify-between">
                    <span className={cn("w-full h-0.5 bg-slate-600 rounded transition-all", mobileMenuOpen && "rotate-45 translate-y-1.5")}></span>
                    <span className={cn("w-full h-0.5 bg-slate-600 rounded transition-all", mobileMenuOpen && "opacity-0")}></span>
                    <span className={cn("w-full h-0.5 bg-slate-600 rounded transition-all", mobileMenuOpen && "-rotate-45 -translate-y-1.5")}></span>
                  </div>
                </button>
              </>
            ) : (
              <>
                {config.wishlist.show && (
                  <button className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors flex flex-col items-center text-xs gap-0.5">
                    <Heart size={20} />
                    <span>Yêu thích</span>
                  </button>
                )}
                {config.cart.show && (
                  <button className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors flex flex-col items-center text-xs gap-0.5 relative">
                    <ShoppingCart size={20} />
                    <span>Giỏ hàng</span>
                    <span className="absolute top-0 right-0 w-5 h-5 text-[10px] font-bold text-white rounded-full flex items-center justify-center" style={{ backgroundColor: brandColor }}>0</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Menu Bar - Desktop/Tablet */}
      {device !== 'mobile' && (
        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
          <nav className="flex items-center gap-1">
            {menuTree.map((item) => (
              <div 
                key={item.id} 
                className="relative"
                onMouseEnter={() => setHoveredItem(item.id)}
                onMouseLeave={() => setHoveredItem(null)}
              >
                <a 
                  href={item.url}
                  className={cn(
                    "px-3 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-1",
                    hoveredItem === item.id 
                      ? "text-white" 
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  )}
                  style={hoveredItem === item.id ? { backgroundColor: brandColor } : {}}
                >
                  {item.label}
                  {item.children.length > 0 && <ChevronDownIcon size={14} />}
                </a>
                
                {/* Dropdown */}
                {item.children.length > 0 && hoveredItem === item.id && (
                  <div className="absolute top-full left-0 mt-1 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 py-2 min-w-[200px] z-50">
                    {item.children.map((child: any) => (
                      <a key={child.id} href={child.url} className="block px-4 py-2.5 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white transition-colors">
                        {child.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
        </div>
      )}

      {/* Mobile menu */}
      {device === 'mobile' && mobileMenuOpen && (
        <div className="border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
          {menuTree.map((item) => (
            <div key={item.id} className="border-b border-slate-100 dark:border-slate-800">
              <button 
                onClick={() => item.children.length > 0 && toggleMobileItem(item.id)}
                className="w-full px-4 py-3 text-left flex items-center justify-between text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                {item.label}
                {item.children.length > 0 && <ChevronDownIcon size={16} className={cn("transition-transform", expandedMobileItems.includes(item.id) && "rotate-180")} />}
              </button>
              {item.children.length > 0 && expandedMobileItems.includes(item.id) && (
                <div className="bg-slate-50 dark:bg-slate-800/50 pb-2">
                  {item.children.map((child: any) => (
                    <a key={child.id} href={child.url} className="block px-6 py-2 text-sm text-slate-600 dark:text-slate-400">
                      {child.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // Style 3: Transparent/Sticky Navbar (Overlay trên hero - modern style)
  const renderTransparentStyle = () => (
    <div className="bg-white dark:bg-slate-900">
      {/* Hero section with transparent navbar overlay */}
      <div className="relative">
        {/* Hero background */}
        <div 
          className={cn(
            "bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900",
            device === 'mobile' ? 'h-[300px]' : 'h-[350px]'
          )}
        >
          {/* Overlay pattern */}
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>
        </div>

        {/* Transparent Navbar - overlaid on hero */}
        <div className="absolute top-0 left-0 right-0 z-10">
          <div className="px-6 py-4 flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold" style={{ backgroundColor: brandColor }}>{config.brandName.charAt(0)}</div>
              <span className="font-bold text-lg text-white">{config.brandName}</span>
            </div>

            {/* Desktop Navigation */}
            {device !== 'mobile' ? (
              <>
                <nav className="flex items-center gap-1">
                  {menuTree.map((item) => (
                    <div 
                      key={item.id} 
                      className="relative"
                      onMouseEnter={() => setHoveredItem(item.id)}
                      onMouseLeave={() => setHoveredItem(null)}
                    >
                      <a 
                        href={item.url}
                        className="px-4 py-2 text-sm font-medium text-white/80 hover:text-white transition-colors flex items-center gap-1"
                      >
                        {item.label}
                        {item.children.length > 0 && <ChevronDownIcon size={14} className={cn("transition-transform", hoveredItem === item.id && "rotate-180")} />}
                      </a>
                      
                      {/* Dropdown with glass effect */}
                      {item.children.length > 0 && hoveredItem === item.id && (
                        <div className="absolute top-full left-0 mt-2 backdrop-blur-xl bg-white/95 dark:bg-slate-800/95 rounded-xl shadow-2xl border border-white/20 py-2 min-w-[200px] z-50">
                          {item.children.map((child: any) => (
                            <a key={child.id} href={child.url} className="block px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-700/80 transition-colors">
                              {child.label}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </nav>
                
                {/* CTA Button */}
                {config.cta.show && (
                  <a 
                    href={config.cta.url}
                    className="px-5 py-2 text-sm font-medium text-white rounded-full transition-all hover:scale-105 hover:shadow-lg"
                    style={{ backgroundColor: brandColor }}
                  >
                    {config.cta.text}
                  </a>
                )}
              </>
            ) : (
              /* Mobile Hamburger */
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-white"
              >
                <div className="w-5 h-4 flex flex-col justify-between">
                  <span className={cn("w-full h-0.5 bg-white rounded transition-all", mobileMenuOpen && "rotate-45 translate-y-1.5")}></span>
                  <span className={cn("w-full h-0.5 bg-white rounded transition-all", mobileMenuOpen && "opacity-0")}></span>
                  <span className={cn("w-full h-0.5 bg-white rounded transition-all", mobileMenuOpen && "-rotate-45 -translate-y-1.5")}></span>
                </div>
              </button>
            )}
          </div>

          {/* Mobile full-screen menu */}
          {device === 'mobile' && mobileMenuOpen && (
            <div className="absolute top-full left-0 right-0 backdrop-blur-xl bg-slate-900/95 border-t border-white/10">
              {menuTree.map((item) => (
                <div key={item.id}>
                  <button 
                    onClick={() => item.children.length > 0 && toggleMobileItem(item.id)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between text-sm font-medium text-white/90 hover:text-white hover:bg-white/5 transition-colors"
                  >
                    {item.label}
                    {item.children.length > 0 && <ChevronDownIcon size={16} className={cn("transition-transform", expandedMobileItems.includes(item.id) && "rotate-180")} />}
                  </button>
                  {item.children.length > 0 && expandedMobileItems.includes(item.id) && (
                    <div className="bg-white/5">
                      {item.children.map((child: any) => (
                        <a key={child.id} href={child.url} className="block px-8 py-3 text-sm text-white/70 hover:text-white border-l-2 border-white/20 ml-6">
                          {child.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {config.cta.show && (
                <div className="p-4">
                  <a href={config.cta.url} className="block w-full py-3 text-sm font-medium text-white rounded-full text-center" style={{ backgroundColor: brandColor }}>
                    {config.cta.text}
                  </a>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Hero content */}
        <div className="absolute inset-0 flex items-center justify-center text-center px-6 pt-16">
          <div>
            <h1 className={cn("font-bold text-white mb-4", device === 'mobile' ? 'text-2xl' : 'text-4xl')}>
              {config.hero.title} <span style={{ color: brandColor }}>{config.brandName}</span>
            </h1>
            <p className={cn("text-white/70 mb-6 max-w-lg mx-auto", device === 'mobile' ? 'text-sm' : 'text-base')}>
              {config.hero.subtitle}
            </p>
            <a 
              href={config.hero.buttonUrl}
              className="inline-block px-6 py-3 text-sm font-medium text-white rounded-full hover:opacity-90 transition-opacity"
              style={{ backgroundColor: brandColor }}
            >
              {config.hero.buttonText}
            </a>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Eye size={18} />
            Preview Menu
          </CardTitle>
          <div className="flex gap-2 flex-wrap">
            {/* Settings Toggle */}
            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all",
                showSettings
                  ? "bg-accent text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900"
              )}
            >
              <Settings size={14} />
              Cấu hình
            </button>
            {/* Style Tabs */}
            <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
              {styles.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setPreviewStyle(id);
                    setMobileMenuOpen(false);
                    setExpandedMobileItems([]);
                    setHoveredItem(null);
                  }}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                    previewStyle === id
                      ? "bg-white dark:bg-slate-900 shadow-sm text-slate-900 dark:text-slate-100"
                      : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            {/* Device Tabs */}
            <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
              {devices.map(({ id, icon: Icon, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setDevice(id);
                    setMobileMenuOpen(false);
                  }}
                  className={cn(
                    "px-2 py-1.5 rounded-md text-xs font-medium flex items-center gap-1 transition-all",
                    device === id
                      ? "bg-white dark:bg-slate-900 shadow-sm text-slate-900 dark:text-slate-100"
                      : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                  )}
                  title={label}
                >
                  <Icon size={14} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700 space-y-4">
            {/* Brand & CTA */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Tên thương hiệu</label>
                <Input
                  value={config.brandName}
                  onChange={(e) => setConfig({ ...config, brandName: e.target.value })}
                  placeholder="YourBrand"
                  className="h-8 text-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={config.cta.show}
                    onChange={(e) => setConfig({ ...config, cta: { ...config.cta, show: e.target.checked } })}
                    className="w-3.5 h-3.5 rounded"
                  />
                  Nút CTA
                </label>
                {config.cta.show && (
                  <Input
                    value={config.cta.text}
                    onChange={(e) => setConfig({ ...config, cta: { ...config.cta, text: e.target.value } })}
                    placeholder="Liên hệ"
                    className="h-8 text-sm"
                  />
                )}
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">URL CTA</label>
                <Input
                  value={config.cta.url}
                  onChange={(e) => setConfig({ ...config, cta: { ...config.cta, url: e.target.value } })}
                  placeholder="/contact"
                  className="h-8 text-sm"
                  disabled={!config.cta.show}
                />
              </div>
            </div>

            {/* Topbar Settings - for With Topbar style */}
            <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
              <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                <span className="px-1.5 py-0.5 bg-slate-200 dark:bg-slate-700 rounded text-[10px]">With Topbar</span>
                Utility Bar
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={config.topbar.show}
                    onChange={(e) => setConfig({ ...config, topbar: { ...config.topbar, show: e.target.checked } })}
                    className="w-3.5 h-3.5 rounded"
                  />
                  Hiển thị Topbar
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={config.topbar.showTrackOrder}
                    onChange={(e) => setConfig({ ...config, topbar: { ...config.topbar, showTrackOrder: e.target.checked } })}
                    className="w-3.5 h-3.5 rounded"
                  />
                  Theo dõi đơn
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={config.topbar.showStoreSystem}
                    onChange={(e) => setConfig({ ...config, topbar: { ...config.topbar, showStoreSystem: e.target.checked } })}
                    className="w-3.5 h-3.5 rounded"
                  />
                  Hệ thống cửa hàng
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={config.search.show}
                    onChange={(e) => setConfig({ ...config, search: { ...config.search, show: e.target.checked } })}
                    className="w-3.5 h-3.5 rounded"
                  />
                  Tìm kiếm
                </label>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
                <Input
                  value={config.topbar.hotline}
                  onChange={(e) => setConfig({ ...config, topbar: { ...config.topbar, hotline: e.target.value } })}
                  placeholder="1900 1234"
                  className="h-8 text-sm"
                />
                <Input
                  value={config.topbar.email}
                  onChange={(e) => setConfig({ ...config, topbar: { ...config.topbar, email: e.target.value } })}
                  placeholder="contact@example.com"
                  className="h-8 text-sm"
                />
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={config.wishlist.show}
                    onChange={(e) => setConfig({ ...config, wishlist: { ...config.wishlist, show: e.target.checked } })}
                    className="w-3.5 h-3.5 rounded"
                  />
                  Yêu thích
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={config.cart.show}
                    onChange={(e) => setConfig({ ...config, cart: { ...config.cart, show: e.target.checked } })}
                    className="w-3.5 h-3.5 rounded"
                  />
                  Giỏ hàng
                </label>
              </div>
            </div>

            {/* Hero Settings - for Transparent style */}
            <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
              <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                <span className="px-1.5 py-0.5 bg-slate-200 dark:bg-slate-700 rounded text-[10px]">Transparent</span>
                Hero Section
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Input
                  value={config.hero.title}
                  onChange={(e) => setConfig({ ...config, hero: { ...config.hero, title: e.target.value } })}
                  placeholder="Chào mừng đến với"
                  className="h-8 text-sm"
                />
                <Input
                  value={config.hero.subtitle}
                  onChange={(e) => setConfig({ ...config, hero: { ...config.hero, subtitle: e.target.value } })}
                  placeholder="Khám phá sản phẩm tuyệt vời"
                  className="h-8 text-sm"
                />
                <Input
                  value={config.hero.buttonText}
                  onChange={(e) => setConfig({ ...config, hero: { ...config.hero, buttonText: e.target.value } })}
                  placeholder="Khám phá ngay"
                  className="h-8 text-sm"
                />
                <Input
                  value={config.hero.buttonUrl}
                  onChange={(e) => setConfig({ ...config, hero: { ...config.hero, buttonUrl: e.target.value } })}
                  placeholder="#"
                  className="h-8 text-sm"
                />
              </div>
            </div>
          </div>
        )}
      </CardHeader>
      <CardContent className="pt-0">
        <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-4 flex justify-center overflow-hidden">
          <div className={cn(
            "bg-white dark:bg-slate-900 rounded-lg shadow-lg overflow-hidden transition-all duration-300",
            deviceWidths[device]
          )}>
            {/* Browser Frame */}
            <div className="bg-slate-200 dark:bg-slate-700 px-3 py-2 flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex-1 mx-2">
                <div className="bg-white dark:bg-slate-800 rounded-md px-3 py-1 text-xs text-slate-400 truncate">
                  https://yoursite.com
                </div>
              </div>
            </div>

            {/* Menu Content based on style */}
            {previewStyle === 'classic' && renderClassicStyle()}
            {previewStyle === 'topbar' && renderTopbarStyle()}
            {previewStyle === 'transparent' && renderTransparentStyle()}

            {/* Content mockup for classic and centered styles */}
            {previewStyle !== 'transparent' && (
              <div className="p-4 space-y-3 bg-slate-50 dark:bg-slate-800/50">
                <div className="h-32 bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center">
                  <span className="text-slate-400 text-sm">Hero Section</span>
                </div>
                <div className={cn("grid gap-3", device === 'mobile' ? 'grid-cols-2' : 'grid-cols-4')}>
                  {[1,2,3,4].map(i => (
                    <div key={i} className="h-16 bg-slate-100 dark:bg-slate-800 rounded-lg"></div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>
            Style: <strong className="text-slate-700 dark:text-slate-300">{styles.find(s => s.id === previewStyle)?.label}</strong>
            {' • '}
            {device === 'desktop' && '1920px'}
            {device === 'tablet' && '768px'}
            {device === 'mobile' && '375px'}
          </span>
          <span>{items.filter(i => i.depth === 0).length} mục gốc • {items.length} tổng</span>
        </div>

        {/* Best Practices Tips */}
        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800">
          <h4 className="text-xs font-semibold text-blue-700 dark:text-blue-300 mb-2 flex items-center gap-1.5">
            <HelpCircle size={14} /> Best Practices
          </h4>
          <ul className="text-xs text-blue-600 dark:text-blue-400 space-y-1">
            {previewStyle === 'classic' && (
              <>
                <li>• Layout phổ biến nhất - Logo trái, menu phải, CTA button</li>
                <li>• Giữ tối đa 5-7 mục menu để dễ đọc</li>
                <li>• Hamburger menu cho mobile với animation mượt</li>
              </>
            )}
            {previewStyle === 'topbar' && (
              <>
                <li>• Utility bar tăng conversion (hotline, tracking, login)</li>
                <li>• Search bar nổi bật giúp user tìm kiếm nhanh</li>
                <li>• Phù hợp cho e-commerce, corporate websites</li>
              </>
            )}
            {previewStyle === 'transparent' && (
              <>
                <li>• Overlay trên hero section - tạo cảm giác hiện đại</li>
                <li>• Chuyển từ transparent sang solid khi scroll (sticky)</li>
                <li>• Dropdown với hiệu ứng glass/blur tăng tính thẩm mỹ</li>
              </>
            )}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

// --- HOME PAGE BUILDER (NEW CRUD) ---

const COMPONENT_TYPES = [
  { value: 'Hero', label: 'Hero Banner', icon: LayoutTemplate, description: 'Banner chính đầu trang' },
  { value: 'Stats', label: 'Thống kê', icon: AlertCircle, description: 'Số liệu nổi bật' },
  { value: 'ProductList', label: 'Danh sách Sản phẩm', icon: Package, description: 'Sản phẩm theo danh mục' },
  { value: 'ServiceList', label: 'Danh sách Dịch vụ', icon: Briefcase, description: 'Các dịch vụ cung cấp' },
  { value: 'Blog', label: 'Tin tức / Blog', icon: FileText, description: 'Bài viết mới nhất' },
  { value: 'Partners', label: 'Đối tác / Logos', icon: Users, description: 'Logo đối tác, khách hàng' },
  { value: 'CTA', label: 'Kêu gọi hành động (CTA)', icon: MousePointerClick, description: 'Nút đăng ký, mua ngay' },
  { value: 'FAQ', label: 'Câu hỏi thường gặp', icon: HelpCircle, description: 'Hỏi đáp' },
  { value: 'About', label: 'Về chúng tôi', icon: UserIcon, description: 'Giới thiệu ngắn gọn' },
  { value: 'Footer', label: 'Footer', icon: LayoutTemplate, description: 'Chân trang' },
  { value: 'Services', label: 'Dịch vụ chi tiết', icon: Briefcase, description: 'Mô tả dịch vụ' },
  { value: 'Benefits', label: 'Lợi ích', icon: Check, description: 'Tại sao chọn chúng tôi' },
  { value: 'Testimonials', label: 'Đánh giá / Review', icon: Star, description: 'Ý kiến khách hàng' },
  { value: 'TrustBadges', label: 'Chứng nhận', icon: Award, description: 'Giải thưởng, chứng chỉ' },
  { value: 'Pricing', label: 'Bảng giá', icon: Tag, description: 'Các gói dịch vụ' },
  { value: 'Gallery', label: 'Thư viện ảnh', icon: ImageIcon, description: 'Hình ảnh hoạt động' },
  { value: 'CaseStudy', label: 'Dự án thực tế', icon: FileText, description: 'Case study tiêu biểu' },
  { value: 'Career', label: 'Tuyển dụng', icon: Users, description: 'Vị trí đang tuyển' },
  { value: 'Contact', label: 'Liên hệ', icon: Phone, description: 'Form liên hệ, bản đồ' },
];

const HomeComponentsList = () => {
  const [components, setComponents] = useState(mockHomeComponents);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const sortedComponents = [...components].sort((a,b) => a.order - b.order);

  const toggleSelectAll = () => setSelectedIds(selectedIds.length === sortedComponents.length ? [] : sortedComponents.map(c => c.id));
  const toggleSelectItem = (id: string) => setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  const handleDelete = (id: string) => {
    if(confirm('Xóa component này khỏi trang chủ?')) {
      setComponents(prev => prev.filter(c => c.id !== id));
      toast.success("Đã xóa component");
    }
  };

  const handleBulkDelete = () => {
    if (confirm(`Xóa ${selectedIds.length} component đã chọn?`)) {
      setComponents(prev => prev.filter(c => !selectedIds.includes(c.id)));
      setSelectedIds([]);
      toast.success(`Đã xóa ${selectedIds.length} component`);
    }
  };

  const toggleActive = (id: string) => {
    setComponents(prev => prev.map(c => c.id === id ? { ...c, active: !c.active } : c));
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Giao diện Trang chủ</h1>
           <p className="text-sm text-slate-500 dark:text-slate-400">Quản lý các khối nội dung hiển thị trên trang chủ</p>
        </div>
        <Link to="/home-components/create"><Button className="gap-2 bg-accent"><Plus size={16}/> Thêm Component</Button></Link>
      </div>

      <BulkActionBar selectedCount={selectedIds.length} onDelete={handleBulkDelete} onClearSelection={() => setSelectedIds([])} />

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40px]"><SelectCheckbox checked={selectedIds.length === sortedComponents.length && sortedComponents.length > 0} onChange={toggleSelectAll} indeterminate={selectedIds.length > 0 && selectedIds.length < sortedComponents.length} /></TableHead>
              <TableHead className="w-[50px]">TT</TableHead>
              <TableHead>Tên Component</TableHead>
              <TableHead>Loại</TableHead>
              <TableHead className="text-center">Trạng thái</TableHead>
              <TableHead className="text-right">Hành động</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedComponents.map((comp, index) => {
              const TypeIcon = COMPONENT_TYPES.find(t => t.value === comp.type)?.icon || Grid;
              return (
                <TableRow key={comp.id} className={selectedIds.includes(comp.id) ? 'bg-accent/5' : ''}>
                  <TableCell><SelectCheckbox checked={selectedIds.includes(comp.id)} onChange={() => toggleSelectItem(comp.id)} /></TableCell>
                  <TableCell className="font-medium text-slate-500">{index + 1}</TableCell>
                  <TableCell>
                    <div className="font-medium">{comp.title}</div>
                    <div className="text-xs text-slate-400 truncate max-w-[300px]">{comp.preview}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="p-1 bg-slate-100 rounded">
                        <TypeIcon size={14} className="text-slate-600"/>
                      </div>
                      <span className="text-sm">{comp.type}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div 
                      className={cn("cursor-pointer inline-flex items-center justify-center rounded-full w-8 h-4 transition-colors", comp.active ? "bg-green-500" : "bg-slate-300")}
                      onClick={() => toggleActive(comp.id)}
                    >
                      <div className={cn("w-3 h-3 bg-white rounded-full transition-transform", comp.active ? "translate-x-2" : "-translate-x-2")}></div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Link to={`/home-components/${comp.id}/edit`}>
                        <Button variant="ghost" size="icon"><Edit size={16}/></Button>
                      </Link>
                      <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600" onClick={() => handleDelete(comp.id)}>
                        <Trash2 size={16}/>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
            {sortedComponents.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-slate-500">Chưa có component nào</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {sortedComponents.length > 0 && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-500">Hiển thị {sortedComponents.length} component</div>
        )}
      </Card>
    </div>
  );
};

// Helper Component for Visual Layout Selection
const LayoutOption = ({ value, label, current, onChange }: { value: string, label: string, current: string, onChange: (v: string) => void }) => (
  <div 
    onClick={() => onChange(value)}
    className={cn(
      "cursor-pointer border rounded-lg p-3 flex flex-col items-center gap-2 transition-all hover:bg-slate-50",
      current === value ? "border-accent bg-accent/5 ring-1 ring-accent" : "border-slate-200"
    )}
  >
     <div className="h-10 w-16 bg-white dark:bg-slate-900 border border-slate-100 rounded shadow-sm flex items-center justify-center overflow-hidden">
        {/* CSS representation of layouts */}
        {value === 'split-left' && (
          <div className="flex w-full h-full p-1 gap-1">
             <div className="w-1/2 bg-slate-200 rounded-sm"></div>
             <div className="w-1/2 flex flex-col gap-1 justify-center">
                <div className="w-full h-1 bg-slate-300 rounded-sm"></div>
                <div className="w-3/4 h-1 bg-slate-200 rounded-sm"></div>
             </div>
          </div>
        )}
        {value === 'split-right' && (
          <div className="flex w-full h-full p-1 gap-1">
             <div className="w-1/2 flex flex-col gap-1 justify-center items-end">
                <div className="w-full h-1 bg-slate-300 rounded-sm"></div>
                <div className="w-3/4 h-1 bg-slate-200 rounded-sm"></div>
             </div>
             <div className="w-1/2 bg-slate-200 rounded-sm"></div>
          </div>
        )}
        {value === 'center' && (
          <div className="flex flex-col w-full h-full p-1 gap-1 items-center justify-center">
             <div className="w-3/4 h-1 bg-slate-300 rounded-sm"></div>
             <div className="w-1/2 h-1 bg-slate-200 rounded-sm"></div>
             <div className="w-2/3 h-1 bg-slate-200 rounded-sm"></div>
          </div>
        )}
        {value === 'overlay' && (
          <div className="relative w-full h-full bg-slate-300">
             <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                <div className="w-3/4 h-1 bg-white/80 rounded-sm"></div>
             </div>
          </div>
        )}
     </div>
     <span className="text-xs font-medium text-slate-600">{label}</span>
  </div>
);

// --- HERO BANNER PREVIEW COMPONENT ---
type PreviewDevice = 'desktop' | 'tablet' | 'mobile';
type PreviewStyle = 'fullwidth' | 'overlay' | 'split';

const HeroBannerPreview = ({ 
  slides, 
  brandColor
}: { 
  slides: Array<{ id: number; image: string; link: string }>; 
  brandColor: string;
}) => {
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [previewStyle, setPreviewStyle] = useState<PreviewStyle>('fullwidth');
  const [currentSlide, setCurrentSlide] = useState(0);

  const deviceWidths = {
    desktop: 'w-full',
    tablet: 'w-[768px] max-w-full',
    mobile: 'w-[375px] max-w-full'
  };

  const devices = [
    { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
    { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
    { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' }
  ];

  const styles = [
    { id: 'fullwidth' as const, label: 'Slider' },
    { id: 'overlay' as const, label: 'Fade + Thumbs' },
    { id: 'split' as const, label: 'Bento Grid' }
  ];

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  const currentImage = slides[currentSlide]?.image;

  // Render Style 1: Full-width Slider
  const renderFullwidthStyle = () => (
    <div className={cn(
      "relative overflow-hidden",
      device === 'desktop' ? 'aspect-[1920/600]' : device === 'tablet' ? 'aspect-[768/400]' : 'aspect-[375/450]'
    )}>
      {slides.length > 0 ? (
        <>
          {slides.map((slide, idx) => (
            <div key={slide.id} className={cn(
              "absolute inset-0 transition-transform duration-500 ease-in-out",
              idx === currentSlide ? "translate-x-0" : idx < currentSlide ? "-translate-x-full" : "translate-x-full"
            )}>
              {slide.image ? (
                <img src={slide.image} alt={`Slide ${idx + 1}`} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center" style={{ backgroundColor: `${brandColor}15` }}>
                  <div className="w-16 h-16 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: `${brandColor}25` }}>
                    <ImageIcon size={32} style={{ color: brandColor }} />
                  </div>
                  <div className="text-sm font-medium text-slate-500">Banner #{idx + 1}</div>
                  <div className="text-xs text-slate-400 mt-1">1920x600px</div>
                </div>
              )}
            </div>
          ))}
          {slides.length > 1 && (
            <>
              <button type="button" onClick={prevSlide} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 shadow-lg flex items-center justify-center hover:bg-white transition-colors">
                <ChevronLeft size={16} />
              </button>
              <button type="button" onClick={nextSlide} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 shadow-lg flex items-center justify-center hover:bg-white transition-colors">
                <ChevronRight size={16} />
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {slides.map((_, idx) => (
                  <button key={idx} type="button" onClick={() => setCurrentSlide(idx)}
                    className={cn("w-2 h-2 rounded-full transition-all", idx === currentSlide ? "w-6" : "bg-white/50 hover:bg-white/80")}
                    style={idx === currentSlide ? { backgroundColor: brandColor } : {}} />
                ))}
              </div>
            </>
          )}
        </>
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-slate-50"><span className="text-slate-400 text-sm">Chưa có banner</span></div>
      )}
    </div>
  );

  // Render Style 2: Fade with thumbnails navigation
  const renderFadeStyle = () => (
    <div className={cn(
      "relative overflow-hidden",
      device === 'desktop' ? 'aspect-[1920/650]' : device === 'tablet' ? 'aspect-[768/450]' : 'aspect-[375/500]'
    )}>
      {/* Main slide with fade effect */}
      <div className="absolute inset-0">
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className={cn(
              "absolute inset-0 transition-opacity duration-700",
              idx === currentSlide ? "opacity-100" : "opacity-0"
            )}
          >
            {slide.image ? (
              <img src={slide.image} alt={`Slide ${idx + 1}`} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full" style={{ background: `linear-gradient(135deg, ${brandColor}20 0%, ${brandColor}40 100%)` }}>
                <div className="w-full h-full flex flex-col items-center justify-center">
                  <div className="w-16 h-16 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: `${brandColor}30` }}>
                    <ImageIcon size={32} style={{ color: brandColor }} />
                  </div>
                  <div className="text-sm font-medium text-slate-500">Banner #{idx + 1}</div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Thumbnail navigation at bottom */}
      {slides.length > 1 && (
        <div className={cn(
          "absolute bottom-0 left-0 right-0 p-3 flex justify-center gap-2",
          "bg-gradient-to-t from-black/50 to-transparent"
        )}>
          {slides.map((slide, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentSlide(idx)}
              className={cn(
                "rounded overflow-hidden transition-all border-2",
                idx === currentSlide ? "border-white scale-105" : "border-transparent opacity-70 hover:opacity-100",
                device === 'mobile' ? 'w-10 h-7' : 'w-14 h-9'
              )}
            >
              {slide.image ? (
                <img src={slide.image} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full" style={{ backgroundColor: brandColor }}></div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  // Render Style 3: Bento Grid (modern asymmetric layout)
  const renderBentoStyle = () => {
    const bentoSlides = slides.slice(0, 4);
    
    return (
      <div className={cn(
        "relative overflow-hidden p-4",
        device === 'desktop' ? 'aspect-[1920/600]' : device === 'tablet' ? 'aspect-[768/500]' : 'aspect-[375/600]'
      )}>
        {device === 'mobile' ? (
          // Mobile: 2x2 grid
          <div className="grid grid-cols-2 gap-3 h-full">
            {bentoSlides.slice(0, 4).map((slide, idx) => (
              <div key={slide.id} className="relative rounded-2xl overflow-hidden group cursor-pointer">
                {slide.image ? (
                  <img src={slide.image} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: `${brandColor}${10 + idx * 5}` }}>
                    <ImageIcon size={24} className="text-white/50" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            ))}
          </div>
        ) : (
          // Desktop/Tablet: Bento layout
          <div className="grid grid-cols-4 grid-rows-2 gap-3 h-full">
            {/* Large featured - spans 2 cols and 2 rows */}
            <div className="col-span-2 row-span-2 relative rounded-2xl overflow-hidden group cursor-pointer">
              {bentoSlides[0]?.image ? (
                <img src={bentoSlides[0].image} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center" style={{ backgroundColor: `${brandColor}15` }}>
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-3" style={{ backgroundColor: `${brandColor}25` }}>
                    <ImageIcon size={32} style={{ color: brandColor }} />
                  </div>
                  <span className="text-sm text-slate-400">Banner chính</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="text-white text-lg font-semibold">Banner #1</div>
                  {bentoSlides[0]?.link && (
                    <div className="flex items-center gap-1 text-white/80 text-sm mt-1">
                      <ExternalLink size={12} /> Xem chi tiết
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            {/* Top right - wide */}
            <div className="col-span-2 relative rounded-2xl overflow-hidden group cursor-pointer">
              {bentoSlides[1]?.image ? (
                <img src={bentoSlides[1].image} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              ) : (
                <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: `${brandColor}20` }}>
                  <ImageIcon size={24} className="text-white/50" />
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="text-white text-sm font-medium">Banner #2</span>
              </div>
            </div>
            
            {/* Bottom right - 2 small squares */}
            <div className="relative rounded-2xl overflow-hidden group cursor-pointer">
              {bentoSlides[2]?.image ? (
                <img src={bentoSlides[2].image} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              ) : (
                <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: `${brandColor}25` }}>
                  <ImageIcon size={20} className="text-white/50" />
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="text-white text-xs font-medium">#3</span>
              </div>
            </div>
            
            <div className="relative rounded-2xl overflow-hidden group cursor-pointer">
              {bentoSlides[3]?.image ? (
                <img src={bentoSlides[3].image} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              ) : (
                <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: `${brandColor}30` }}>
                  {slides.length > 4 ? (
                    <span className="text-white font-medium">+{slides.length - 4}</span>
                  ) : (
                    <ImageIcon size={20} className="text-white/50" />
                  )}
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="text-white text-xs font-medium">#4</span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Eye size={18} />
            Preview giao diện
          </CardTitle>
          <div className="flex gap-2">
            {/* Style Tabs */}
            <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
              {styles.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPreviewStyle(id)}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                    previewStyle === id
                      ? "bg-white dark:bg-slate-900 shadow-sm text-slate-900 dark:text-slate-100"
                      : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            {/* Device Tabs */}
            <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
              {devices.map(({ id, icon: Icon, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDevice(id)}
                  className={cn(
                    "px-2 py-1.5 rounded-md text-xs font-medium flex items-center gap-1 transition-all",
                    device === id
                      ? "bg-white dark:bg-slate-900 shadow-sm text-slate-900 dark:text-slate-100"
                      : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                  )}
                  title={label}
                >
                  <Icon size={14} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-4 flex justify-center overflow-hidden">
          <div className={cn(
            "bg-white dark:bg-slate-900 rounded-lg shadow-lg overflow-hidden transition-all duration-300",
            deviceWidths[device]
          )}>
            {/* Browser Frame */}
            <div className="bg-slate-200 dark:bg-slate-700 px-3 py-2 flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex-1 mx-2">
                <div className="bg-white dark:bg-slate-800 rounded-md px-3 py-1 text-xs text-slate-400 truncate">
                  https://yoursite.com
                </div>
              </div>
            </div>

            {/* Header Mockup */}
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: brandColor }}></div>
                <div className="w-20 h-3 bg-slate-200 dark:bg-slate-700 rounded"></div>
              </div>
              {device !== 'mobile' && (
                <div className="flex gap-4">
                  {[1,2,3,4].map(i => (<div key={i} className="w-12 h-2 bg-slate-100 dark:bg-slate-800 rounded"></div>))}
                </div>
              )}
              {device === 'mobile' && (
                <div className="w-6 h-4 flex flex-col gap-1">
                  <div className="h-0.5 bg-slate-400 rounded"></div>
                  <div className="h-0.5 bg-slate-400 rounded"></div>
                  <div className="h-0.5 bg-slate-400 rounded"></div>
                </div>
              )}
            </div>

            {/* Hero Content - Switch by style */}
            {previewStyle === 'fullwidth' && renderFullwidthStyle()}
            {previewStyle === 'overlay' && renderFadeStyle()}
            {previewStyle === 'split' && renderBentoStyle()}

            {/* Content below hero mockup */}
            <div className="p-4 space-y-3">
              <div className="flex gap-3">
                {[1,2,3,4].slice(0, device === 'mobile' ? 2 : device === 'tablet' ? 3 : 4).map(i => (
                  <div key={i} className="flex-1 h-20 bg-slate-100 dark:bg-slate-800 rounded-lg"></div>
                ))}
              </div>
              <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-1/3"></div>
              <div className="h-2 bg-slate-50 dark:bg-slate-800/50 rounded w-2/3"></div>
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>
            Style: <strong className="text-slate-700 dark:text-slate-300">{styles.find(s => s.id === previewStyle)?.label}</strong>
            {' • '}
            {device === 'desktop' && '1920px'}
            {device === 'tablet' && '768px'}
            {device === 'mobile' && '375px'}
          </span>
          <span>Slide {currentSlide + 1} / {slides.length || 1}</span>
        </div>
      </CardContent>
    </Card>
  );
};

// ============ STATS PREVIEW ============
type StatsItem = { value: string; label: string };
const StatsPreview = ({ 
  items, 
  brandColor 
}: { 
  items: StatsItem[]; 
  brandColor: string;
}) => {
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [previewStyle, setPreviewStyle] = useState<'horizontal' | 'cards' | 'icons'>('horizontal');

  const devices = [
    { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
    { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
    { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' }
  ];

  const styles = [
    { id: 'horizontal' as const, label: 'Thanh ngang' },
    { id: 'cards' as const, label: 'Cards' },
    { id: 'icons' as const, label: 'Icon Grid' }
  ];

  const deviceWidths = {
    desktop: 'w-full',
    tablet: 'w-[768px] max-w-full',
    mobile: 'w-[375px] max-w-full'
  };

  // Style 1: Horizontal bar
  const renderHorizontalStyle = () => (
    <div className={cn(
      "py-8 px-4",
      device === 'mobile' ? 'py-6' : ''
    )} style={{ backgroundColor: brandColor }}>
      <div className={cn(
        "flex items-center justify-center gap-8",
        device === 'mobile' ? 'flex-col gap-6' : device === 'tablet' ? 'gap-6' : 'gap-12'
      )}>
        {items.slice(0, device === 'mobile' ? 2 : 4).map((item, idx) => (
          <div key={idx} className="text-center text-white">
            <div className={cn(
              "font-bold",
              device === 'mobile' ? 'text-2xl' : 'text-3xl'
            )}>
              {item.value || '0'}
            </div>
            <div className={cn(
              "opacity-80",
              device === 'mobile' ? 'text-xs' : 'text-sm'
            )}>
              {item.label || 'Label'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Style 2: Cards
  const renderCardsStyle = () => (
    <div className={cn(
      "p-6",
      device === 'mobile' ? 'p-4' : ''
    )} style={{ backgroundColor: `${brandColor}08` }}>
      <div className={cn(
        "grid gap-4",
        device === 'mobile' ? 'grid-cols-2' : device === 'tablet' ? 'grid-cols-2' : 'grid-cols-4'
      )}>
        {items.slice(0, 4).map((item, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 text-center">
            <div className={cn(
              "font-bold mb-1",
              device === 'mobile' ? 'text-xl' : 'text-2xl'
            )} style={{ color: brandColor }}>
              {item.value || '0'}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {item.label || 'Label'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Style 3: Icon Grid with circles
  const renderIconsStyle = () => (
    <div className={cn(
      "p-8",
      device === 'mobile' ? 'p-4' : ''
    )}>
      <div className={cn(
        "grid gap-6",
        device === 'mobile' ? 'grid-cols-2 gap-4' : device === 'tablet' ? 'grid-cols-2' : 'grid-cols-4'
      )}>
        {items.slice(0, 4).map((item, idx) => (
          <div key={idx} className="flex flex-col items-center text-center">
            <div className={cn(
              "rounded-full flex items-center justify-center mb-3 font-bold text-white",
              device === 'mobile' ? 'w-14 h-14 text-lg' : 'w-20 h-20 text-2xl'
            )} style={{ backgroundColor: brandColor }}>
              {item.value || '0'}
            </div>
            <div className={cn(
              "text-slate-600 dark:text-slate-300",
              device === 'mobile' ? 'text-xs' : 'text-sm'
            )}>
              {item.label || 'Label'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Eye size={18} /> Preview Stats
          </CardTitle>
          <div className="flex items-center gap-4">
            {/* Style Tabs */}
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {styles.map((s) => (
                <button key={s.id} type="button" onClick={() => setPreviewStyle(s.id)}
                  className={cn("px-3 py-1 text-xs font-medium rounded-md transition-all",
                    previewStyle === s.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-500 hover:text-slate-700")}>
                  {s.label}
                </button>
              ))}
            </div>
            {/* Device Switcher */}
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {devices.map((d) => (
                <button key={d.id} type="button" onClick={() => setDevice(d.id)} title={d.label}
                  className={cn("p-1.5 rounded-md transition-all",
                    device === d.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-400 hover:text-slate-600")}>
                  <d.icon size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("mx-auto transition-all duration-300", deviceWidths[device])}>
          <div className="border rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-lg">
            {/* Browser Frame */}
            <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 flex items-center gap-2 border-b">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex-1 ml-4">
                <div className="bg-white dark:bg-slate-700 rounded-md px-3 py-1 text-xs text-slate-400 max-w-xs">
                  yoursite.com
                </div>
              </div>
            </div>

            {/* Stats Content */}
            {previewStyle === 'horizontal' && renderHorizontalStyle()}
            {previewStyle === 'cards' && renderCardsStyle()}
            {previewStyle === 'icons' && renderIconsStyle()}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>
            Style: <strong className="text-slate-700 dark:text-slate-300">{styles.find(s => s.id === previewStyle)?.label}</strong>
            {' • '}
            {device === 'desktop' && '1920px'}
            {device === 'tablet' && '768px'}
            {device === 'mobile' && '375px'}
          </span>
          <span>{items.filter(i => i.value || i.label).length} số liệu</span>
        </div>
      </CardContent>
    </Card>
  );
};

// ============ FAQ PREVIEW ============
type FaqItem = { id: number; question: string; answer: string };
const FaqPreview = ({ 
  items, 
  brandColor 
}: { 
  items: FaqItem[]; 
  brandColor: string;
}) => {
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [previewStyle, setPreviewStyle] = useState<'accordion' | 'cards' | 'two-column'>('accordion');
  const [openIndex, setOpenIndex] = useState(0);

  const devices = [
    { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
    { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
    { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' }
  ];

  const styles = [
    { id: 'accordion' as const, label: 'Accordion' },
    { id: 'cards' as const, label: 'Cards' },
    { id: 'two-column' as const, label: '2 Cột' }
  ];

  const deviceWidths = {
    desktop: 'w-full',
    tablet: 'w-[768px] max-w-full',
    mobile: 'w-[375px] max-w-full'
  };

  // Style 1: Accordion
  const renderAccordionStyle = () => (
    <div className={cn("p-6", device === 'mobile' ? 'p-4' : '')}>
      <h3 className={cn("font-bold text-center mb-6", device === 'mobile' ? 'text-lg' : 'text-xl')}>
        Câu hỏi thường gặp
      </h3>
      <div className="space-y-2 max-w-2xl mx-auto">
        {items.map((item, idx) => (
          <div key={item.id} className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenIndex(openIndex === idx ? -1 : idx)}
              className={cn(
                "w-full px-4 py-3 flex items-center justify-between text-left font-medium transition-colors",
                openIndex === idx ? "bg-slate-50 dark:bg-slate-800" : "hover:bg-slate-50 dark:hover:bg-slate-800",
                device === 'mobile' ? 'text-sm' : ''
              )}
            >
              <span>{item.question || `Câu hỏi ${idx + 1}`}</span>
              <ChevronRight size={16} className={cn("transition-transform", openIndex === idx && "rotate-90")} style={{ color: brandColor }} />
            </button>
            {openIndex === idx && (
              <div className={cn("px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700", device === 'mobile' ? 'text-sm' : 'text-sm')}>
                {item.answer || 'Câu trả lời...'}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  // Style 2: Cards
  const renderCardsStyle = () => (
    <div className={cn("p-6", device === 'mobile' ? 'p-4' : '')}>
      <h3 className={cn("font-bold text-center mb-6", device === 'mobile' ? 'text-lg' : 'text-xl')}>
        Câu hỏi thường gặp
      </h3>
      <div className={cn(
        "grid gap-4",
        device === 'mobile' ? 'grid-cols-1' : device === 'tablet' ? 'grid-cols-2' : 'grid-cols-2'
      )}>
        {items.slice(0, 4).map((item, idx) => (
          <div key={item.id} className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white text-sm font-bold" style={{ backgroundColor: brandColor }}>
                ?
              </div>
              <div>
                <h4 className={cn("font-medium mb-2", device === 'mobile' ? 'text-sm' : '')}>
                  {item.question || `Câu hỏi ${idx + 1}`}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {item.answer || 'Câu trả lời...'}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Style 3: Two Column
  const renderTwoColumnStyle = () => (
    <div className={cn("p-6", device === 'mobile' ? 'p-4' : '')}>
      <div className={cn(
        "grid gap-8",
        device === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'
      )}>
        <div>
          <h3 className={cn("font-bold mb-4", device === 'mobile' ? 'text-lg' : 'text-xl')} style={{ color: brandColor }}>
            Câu hỏi thường gặp
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            Tìm câu trả lời cho các thắc mắc phổ biến của bạn
          </p>
          <button className="px-4 py-2 rounded-lg text-sm text-white" style={{ backgroundColor: brandColor }}>
            Liên hệ hỗ trợ
          </button>
        </div>
        <div className="space-y-4">
          {items.slice(0, 3).map((item, idx) => (
            <div key={item.id} className="border-b border-slate-200 dark:border-slate-700 pb-4">
              <h4 className={cn("font-medium mb-1", device === 'mobile' ? 'text-sm' : '')}>
                {item.question || `Câu hỏi ${idx + 1}`}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {item.answer || 'Câu trả lời...'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Eye size={18} /> Preview FAQ
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {styles.map((s) => (
                <button key={s.id} type="button" onClick={() => setPreviewStyle(s.id)}
                  className={cn("px-3 py-1 text-xs font-medium rounded-md transition-all",
                    previewStyle === s.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-500 hover:text-slate-700")}>
                  {s.label}
                </button>
              ))}
            </div>
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {devices.map((d) => (
                <button key={d.id} type="button" onClick={() => setDevice(d.id)} title={d.label}
                  className={cn("p-1.5 rounded-md transition-all",
                    device === d.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-400 hover:text-slate-600")}>
                  <d.icon size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("mx-auto transition-all duration-300", deviceWidths[device])}>
          <div className="border rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-lg">
            <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 flex items-center gap-2 border-b">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex-1 ml-4">
                <div className="bg-white dark:bg-slate-700 rounded-md px-3 py-1 text-xs text-slate-400 max-w-xs">yoursite.com/faq</div>
              </div>
            </div>

            {previewStyle === 'accordion' && renderAccordionStyle()}
            {previewStyle === 'cards' && renderCardsStyle()}
            {previewStyle === 'two-column' && renderTwoColumnStyle()}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>
            Style: <strong className="text-slate-700 dark:text-slate-300">{styles.find(s => s.id === previewStyle)?.label}</strong>
            {' • '}
            {device === 'desktop' && '1920px'}
            {device === 'tablet' && '768px'}
            {device === 'mobile' && '375px'}
          </span>
          <span>{items.length} câu hỏi</span>
        </div>
      </CardContent>
    </Card>
  );
};

// ============ GALLERY PREVIEW (Partners, TrustBadges, Gallery) ============
type GalleryItem = { id: number; url: string; link: string };
const GalleryPreview = ({ 
  items, 
  brandColor,
  componentType
}: { 
  items: GalleryItem[]; 
  brandColor: string;
  componentType: 'Partners' | 'Gallery' | 'TrustBadges';
}) => {
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [previewStyle, setPreviewStyle] = useState<'slider' | 'grid' | 'marquee'>('slider');

  const devices = [
    { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
    { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
    { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' }
  ];

  const styles = [
    { id: 'slider' as const, label: 'Slider' },
    { id: 'grid' as const, label: 'Grid' },
    { id: 'marquee' as const, label: 'Split' }
  ];

  const deviceWidths = {
    desktop: 'w-full',
    tablet: 'w-[768px] max-w-full',
    mobile: 'w-[375px] max-w-full'
  };

  const titles = {
    Partners: 'Đối tác tin cậy',
    Gallery: 'Thư viện ảnh',
    TrustBadges: 'Chứng nhận & Giải thưởng'
  };

  // Style 1: Slider
  const renderSliderStyle = () => (
    <div className={cn("py-8 px-4", device === 'mobile' ? 'py-6' : '')}>
      <h3 className={cn("font-bold text-center mb-6", device === 'mobile' ? 'text-lg' : 'text-xl')}>
        {titles[componentType]}
      </h3>
      <div className="relative">
        <div className={cn(
          "flex gap-4 overflow-hidden",
          device === 'mobile' ? 'gap-3' : ''
        )}>
          {items.slice(0, device === 'mobile' ? 3 : device === 'tablet' ? 4 : 6).map((item, idx) => (
            <div key={item.id} className={cn(
              "flex-shrink-0 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center",
              componentType === 'Gallery' ? 'aspect-square' : 'aspect-[3/1]',
              device === 'mobile' ? 'w-24 h-16' : 'w-32 h-20'
            )}>
              {item.url ? (
                <img src={item.url} alt="" className="w-full h-full object-cover rounded-lg" />
              ) : (
                <ImageIcon size={24} className="text-slate-300" />
              )}
            </div>
          ))}
        </div>
        <button className="absolute left-0 top-1/2 -translate-y-1/2 w-8 h-8 bg-white shadow rounded-full flex items-center justify-center">
          <ChevronLeft size={16} />
        </button>
        <button className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-8 bg-white shadow rounded-full flex items-center justify-center">
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );

  // Style 2: Grid
  const renderGridStyle = () => (
    <div className={cn("py-8 px-4", device === 'mobile' ? 'py-6' : '')}>
      <h3 className={cn("font-bold text-center mb-6", device === 'mobile' ? 'text-lg' : 'text-xl')}>
        {titles[componentType]}
      </h3>
      <div className={cn(
        "grid gap-4",
        device === 'mobile' ? 'grid-cols-3 gap-2' : device === 'tablet' ? 'grid-cols-4' : 'grid-cols-6'
      )}>
        {items.slice(0, device === 'mobile' ? 6 : 6).map((item) => (
          <div key={item.id} className={cn(
            "bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center p-2 group hover:border-slate-300 transition-colors",
            componentType === 'Gallery' ? 'aspect-square' : 'aspect-[3/2]'
          )}>
            {item.url ? (
              <img src={item.url} alt="" className="w-full h-full object-cover rounded" />
            ) : (
              <ImageIcon size={20} className="text-slate-300" />
            )}
          </div>
        ))}
      </div>
    </div>
  );

  // Style 3: Split (heading left + logos right)
  const renderSplitStyle = () => (
    <div className={cn("py-10 px-6", device === 'mobile' ? 'py-6 px-4' : '')} style={{ backgroundColor: `${brandColor}03` }}>
      <div className={cn(
        "flex gap-8",
        device === 'mobile' ? 'flex-col' : 'items-center'
      )}>
        {/* Left side - Heading */}
        <div className={cn(
          "flex-shrink-0",
          device === 'mobile' ? 'text-center' : 'w-1/3'
        )}>
          <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: brandColor }}>
            {componentType === 'Partners' ? 'Đối tác' : componentType === 'TrustBadges' ? 'Chứng nhận' : 'Bộ sưu tập'}
          </p>
          <h3 className={cn("font-bold mb-3", device === 'mobile' ? 'text-lg' : 'text-xl')}>
            {titles[componentType]}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {componentType === 'Partners' 
              ? 'Được tin tưởng bởi các thương hiệu hàng đầu'
              : componentType === 'TrustBadges'
              ? 'Các giải thưởng và chứng nhận uy tín'
              : 'Khám phá bộ sưu tập hình ảnh của chúng tôi'}
          </p>
        </div>

        {/* Right side - Logo grid */}
        <div className={cn(
          "flex-1 grid gap-4",
          device === 'mobile' ? 'grid-cols-3' : 'grid-cols-3'
        )}>
          {items.slice(0, 6).map((item) => (
            <div 
              key={item.id}
              className={cn(
                "bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden group transition-all",
                "hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-md",
                componentType === 'Gallery' ? 'aspect-square' : 'aspect-[3/2] p-3'
              )}
            >
              {item.url ? (
                <img 
                  src={item.url} 
                  alt="" 
                  className={cn(
                    "transition-all duration-300",
                    componentType === 'Gallery' 
                      ? 'w-full h-full object-cover group-hover:scale-105' 
                      : 'max-h-full max-w-full object-contain grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100'
                  )} 
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-slate-300 group-hover:text-slate-400 transition-colors">
                  <ImageIcon size={componentType === 'Gallery' ? 28 : 22} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Eye size={18} /> Preview {componentType}
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {styles.map((s) => (
                <button key={s.id} type="button" onClick={() => setPreviewStyle(s.id)}
                  className={cn("px-3 py-1 text-xs font-medium rounded-md transition-all",
                    previewStyle === s.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-500 hover:text-slate-700")}>
                  {s.label}
                </button>
              ))}
            </div>
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {devices.map((d) => (
                <button key={d.id} type="button" onClick={() => setDevice(d.id)} title={d.label}
                  className={cn("p-1.5 rounded-md transition-all",
                    device === d.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-400 hover:text-slate-600")}>
                  <d.icon size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("mx-auto transition-all duration-300", deviceWidths[device])}>
          <div className="border rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-lg">
            <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 flex items-center gap-2 border-b">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex-1 ml-4">
                <div className="bg-white dark:bg-slate-700 rounded-md px-3 py-1 text-xs text-slate-400 max-w-xs">yoursite.com</div>
              </div>
            </div>

            {previewStyle === 'slider' && renderSliderStyle()}
            {previewStyle === 'grid' && renderGridStyle()}
            {previewStyle === 'marquee' && renderSplitStyle()}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>
            Style: <strong className="text-slate-700 dark:text-slate-300">{styles.find(s => s.id === previewStyle)?.label}</strong>
            {' • '}
            {device === 'desktop' && '1920px'}
            {device === 'tablet' && '768px'}
            {device === 'mobile' && '375px'}
          </span>
          <span>{items.length} ảnh</span>
        </div>
      </CardContent>
    </Card>
  );
};

// ============ TESTIMONIALS PREVIEW ============
type TestimonialItem = { id: number; name: string; role: string; content: string; avatar: string; rating: number };
const TestimonialsPreview = ({ 
  items, 
  brandColor 
}: { 
  items: TestimonialItem[]; 
  brandColor: string;
}) => {
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [previewStyle, setPreviewStyle] = useState<'cards' | 'slider' | 'masonry'>('cards');
  const [currentSlide, setCurrentSlide] = useState(0);

  const devices = [
    { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
    { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
    { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' }
  ];

  const styles = [
    { id: 'cards' as const, label: 'Cards' },
    { id: 'slider' as const, label: 'Slider' },
    { id: 'masonry' as const, label: 'Masonry' }
  ];

  const deviceWidths = {
    desktop: 'w-full',
    tablet: 'w-[768px] max-w-full',
    mobile: 'w-[375px] max-w-full'
  };

  const renderStars = (rating: number) => (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(star => (
        <Star key={star} size={12} className={star <= rating ? "text-yellow-400 fill-yellow-400" : "text-slate-300"} />
      ))}
    </div>
  );

  // Style 1: Cards Grid
  const renderCardsStyle = () => (
    <div className={cn("py-8 px-4", device === 'mobile' ? 'py-6' : '')}>
      <h3 className={cn("font-bold text-center mb-6", device === 'mobile' ? 'text-lg' : 'text-xl')}>
        Khách hàng nói gì về chúng tôi
      </h3>
      <div className={cn(
        "grid gap-4",
        device === 'mobile' ? 'grid-cols-1' : device === 'tablet' ? 'grid-cols-2' : 'grid-cols-3'
      )}>
        {items.slice(0, device === 'mobile' ? 2 : 3).map((item) => (
          <div key={item.id} className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
            {renderStars(item.rating)}
            <p className={cn("my-3 text-slate-600 dark:text-slate-300 line-clamp-3", device === 'mobile' ? 'text-sm' : 'text-sm')}>
              "{item.content || 'Nội dung đánh giá...'}"
            </p>
            <div className="flex items-center gap-3 pt-3 border-t border-slate-100 dark:border-slate-700">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold" style={{ backgroundColor: brandColor }}>
                {(item.name || 'U')[0]}
              </div>
              <div>
                <div className="font-medium text-sm">{item.name || 'Tên khách hàng'}</div>
                <div className="text-xs text-slate-500">{item.role || 'Chức vụ'}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Style 2: Slider (Large quote style)
  const renderSliderStyle = () => {
    const current = items[currentSlide] || items[0];
    return (
      <div className={cn("py-12 px-4 relative overflow-hidden", device === 'mobile' ? 'py-8' : '')}>
        {/* Background quote icon */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 text-[120px] leading-none font-serif opacity-5 pointer-events-none" style={{ color: brandColor }}>
          "
        </div>
        
        <div className="max-w-3xl mx-auto relative">
          {/* Main content card */}
          <div className={cn(
            "bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 text-center relative",
            device === 'mobile' ? 'p-5' : ''
          )} style={{ borderTop: `4px solid ${brandColor}` }}>
            {/* Stars */}
            <div className="flex justify-center mb-4">
              {renderStars(current?.rating || 5)}
            </div>
            
            {/* Quote */}
            <p className={cn(
              "text-slate-700 dark:text-slate-200 leading-relaxed mb-6",
              device === 'mobile' ? 'text-base' : 'text-lg'
            )}>
              "{current?.content || 'Nội dung đánh giá...'}"
            </p>
            
            {/* Author */}
            <div className="flex items-center justify-center gap-4">
              <div className="w-14 h-14 rounded-full flex items-center justify-center text-white text-lg font-bold shadow-lg" style={{ backgroundColor: brandColor }}>
                {(current?.name || 'U')[0]}
              </div>
              <div className="text-left">
                <div className="font-semibold text-slate-900 dark:text-white">{current?.name || 'Tên khách hàng'}</div>
                <div className="text-sm text-slate-500">{current?.role || 'Chức vụ'}</div>
              </div>
            </div>
          </div>
          
          {/* Navigation */}
          {items.length > 1 && (
            <div className="flex items-center justify-center gap-4 mt-6">
              <button 
                type="button" 
                onClick={() => setCurrentSlide(prev => prev === 0 ? items.length - 1 : prev - 1)}
                className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 shadow-md flex items-center justify-center hover:scale-105 transition-transform"
              >
                <ChevronLeft size={18} />
              </button>
              <div className="flex gap-2">
                {items.map((_, idx) => (
                  <button key={idx} type="button" onClick={() => setCurrentSlide(idx)}
                    className={cn("w-2.5 h-2.5 rounded-full transition-all", idx === currentSlide ? "w-8" : "bg-slate-300 hover:bg-slate-400")}
                    style={idx === currentSlide ? { backgroundColor: brandColor } : {}} />
                ))}
              </div>
              <button 
                type="button" 
                onClick={() => setCurrentSlide(prev => (prev + 1) % items.length)}
                className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 shadow-md flex items-center justify-center hover:scale-105 transition-transform"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Style 3: Masonry
  const renderMasonryStyle = () => (
    <div className={cn("py-8 px-4", device === 'mobile' ? 'py-6' : '')}>
      <h3 className={cn("font-bold text-center mb-6", device === 'mobile' ? 'text-lg' : 'text-xl')}>
        Khách hàng nói gì về chúng tôi
      </h3>
      <div className={cn(
        "columns-1 gap-4",
        device === 'tablet' && 'columns-2',
        device === 'desktop' && 'columns-3'
      )}>
        {items.slice(0, 4).map((item, idx) => (
          <div key={item.id} className={cn(
            "break-inside-avoid mb-4 bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-100 dark:border-slate-700",
            idx % 2 === 0 ? '' : 'pt-6'
          )}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: brandColor }}>
                {(item.name || 'U')[0]}
              </div>
              <div>
                <div className="font-medium text-sm">{item.name || 'Tên'}</div>
                <div className="text-xs text-slate-500">{item.role || 'Chức vụ'}</div>
              </div>
            </div>
            {renderStars(item.rating)}
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              "{item.content || 'Nội dung...'}"
            </p>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Eye size={18} /> Preview Testimonials
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {styles.map((s) => (
                <button key={s.id} type="button" onClick={() => setPreviewStyle(s.id)}
                  className={cn("px-3 py-1 text-xs font-medium rounded-md transition-all",
                    previewStyle === s.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-500 hover:text-slate-700")}>
                  {s.label}
                </button>
              ))}
            </div>
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {devices.map((d) => (
                <button key={d.id} type="button" onClick={() => setDevice(d.id)} title={d.label}
                  className={cn("p-1.5 rounded-md transition-all",
                    device === d.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-400 hover:text-slate-600")}>
                  <d.icon size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("mx-auto transition-all duration-300", deviceWidths[device])}>
          <div className="border rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-lg">
            <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 flex items-center gap-2 border-b">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex-1 ml-4">
                <div className="bg-white dark:bg-slate-700 rounded-md px-3 py-1 text-xs text-slate-400 max-w-xs">yoursite.com</div>
              </div>
            </div>

            {previewStyle === 'cards' && renderCardsStyle()}
            {previewStyle === 'slider' && renderSliderStyle()}
            {previewStyle === 'masonry' && renderMasonryStyle()}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>
            Style: <strong className="text-slate-700 dark:text-slate-300">{styles.find(s => s.id === previewStyle)?.label}</strong>
            {' • '}
            {device === 'desktop' && '1920px'}
            {device === 'tablet' && '768px'}
            {device === 'mobile' && '375px'}
          </span>
          <span>{items.length} đánh giá</span>
        </div>
      </CardContent>
    </Card>
  );
};

// ============ PRICING PREVIEW ============
type PricingPlan = { id: number; name: string; price: string; period: string; features: string[]; isPopular: boolean; buttonText: string; buttonLink: string };
const PricingPreview = ({ 
  plans, 
  brandColor 
}: { 
  plans: PricingPlan[]; 
  brandColor: string;
}) => {
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [previewStyle, setPreviewStyle] = useState<'cards' | 'horizontal' | 'minimal'>('cards');

  const devices = [
    { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
    { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
    { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' }
  ];

  const styles = [
    { id: 'cards' as const, label: 'Cards' },
    { id: 'horizontal' as const, label: 'Ngang' },
    { id: 'minimal' as const, label: 'Minimal' }
  ];

  const deviceWidths = {
    desktop: 'w-full',
    tablet: 'w-[768px] max-w-full',
    mobile: 'w-[375px] max-w-full'
  };

  // Style 1: Cards
  const renderCardsStyle = () => (
    <div className={cn("py-8 px-4", device === 'mobile' ? 'py-6' : '')}>
      <h3 className={cn("font-bold text-center mb-2", device === 'mobile' ? 'text-lg' : 'text-xl')}>
        Bảng giá dịch vụ
      </h3>
      <p className="text-center text-sm text-slate-500 mb-6">Chọn gói phù hợp với nhu cầu của bạn</p>
      <div className={cn(
        "grid gap-4",
        device === 'mobile' ? 'grid-cols-1' : device === 'tablet' ? 'grid-cols-2' : 'grid-cols-3'
      )}>
        {plans.slice(0, 3).map((plan) => (
          <div key={plan.id} className={cn(
            "bg-white dark:bg-slate-800 rounded-xl p-5 border-2 relative",
            plan.isPopular ? "border-accent shadow-lg scale-105" : "border-slate-200 dark:border-slate-700"
          )} style={plan.isPopular ? { borderColor: brandColor } : {}}>
            {plan.isPopular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-medium text-white" style={{ backgroundColor: brandColor }}>
                Phổ biến
              </div>
            )}
            <h4 className="font-semibold text-center">{plan.name || 'Tên gói'}</h4>
            <div className="text-center my-4">
              <span className={cn("font-bold", device === 'mobile' ? 'text-2xl' : 'text-3xl')} style={{ color: brandColor }}>
                {plan.price || '0'}đ
              </span>
              <span className="text-sm text-slate-500">{plan.period}</span>
            </div>
            <ul className="space-y-2 mb-4">
              {(plan.features.length > 0 ? plan.features : ['Tính năng 1', 'Tính năng 2']).slice(0, 4).map((f, idx) => (
                <li key={idx} className="flex items-center gap-2 text-sm">
                  <Check size={14} style={{ color: brandColor }} />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <button className={cn(
              "w-full py-2 rounded-lg font-medium text-sm",
              plan.isPopular ? "text-white" : "border"
            )} style={plan.isPopular ? { backgroundColor: brandColor } : { borderColor: brandColor, color: brandColor }}>
              {plan.buttonText || 'Chọn gói'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  // Style 2: Horizontal
  const renderHorizontalStyle = () => (
    <div className={cn("py-8 px-4", device === 'mobile' ? 'py-6' : '')}>
      <h3 className={cn("font-bold text-center mb-6", device === 'mobile' ? 'text-lg' : 'text-xl')}>
        Bảng giá dịch vụ
      </h3>
      <div className="space-y-3">
        {plans.slice(0, 3).map((plan) => (
          <div key={plan.id} className={cn(
            "bg-white dark:bg-slate-800 rounded-xl p-4 border flex items-center justify-between",
            device === 'mobile' ? 'flex-col gap-3 text-center' : '',
            plan.isPopular ? "border-accent" : "border-slate-200 dark:border-slate-700"
          )} style={plan.isPopular ? { borderColor: brandColor } : {}}>
            <div className={cn(device === 'mobile' ? '' : 'flex items-center gap-4')}>
              <h4 className="font-semibold">{plan.name || 'Tên gói'}</h4>
              {plan.isPopular && (
                <span className="px-2 py-0.5 rounded-full text-xs font-medium text-white" style={{ backgroundColor: brandColor }}>
                  Hot
                </span>
              )}
            </div>
            <div className="text-sm text-slate-500">
              {(plan.features.length > 0 ? plan.features : ['Tính năng']).slice(0, 2).join(' • ')}
            </div>
            <div className="flex items-center gap-4">
              <span className="font-bold text-lg" style={{ color: brandColor }}>
                {plan.price || '0'}đ<span className="text-sm font-normal text-slate-500">{plan.period}</span>
              </span>
              <button className="px-4 py-1.5 rounded-lg text-sm text-white" style={{ backgroundColor: brandColor }}>
                {plan.buttonText || 'Chọn'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Style 3: Minimal
  const renderMinimalStyle = () => (
    <div className={cn("py-10 px-4", device === 'mobile' ? 'py-6' : '')}>
      <h3 className={cn("font-bold text-center mb-2", device === 'mobile' ? 'text-lg' : 'text-xl')}>
        Bảng giá dịch vụ
      </h3>
      <p className="text-center text-sm text-slate-500 mb-8">Chọn gói phù hợp với nhu cầu của bạn</p>
      <div className={cn(
        "max-w-3xl mx-auto",
        device === 'mobile' ? '' : 'border rounded-2xl overflow-hidden'
      )}>
        {plans.slice(0, 3).map((plan, idx) => (
          <div 
            key={plan.id} 
            className={cn(
              "flex items-center gap-4 p-5 bg-white dark:bg-slate-800 transition-all",
              device === 'mobile' ? 'flex-col text-center rounded-xl border mb-3' : '',
              !device.includes('mobile') && idx !== plans.slice(0, 3).length - 1 && 'border-b border-slate-100 dark:border-slate-700',
              plan.isPopular && 'relative'
            )}
            style={plan.isPopular ? { backgroundColor: `${brandColor}08` } : {}}
          >
            {plan.isPopular && (
              <div className={cn(
                "absolute px-3 py-1 rounded-full text-xs font-medium text-white",
                device === 'mobile' ? '-top-2 left-1/2 -translate-x-1/2' : 'top-2 right-4'
              )} style={{ backgroundColor: brandColor }}>
                Phổ biến
              </div>
            )}
            <div className={cn("flex-1", device === 'mobile' ? 'pt-2' : '')}>
              <div className="flex items-center gap-3 mb-1">
                <h4 className="font-semibold text-base">{plan.name || 'Tên gói'}</h4>
              </div>
              <div className={cn("text-xs text-slate-500", device === 'mobile' ? '' : 'max-w-xs')}>
                {(plan.features.length > 0 ? plan.features : ['Tính năng']).slice(0, 2).join(' • ')}
              </div>
            </div>
            <div className={cn("flex items-center gap-4", device === 'mobile' ? 'flex-col gap-3 mt-3' : '')}>
              <div className="text-right">
                <span className="text-2xl font-bold" style={{ color: brandColor }}>
                  {plan.price || '0'}đ
                </span>
                <span className="text-sm text-slate-500">{plan.period}</span>
              </div>
              <button 
                className={cn(
                  "px-5 py-2 rounded-lg text-sm font-medium transition-all",
                  plan.isPopular ? "text-white shadow-md" : "border-2"
                )} 
                style={plan.isPopular 
                  ? { backgroundColor: brandColor } 
                  : { borderColor: brandColor, color: brandColor }
                }
              >
                {plan.buttonText || 'Chọn gói'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Eye size={18} /> Preview Pricing
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {styles.map((s) => (
                <button key={s.id} type="button" onClick={() => setPreviewStyle(s.id)}
                  className={cn("px-3 py-1 text-xs font-medium rounded-md transition-all",
                    previewStyle === s.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-500 hover:text-slate-700")}>
                  {s.label}
                </button>
              ))}
            </div>
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {devices.map((d) => (
                <button key={d.id} type="button" onClick={() => setDevice(d.id)} title={d.label}
                  className={cn("p-1.5 rounded-md transition-all",
                    device === d.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-400 hover:text-slate-600")}>
                  <d.icon size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("mx-auto transition-all duration-300", deviceWidths[device])}>
          <div className="border rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-lg">
            <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 flex items-center gap-2 border-b">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex-1 ml-4">
                <div className="bg-white dark:bg-slate-700 rounded-md px-3 py-1 text-xs text-slate-400 max-w-xs">yoursite.com/pricing</div>
              </div>
            </div>

            {previewStyle === 'cards' && renderCardsStyle()}
            {previewStyle === 'horizontal' && renderHorizontalStyle()}
            {previewStyle === 'minimal' && renderMinimalStyle()}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>
            Style: <strong className="text-slate-700 dark:text-slate-300">{styles.find(s => s.id === previewStyle)?.label}</strong>
            {' • '}
            {device === 'desktop' && '1920px'}
            {device === 'tablet' && '768px'}
            {device === 'mobile' && '375px'}
          </span>
          <span>{plans.length} gói</span>
        </div>
      </CardContent>
    </Card>
  );
};

// ============ SERVICES/BENEFITS PREVIEW ============
type ServiceItem = { id: number; icon: string; title: string; description: string };
const ServicesPreview = ({ 
  items, 
  brandColor,
  componentType
}: { 
  items: ServiceItem[]; 
  brandColor: string;
  componentType: 'Services' | 'Benefits';
}) => {
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [previewStyle, setPreviewStyle] = useState<'grid' | 'list' | 'icons'>('grid');

  const devices = [
    { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
    { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
    { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' }
  ];

  const styles = [
    { id: 'grid' as const, label: 'Grid' },
    { id: 'list' as const, label: 'List' },
    { id: 'icons' as const, label: 'Icon Center' }
  ];

  const deviceWidths = {
    desktop: 'w-full',
    tablet: 'w-[768px] max-w-full',
    mobile: 'w-[375px] max-w-full'
  };

  const titles = {
    Services: 'Dịch vụ của chúng tôi',
    Benefits: 'Tại sao chọn chúng tôi'
  };

  // Style 1: Grid
  const renderGridStyle = () => (
    <div className={cn("py-8 px-4", device === 'mobile' ? 'py-6' : '')}>
      <h3 className={cn("font-bold text-center mb-6", device === 'mobile' ? 'text-lg' : 'text-xl')}>
        {titles[componentType]}
      </h3>
      <div className={cn(
        "grid gap-4",
        device === 'mobile' ? 'grid-cols-1' : device === 'tablet' ? 'grid-cols-2' : 'grid-cols-3'
      )}>
        {items.slice(0, device === 'mobile' ? 3 : 6).map((item) => (
          <div key={item.id} className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: `${brandColor}15` }}>
              <Star size={24} style={{ color: brandColor }} />
            </div>
            <h4 className="font-semibold mb-2">{item.title || 'Tiêu đề'}</h4>
            <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2">
              {item.description || 'Mô tả dịch vụ...'}
            </p>
          </div>
        ))}
      </div>
    </div>
  );

  // Style 2: List
  const renderListStyle = () => (
    <div className={cn("py-8 px-4", device === 'mobile' ? 'py-6' : '')}>
      <h3 className={cn("font-bold text-center mb-6", device === 'mobile' ? 'text-lg' : 'text-xl')}>
        {titles[componentType]}
      </h3>
      <div className="max-w-2xl mx-auto space-y-4">
        {items.slice(0, 4).map((item, idx) => (
          <div key={item.id} className="flex gap-4 items-start p-4 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-white font-bold" style={{ backgroundColor: brandColor }}>
              {idx + 1}
            </div>
            <div>
              <h4 className="font-semibold mb-1">{item.title || 'Tiêu đề'}</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {item.description || 'Mô tả...'}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Style 3: Icon Center
  const renderIconsStyle = () => (
    <div className={cn("py-10 px-4", device === 'mobile' ? 'py-6' : '')} style={{ backgroundColor: `${brandColor}05` }}>
      <h3 className={cn("font-bold text-center mb-8", device === 'mobile' ? 'text-lg' : 'text-xl')}>
        {titles[componentType]}
      </h3>
      <div className={cn(
        "grid gap-8",
        device === 'mobile' ? 'grid-cols-2 gap-4' : device === 'tablet' ? 'grid-cols-3' : 'grid-cols-4'
      )}>
        {items.slice(0, device === 'mobile' ? 4 : 4).map((item) => (
          <div key={item.id} className="text-center">
            <div className={cn(
              "rounded-full flex items-center justify-center mx-auto mb-3",
              device === 'mobile' ? 'w-12 h-12' : 'w-16 h-16'
            )} style={{ backgroundColor: brandColor }}>
              <Star size={device === 'mobile' ? 20 : 28} className="text-white" />
            </div>
            <h4 className={cn("font-semibold mb-1", device === 'mobile' ? 'text-sm' : '')}>
              {item.title || 'Tiêu đề'}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
              {item.description || 'Mô tả...'}
            </p>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Eye size={18} /> Preview {componentType}
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {styles.map((s) => (
                <button key={s.id} type="button" onClick={() => setPreviewStyle(s.id)}
                  className={cn("px-3 py-1 text-xs font-medium rounded-md transition-all",
                    previewStyle === s.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-500 hover:text-slate-700")}>
                  {s.label}
                </button>
              ))}
            </div>
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {devices.map((d) => (
                <button key={d.id} type="button" onClick={() => setDevice(d.id)} title={d.label}
                  className={cn("p-1.5 rounded-md transition-all",
                    device === d.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-400 hover:text-slate-600")}>
                  <d.icon size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("mx-auto transition-all duration-300", deviceWidths[device])}>
          <div className="border rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-lg">
            <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 flex items-center gap-2 border-b">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex-1 ml-4">
                <div className="bg-white dark:bg-slate-700 rounded-md px-3 py-1 text-xs text-slate-400 max-w-xs">yoursite.com</div>
              </div>
            </div>

            {previewStyle === 'grid' && renderGridStyle()}
            {previewStyle === 'list' && renderListStyle()}
            {previewStyle === 'icons' && renderIconsStyle()}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>
            Style: <strong className="text-slate-700 dark:text-slate-300">{styles.find(s => s.id === previewStyle)?.label}</strong>
            {' • '}
            {device === 'desktop' && '1920px'}
            {device === 'tablet' && '768px'}
            {device === 'mobile' && '375px'}
          </span>
          <span>{items.length} mục</span>
        </div>
      </CardContent>
    </Card>
  );
};

// ============ BENEFITS PREVIEW (Why Choose Us - Different from Services) ============
type BenefitItem = { id: number; icon: string; title: string; description: string };
const BenefitsPreview = ({ 
  items, 
  brandColor
}: { 
  items: BenefitItem[]; 
  brandColor: string;
}) => {
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [previewStyle, setPreviewStyle] = useState<'timeline' | 'comparison' | 'highlights'>('timeline');

  const devices = [
    { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
    { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
    { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' }
  ];

  const styles = [
    { id: 'timeline' as const, label: 'Timeline' },
    { id: 'comparison' as const, label: 'Zigzag' },
    { id: 'highlights' as const, label: 'Checklist' }
  ];

  const deviceWidths = {
    desktop: 'w-full',
    tablet: 'w-[768px] max-w-full',
    mobile: 'w-[375px] max-w-full'
  };

  // Style 1: Timeline (vertical path with dots)
  const renderTimelineStyle = () => (
    <div className={cn("py-10 px-6", device === 'mobile' ? 'py-6 px-4' : '')}>
      <div className="text-center mb-8">
        <p className="text-sm font-medium mb-2" style={{ color: brandColor }}>TẠI SAO CHỌN CHÚNG TÔI</p>
        <h3 className={cn("font-bold", device === 'mobile' ? 'text-lg' : 'text-2xl')}>
          Hành trình cùng bạn
        </h3>
      </div>
      
      <div className="relative max-w-2xl mx-auto">
        {/* Timeline line */}
        <div className="absolute left-6 top-0 bottom-0 w-0.5" style={{ backgroundColor: `${brandColor}30` }}></div>
        
        <div className="space-y-6">
          {items.slice(0, 4).map((item, idx) => (
            <div key={item.id} className="relative flex gap-6 pl-2">
              {/* Timeline dot */}
              <div className="relative z-10 flex-shrink-0">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold" 
                  style={{ backgroundColor: brandColor }}>
                  {idx + 1}
                </div>
              </div>
              
              {/* Content card */}
              <div className="flex-1 bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
                <h4 className="font-semibold mb-1">{item.title || `Bước ${idx + 1}`}</h4>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {item.description || 'Mô tả lợi ích...'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Style 2: Zigzag (alternating left/right layout)
  const renderZigzagStyle = () => (
    <div className={cn("py-10 px-6", device === 'mobile' ? 'py-6 px-4' : '')}>
      <div className="text-center mb-8">
        <p className="text-sm font-medium mb-2" style={{ color: brandColor }}>TẠI SAO CHỌN CHÚNG TÔI</p>
        <h3 className={cn("font-bold", device === 'mobile' ? 'text-lg' : 'text-2xl')}>
          Lợi ích khi hợp tác
        </h3>
      </div>
      
      <div className="max-w-3xl mx-auto space-y-6">
        {items.slice(0, 4).map((item, idx) => (
          <div 
            key={item.id} 
            className={cn(
              "flex items-center gap-6",
              device === 'mobile' ? 'flex-col text-center' : idx % 2 === 1 ? 'flex-row-reverse' : ''
            )}
          >
            {/* Icon box */}
            <div 
              className={cn(
                "flex-shrink-0 rounded-2xl flex items-center justify-center",
                device === 'mobile' ? 'w-16 h-16' : 'w-24 h-24'
              )}
              style={{ backgroundColor: `${brandColor}15` }}
            >
              <Star size={device === 'mobile' ? 28 : 40} style={{ color: brandColor }} />
            </div>
            
            {/* Content */}
            <div className={cn("flex-1", device !== 'mobile' && idx % 2 === 1 ? 'text-right' : '')}>
              <h4 className="font-semibold text-lg mb-2">{item.title || `Lợi ích ${idx + 1}`}</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {item.description || 'Mô tả chi tiết lợi ích...'}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Style 3: Checklist (clean list with checkmarks)
  const renderChecklistStyle = () => (
    <div className={cn("py-10 px-6", device === 'mobile' ? 'py-6 px-4' : '')}>
      <div className={cn(
        "max-w-4xl mx-auto rounded-2xl overflow-hidden",
        device === 'mobile' ? '' : 'flex'
      )}>
        {/* Left side - branded */}
        <div 
          className={cn(
            "p-6 text-white",
            device === 'mobile' ? 'text-center' : 'w-2/5'
          )}
          style={{ backgroundColor: brandColor }}
        >
          <p className="text-sm opacity-80 mb-2">TẠI SAO CHỌN</p>
          <h3 className={cn("font-bold mb-4", device === 'mobile' ? 'text-xl' : 'text-2xl')}>
            Chúng tôi?
          </h3>
          <p className="text-sm opacity-80">
            Những lý do khiến bạn tin tưởng lựa chọn dịch vụ của chúng tôi
          </p>
        </div>
        
        {/* Right side - checklist */}
        <div className={cn(
          "bg-white dark:bg-slate-800 p-6",
          device === 'mobile' ? '' : 'flex-1'
        )}>
          <ul className="space-y-4">
            {items.slice(0, 5).map((item, idx) => (
              <li key={item.id} className="flex items-start gap-3 group">
                <div 
                  className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform"
                  style={{ backgroundColor: `${brandColor}15` }}
                >
                  <Check size={14} style={{ color: brandColor }} />
                </div>
                <div>
                  <h4 className="font-medium">{item.title || `Lợi ích ${idx + 1}`}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.description || 'Mô tả...'}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Eye size={18} /> Preview Lợi ích
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {styles.map((s) => (
                <button key={s.id} type="button" onClick={() => setPreviewStyle(s.id)}
                  className={cn("px-3 py-1 text-xs font-medium rounded-md transition-all",
                    previewStyle === s.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-500 hover:text-slate-700")}>
                  {s.label}
                </button>
              ))}
            </div>
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {devices.map((d) => (
                <button key={d.id} type="button" onClick={() => setDevice(d.id)} title={d.label}
                  className={cn("p-1.5 rounded-md transition-all",
                    device === d.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-400 hover:text-slate-600")}>
                  <d.icon size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("mx-auto transition-all duration-300", deviceWidths[device])}>
          <div className="border rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-lg">
            <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 flex items-center gap-2 border-b">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex-1 ml-4">
                <div className="bg-white dark:bg-slate-700 rounded-md px-3 py-1 text-xs text-slate-400 max-w-xs">yoursite.com/why-us</div>
              </div>
            </div>

            {previewStyle === 'timeline' && renderTimelineStyle()}
            {previewStyle === 'comparison' && renderZigzagStyle()}
            {previewStyle === 'highlights' && renderChecklistStyle()}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>
            Style: <strong className="text-slate-700 dark:text-slate-300">{styles.find(s => s.id === previewStyle)?.label}</strong>
            {' • '}
            {device === 'desktop' && '1920px'}
            {device === 'tablet' && '768px'}
            {device === 'mobile' && '375px'}
          </span>
          <span>{items.length} lợi ích</span>
        </div>
      </CardContent>
    </Card>
  );
};

// ============ ABOUT PREVIEW ============
type AboutConfig = {
  layout: string;
  subHeading: string;
  heading: string;
  description: string;
  image: string;
  stats: Array<{ id: number; value: string; label: string }>;
  buttonText: string;
  buttonLink: string;
};
const AboutPreview = ({ 
  config, 
  brandColor 
}: { 
  config: AboutConfig; 
  brandColor: string;
}) => {
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [previewStyle, setPreviewStyle] = useState<'split' | 'center' | 'overlay'>('split');

  const devices = [
    { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
    { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
    { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' }
  ];

  const styles = [
    { id: 'split' as const, label: 'Split' },
    { id: 'center' as const, label: 'Cards' },
    { id: 'overlay' as const, label: 'Overlay' }
  ];

  const deviceWidths = {
    desktop: 'w-full',
    tablet: 'w-[768px] max-w-full',
    mobile: 'w-[375px] max-w-full'
  };

  // Style 1: Split
  const renderSplitStyle = () => (
    <div className={cn(
      "flex gap-8",
      device === 'mobile' ? 'flex-col p-4' : 'p-8'
    )}>
      <div className={cn("flex-1", device === 'mobile' ? 'order-2' : '')}>
        {config.subHeading && (
          <p className="text-sm font-medium mb-2" style={{ color: brandColor }}>
            {config.subHeading}
          </p>
        )}
        <h2 className={cn("font-bold mb-4", device === 'mobile' ? 'text-xl' : 'text-2xl')}>
          {config.heading || 'Về chúng tôi'}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-4">
          {config.description || 'Mô tả về công ty...'}
        </p>
        {config.stats.length > 0 && (
          <div className={cn("flex gap-6 mb-4", device === 'mobile' ? 'gap-4' : '')}>
            {config.stats.slice(0, 3).map((stat) => (
              <div key={stat.id}>
                <div className="font-bold text-xl" style={{ color: brandColor }}>{stat.value}</div>
                <div className="text-xs text-slate-500">{stat.label}</div>
              </div>
            ))}
          </div>
        )}
        {config.buttonText && (
          <button className="px-5 py-2 rounded-lg text-white text-sm" style={{ backgroundColor: brandColor }}>
            {config.buttonText}
          </button>
        )}
      </div>
      <div className={cn("flex-1", device === 'mobile' ? 'order-1' : '')}>
        <div className="aspect-video rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
          {config.image ? (
            <img src={config.image} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ImageIcon size={32} className="text-slate-300" />
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // Style 2: Cards (Stats focus with image grid)
  const renderCardsStyle = () => (
    <div className={cn("py-10 px-4", device === 'mobile' ? 'py-6' : '')} style={{ backgroundColor: `${brandColor}05` }}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className={cn("text-center mb-8", device === 'mobile' ? 'mb-6' : '')}>
          {config.subHeading && (
            <p className="text-sm font-medium mb-2" style={{ color: brandColor }}>
              {config.subHeading}
            </p>
          )}
          <h2 className={cn("font-bold", device === 'mobile' ? 'text-xl' : 'text-2xl')}>
            {config.heading || 'Về chúng tôi'}
          </h2>
        </div>

        {/* Main content grid */}
        <div className={cn("grid gap-4", device === 'mobile' ? 'grid-cols-1' : 'grid-cols-3')}>
          {/* Image card - spans 2 cols on desktop */}
          <div className={cn(
            "rounded-2xl overflow-hidden",
            device === 'mobile' ? 'aspect-video' : 'col-span-2 row-span-2'
          )}>
            {config.image ? (
              <img src={config.image} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: `${brandColor}15` }}>
                <ImageIcon size={48} style={{ color: brandColor }} className="opacity-50" />
              </div>
            )}
          </div>

          {/* Stats cards */}
          {config.stats.slice(0, 2).map((stat, idx) => (
            <div key={stat.id} className={cn(
              "bg-white dark:bg-slate-800 rounded-2xl p-5 flex flex-col justify-center",
              device === 'mobile' ? 'text-center' : ''
            )} style={{ borderLeft: `4px solid ${brandColor}` }}>
              <div className={cn("font-bold mb-1", device === 'mobile' ? 'text-2xl' : 'text-3xl')} style={{ color: brandColor }}>
                {stat.value || '0'}
              </div>
              <div className="text-sm text-slate-500 dark:text-slate-400">{stat.label || 'Label'}</div>
            </div>
          ))}
        </div>

        {/* Description + Button */}
        <div className={cn("mt-6 text-center", device === 'mobile' ? 'mt-4' : '')}>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-4">
            {config.description || 'Mô tả về công ty...'}
          </p>
          {config.buttonText && (
            <button className="px-6 py-2.5 rounded-full text-white font-medium" style={{ backgroundColor: brandColor }}>
              {config.buttonText}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  // Style 3: Overlay
  const renderOverlayStyle = () => (
    <div className="relative">
      <div className={cn("aspect-[21/9]", device === 'mobile' ? 'aspect-[4/3]' : '')}>
        {config.image ? (
          <img src={config.image} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full" style={{ backgroundColor: `${brandColor}20` }}></div>
        )}
        <div className="absolute inset-0 bg-black/50"></div>
      </div>
      <div className={cn(
        "absolute inset-0 flex flex-col justify-center text-white",
        device === 'mobile' ? 'p-4 text-center' : 'p-12'
      )}>
        {config.subHeading && (
          <p className="text-sm font-medium mb-2 opacity-80">{config.subHeading}</p>
        )}
        <h2 className={cn("font-bold mb-4", device === 'mobile' ? 'text-xl' : 'text-3xl')}>
          {config.heading || 'Về chúng tôi'}
        </h2>
        <p className={cn("text-sm opacity-80 mb-4", device === 'mobile' ? '' : 'max-w-lg')}>
          {config.description || 'Mô tả...'}
        </p>
        {config.buttonText && (
          <div className={device === 'mobile' ? '' : ''}>
            <button className="px-5 py-2 rounded-lg text-white border border-white/30 hover:bg-white/10 transition-colors text-sm">
              {config.buttonText}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Eye size={18} /> Preview About
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {styles.map((s) => (
                <button key={s.id} type="button" onClick={() => setPreviewStyle(s.id)}
                  className={cn("px-3 py-1 text-xs font-medium rounded-md transition-all",
                    previewStyle === s.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-500 hover:text-slate-700")}>
                  {s.label}
                </button>
              ))}
            </div>
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {devices.map((d) => (
                <button key={d.id} type="button" onClick={() => setDevice(d.id)} title={d.label}
                  className={cn("p-1.5 rounded-md transition-all",
                    device === d.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-400 hover:text-slate-600")}>
                  <d.icon size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("mx-auto transition-all duration-300", deviceWidths[device])}>
          <div className="border rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-lg">
            <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 flex items-center gap-2 border-b">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex-1 ml-4">
                <div className="bg-white dark:bg-slate-700 rounded-md px-3 py-1 text-xs text-slate-400 max-w-xs">yoursite.com/about</div>
              </div>
            </div>

            {previewStyle === 'split' && renderSplitStyle()}
            {previewStyle === 'center' && renderCardsStyle()}
            {previewStyle === 'overlay' && renderOverlayStyle()}
          </div>
        </div>

        <div className="mt-3 text-xs text-slate-500">
          Style: <strong className="text-slate-700 dark:text-slate-300">{styles.find(s => s.id === previewStyle)?.label}</strong>
          {' • '}
          {device === 'desktop' && '1920px'}
          {device === 'tablet' && '768px'}
          {device === 'mobile' && '375px'}
        </div>
      </CardContent>
    </Card>
  );
};

// ============ CTA PREVIEW ============
type CtaConfig = {
  title: string;
  description: string;
  buttonText: string;
  buttonLink: string;
  secondaryButtonText: string;
  secondaryButtonLink: string;
};
const CtaPreview = ({ config, brandColor }: { config: CtaConfig; brandColor: string }) => {
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [previewStyle, setPreviewStyle] = useState<'banner' | 'split' | 'minimal'>('banner');

  const devices = [
    { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
    { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
    { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' }
  ];

  const styles = [
    { id: 'banner' as const, label: 'Banner' },
    { id: 'split' as const, label: 'Split' },
    { id: 'minimal' as const, label: 'Minimal' }
  ];

  const deviceWidths = {
    desktop: 'w-full',
    tablet: 'w-[768px] max-w-full',
    mobile: 'w-[375px] max-w-full'
  };

  // Style 1: Banner
  const renderBannerStyle = () => (
    <div className={cn("py-12 px-4 text-center text-white", device === 'mobile' ? 'py-8' : '')} style={{ backgroundColor: brandColor }}>
      <h2 className={cn("font-bold mb-3", device === 'mobile' ? 'text-xl' : 'text-2xl')}>
        {config.title || 'Sẵn sàng bắt đầu?'}
      </h2>
      <p className={cn("opacity-90 mb-6", device === 'mobile' ? 'text-sm' : '')}>
        {config.description || 'Đăng ký ngay hôm nay để nhận ưu đãi đặc biệt'}
      </p>
      <div className={cn("flex gap-3 justify-center", device === 'mobile' ? 'flex-col items-center' : '')}>
        <button className="px-6 py-2.5 bg-white rounded-lg font-medium" style={{ color: brandColor }}>
          {config.buttonText || 'Đăng ký ngay'}
        </button>
        {config.secondaryButtonText && (
          <button className="px-6 py-2.5 border border-white/30 rounded-lg">
            {config.secondaryButtonText}
          </button>
        )}
      </div>
    </div>
  );

  // Style 2: Split
  const renderSplitStyle = () => (
    <div className={cn("flex items-center", device === 'mobile' ? 'flex-col p-4 text-center' : 'p-8')} style={{ backgroundColor: `${brandColor}08` }}>
      <div className="flex-1">
        <h2 className={cn("font-bold mb-2", device === 'mobile' ? 'text-xl' : 'text-2xl')}>
          {config.title || 'Sẵn sàng bắt đầu?'}
        </h2>
        <p className="text-slate-600 dark:text-slate-400 text-sm">
          {config.description || 'Đăng ký ngay hôm nay để nhận ưu đãi đặc biệt'}
        </p>
      </div>
      <div className={cn("flex gap-3", device === 'mobile' ? 'mt-4' : '')}>
        <button className="px-5 py-2 rounded-lg text-white" style={{ backgroundColor: brandColor }}>
          {config.buttonText || 'Đăng ký'}
        </button>
        {config.secondaryButtonText && (
          <button className="px-5 py-2 rounded-lg border" style={{ borderColor: brandColor, color: brandColor }}>
            {config.secondaryButtonText}
          </button>
        )}
      </div>
    </div>
  );

  // Style 3: Minimal
  const renderMinimalStyle = () => (
    <div className={cn("py-8 px-4 text-center", device === 'mobile' ? 'py-6' : '')}>
      <p className="text-slate-500 dark:text-slate-400 text-sm mb-2">{config.description || 'Bạn cần hỗ trợ?'}</p>
      <h2 className={cn("font-bold mb-4", device === 'mobile' ? 'text-lg' : 'text-xl')}>
        {config.title || 'Liên hệ với chúng tôi ngay'}
      </h2>
      <button className="px-8 py-3 rounded-full text-white font-medium" style={{ backgroundColor: brandColor }}>
        {config.buttonText || 'Liên hệ ngay'} →
      </button>
    </div>
  );

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Eye size={18} /> Preview CTA
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {styles.map((s) => (
                <button key={s.id} type="button" onClick={() => setPreviewStyle(s.id)}
                  className={cn("px-3 py-1 text-xs font-medium rounded-md transition-all",
                    previewStyle === s.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-500 hover:text-slate-700")}>
                  {s.label}
                </button>
              ))}
            </div>
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {devices.map((d) => (
                <button key={d.id} type="button" onClick={() => setDevice(d.id)} title={d.label}
                  className={cn("p-1.5 rounded-md transition-all",
                    device === d.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-400 hover:text-slate-600")}>
                  <d.icon size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("mx-auto transition-all duration-300", deviceWidths[device])}>
          <div className="border rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-lg">
            <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 flex items-center gap-2 border-b">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex-1 ml-4">
                <div className="bg-white dark:bg-slate-700 rounded-md px-3 py-1 text-xs text-slate-400 max-w-xs">yoursite.com</div>
              </div>
            </div>

            {previewStyle === 'banner' && renderBannerStyle()}
            {previewStyle === 'split' && renderSplitStyle()}
            {previewStyle === 'minimal' && renderMinimalStyle()}
          </div>
        </div>

        <div className="mt-3 text-xs text-slate-500">
          Style: <strong className="text-slate-700 dark:text-slate-300">{styles.find(s => s.id === previewStyle)?.label}</strong>
          {' • '}
          {device === 'desktop' && '1920px'}
          {device === 'tablet' && '768px'}
          {device === 'mobile' && '375px'}
        </div>
      </CardContent>
    </Card>
  );
};

// ============ CONTACT PREVIEW ============
type ContactConfig = {
  showMap: boolean;
  mapEmbed: string;
  address: string;
  phone: string;
  email: string;
  workingHours: string;
  formFields: string[];
  socialLinks: Array<{ id: number; platform: string; url: string }>;
};

const SocialIcon = ({ platform, size = 16 }: { platform: string; size?: number }) => {
  const icons: Record<string, React.ReactNode> = {
    facebook: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
      </svg>
    ),
    zalo: (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="currentColor">
        <path d="M24 4C12.954 4 4 12.954 4 24s8.954 20 20 20 20-8.954 20-20S35.046 4 24 4zm5.678 26.282c-.18.227-.468.349-.766.349H16.27c-.425 0-.816-.242-.998-.627-.18-.385-.117-.843.165-1.167l8.24-9.515h-7.389c-.552 0-1-.448-1-1s.448-1 1-1h12.389c.425 0 .816.242.998.627.18.385.117.843-.165 1.167l-8.24 9.515h8.407c.552 0 1 .448 1 1 0 .298-.131.577-.358.765-.138.115-.241.232-.293.386z"/>
      </svg>
    ),
    youtube: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
      </svg>
    ),
    tiktok: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
      </svg>
    ),
  };
  return icons[platform] || <Globe size={size} />;
};

const ContactPreview = ({ 
  config, 
  brandColor 
}: { 
  config: ContactConfig; 
  brandColor: string;
}) => {
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [previewStyle, setPreviewStyle] = useState<'split' | 'cards' | 'minimal'>('split');

  const devices = [
    { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
    { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
    { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' }
  ];

  const styles = [
    { id: 'split' as const, label: 'Hero' },
    { id: 'cards' as const, label: 'Cards' },
    { id: 'minimal' as const, label: 'Minimal' }
  ];

  const deviceWidths = {
    desktop: 'w-full',
    tablet: 'w-[768px] max-w-full',
    mobile: 'w-[375px] max-w-full'
  };

  // Style 1: Hero Banner (Large CTA style)
  const renderHeroStyle = () => (
    <div className={cn("py-12 px-4 relative overflow-hidden", device === 'mobile' ? 'py-8' : '')} style={{ backgroundColor: brandColor }}>
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/20 -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-white/20 translate-y-1/2 -translate-x-1/2"></div>
      </div>
      
      <div className="relative max-w-3xl mx-auto text-center text-white">
        <h2 className={cn("font-bold mb-3", device === 'mobile' ? 'text-xl' : 'text-2xl')}>
          Liên hệ với chúng tôi
        </h2>
        <p className={cn("opacity-90 mb-8", device === 'mobile' ? 'text-sm' : '')}>
          Chúng tôi luôn sẵn sàng hỗ trợ bạn
        </p>
        
        {/* Contact cards */}
        <div className={cn(
          "grid gap-4",
          device === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'
        )}>
          <a href={`tel:${config.phone}`} className="bg-white/10 backdrop-blur-sm rounded-xl p-5 hover:bg-white/20 transition-colors group">
            <div className="w-12 h-12 rounded-full bg-white/20 mx-auto mb-3 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Phone size={20} className="text-white" />
            </div>
            <h4 className="font-medium mb-1">Hotline</h4>
            <p className="text-sm opacity-80">{config.phone || '1900 1234'}</p>
          </a>
          
          <a href={`mailto:${config.email}`} className="bg-white/10 backdrop-blur-sm rounded-xl p-5 hover:bg-white/20 transition-colors group">
            <div className="w-12 h-12 rounded-full bg-white/20 mx-auto mb-3 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Mail size={20} className="text-white" />
            </div>
            <h4 className="font-medium mb-1">Email</h4>
            <p className="text-sm opacity-80">{config.email || 'contact@example.com'}</p>
          </a>
          
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 hover:bg-white/20 transition-colors group">
            <div className="w-12 h-12 rounded-full bg-white/20 mx-auto mb-3 flex items-center justify-center group-hover:scale-110 transition-transform">
              <MapPin size={20} className="text-white" />
            </div>
            <h4 className="font-medium mb-1">Địa chỉ</h4>
            <p className="text-sm opacity-80 line-clamp-2">{config.address || '123 ABC Street'}</p>
          </div>
        </div>
        
        {/* Working hours */}
        {config.workingHours && (
          <p className="mt-6 text-sm opacity-70">
            Giờ làm việc: {config.workingHours}
          </p>
        )}
        
        {/* Social Links */}
        {config.socialLinks.filter(s => s.url).length > 0 && (
          <div className="flex justify-center gap-3 mt-6">
            {config.socialLinks.filter(s => s.url).map((social) => (
              <a key={social.id} href={social.url} target="_blank" rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors"
                title={social.platform}>
                <SocialIcon platform={social.platform} size={18} />
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // Style 2: Cards
  const renderCardsStyle = () => (
    <div className={cn("py-8 px-4", device === 'mobile' ? 'py-6' : '')}>
      <h2 className={cn("font-bold text-center mb-6", device === 'mobile' ? 'text-xl' : 'text-2xl')}>Liên hệ</h2>
      <div className={cn("grid gap-4 mb-6", device === 'mobile' ? 'grid-cols-1' : 'grid-cols-3')}>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 text-center border">
          <div className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center" style={{ backgroundColor: `${brandColor}15` }}>
            <MapPin size={20} style={{ color: brandColor }} />
          </div>
          <h4 className="font-medium mb-1">Địa chỉ</h4>
          <p className="text-xs text-slate-500">{config.address || 'Địa chỉ'}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 text-center border">
          <div className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center" style={{ backgroundColor: `${brandColor}15` }}>
            <Phone size={20} style={{ color: brandColor }} />
          </div>
          <h4 className="font-medium mb-1">Điện thoại</h4>
          <p className="text-xs text-slate-500">{config.phone || 'Số điện thoại'}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 text-center border">
          <div className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center" style={{ backgroundColor: `${brandColor}15` }}>
            <Mail size={20} style={{ color: brandColor }} />
          </div>
          <h4 className="font-medium mb-1">Email</h4>
          <p className="text-xs text-slate-500">{config.email || 'Email'}</p>
        </div>
      </div>
      {config.showMap && (
        <div className="aspect-video bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center">
          <MapPin size={32} className="text-slate-300" />
        </div>
      )}
      
      {/* Social Links */}
      {config.socialLinks.filter(s => s.url).length > 0 && (
        <div className="flex justify-center gap-3 mt-6">
          {config.socialLinks.filter(s => s.url).map((social) => (
            <a key={social.id} href={social.url} target="_blank" rel="noopener noreferrer"
              className="w-10 h-10 rounded-full flex items-center justify-center border border-slate-200 dark:border-slate-700 hover:border-accent transition-colors"
              style={{ color: brandColor }}
              title={social.platform}>
              <SocialIcon platform={social.platform} size={18} />
            </a>
          ))}
        </div>
      )}
    </div>
  );

  // Style 3: Minimal
  const renderMinimalStyle = () => (
    <div className={cn("py-12 px-4 text-center", device === 'mobile' ? 'py-8' : '')} style={{ backgroundColor: `${brandColor}05` }}>
      <h2 className={cn("font-bold mb-2", device === 'mobile' ? 'text-xl' : 'text-2xl')}>Liên hệ ngay</h2>
      <p className="text-slate-500 mb-6 text-sm">Chúng tôi luôn sẵn sàng hỗ trợ bạn</p>
      <div className={cn("flex gap-6 justify-center", device === 'mobile' ? 'flex-col items-center gap-3' : '')}>
        <a href="#" className="flex items-center gap-2 text-sm" style={{ color: brandColor }}>
          <Phone size={16} /> {config.phone || '1900 1234'}
        </a>
        <a href="#" className="flex items-center gap-2 text-sm" style={{ color: brandColor }}>
          <Mail size={16} /> {config.email || 'email@example.com'}
        </a>
      </div>
      
      {/* Social Links */}
      {config.socialLinks.filter(s => s.url).length > 0 && (
        <div className="flex justify-center gap-3 mt-6">
          {config.socialLinks.filter(s => s.url).map((social) => (
            <a key={social.id} href={social.url} target="_blank" rel="noopener noreferrer"
              className="w-9 h-9 rounded-full flex items-center justify-center border transition-colors"
              style={{ borderColor: brandColor, color: brandColor }}
              title={social.platform}>
              <SocialIcon platform={social.platform} size={16} />
            </a>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Eye size={18} /> Preview Contact
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {styles.map((s) => (
                <button key={s.id} type="button" onClick={() => setPreviewStyle(s.id)}
                  className={cn("px-3 py-1 text-xs font-medium rounded-md transition-all",
                    previewStyle === s.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-500 hover:text-slate-700")}>
                  {s.label}
                </button>
              ))}
            </div>
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {devices.map((d) => (
                <button key={d.id} type="button" onClick={() => setDevice(d.id)} title={d.label}
                  className={cn("p-1.5 rounded-md transition-all",
                    device === d.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-400 hover:text-slate-600")}>
                  <d.icon size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("mx-auto transition-all duration-300", deviceWidths[device])}>
          <div className="border rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-lg">
            <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 flex items-center gap-2 border-b">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex-1 ml-4">
                <div className="bg-white dark:bg-slate-700 rounded-md px-3 py-1 text-xs text-slate-400 max-w-xs">yoursite.com/contact</div>
              </div>
            </div>

            {previewStyle === 'split' && renderHeroStyle()}
            {previewStyle === 'cards' && renderCardsStyle()}
            {previewStyle === 'minimal' && renderMinimalStyle()}
          </div>
        </div>

        <div className="mt-3 text-xs text-slate-500">
          Style: <strong className="text-slate-700 dark:text-slate-300">{styles.find(s => s.id === previewStyle)?.label}</strong>
          {' • '}
          {device === 'desktop' && '1920px'}
          {device === 'tablet' && '768px'}
          {device === 'mobile' && '375px'}
        </div>
      </CardContent>
    </Card>
  );
};

// ============ CAREER PREVIEW ============
type JobPosition = { id: number; title: string; department: string; location: string; type: string; salary: string; description: string };
const CareerPreview = ({ 
  jobs, 
  brandColor 
}: { 
  jobs: JobPosition[]; 
  brandColor: string;
}) => {
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [previewStyle, setPreviewStyle] = useState<'list' | 'cards' | 'minimal'>('list');

  const devices = [
    { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
    { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
    { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' }
  ];

  const styles = [
    { id: 'list' as const, label: 'List' },
    { id: 'cards' as const, label: 'Cards' },
    { id: 'minimal' as const, label: 'Minimal' }
  ];

  const deviceWidths = {
    desktop: 'w-full',
    tablet: 'w-[768px] max-w-full',
    mobile: 'w-[375px] max-w-full'
  };

  // Style 1: List
  const renderListStyle = () => (
    <div className={cn("py-8 px-4", device === 'mobile' ? 'py-6' : '')}>
      <h2 className={cn("font-bold text-center mb-2", device === 'mobile' ? 'text-xl' : 'text-2xl')}>Cơ hội nghề nghiệp</h2>
      <p className="text-center text-sm text-slate-500 mb-6">Gia nhập đội ngũ của chúng tôi</p>
      <div className="space-y-3 max-w-3xl mx-auto">
        {jobs.slice(0, 3).map((job) => (
          <div key={job.id} className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 flex items-center justify-between hover:border-accent/50 transition-colors">
            <div>
              <h4 className="font-semibold">{job.title || 'Vị trí'}</h4>
              <div className="flex gap-3 mt-1 text-xs text-slate-500">
                <span>{job.department || 'Phòng ban'}</span>
                <span>•</span>
                <span>{job.location || 'Địa điểm'}</span>
                <span>•</span>
                <span>{job.type}</span>
              </div>
            </div>
            <button className="px-4 py-1.5 rounded-lg text-sm text-white" style={{ backgroundColor: brandColor }}>
              Ứng tuyển
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  // Style 2: Cards
  const renderCardsStyle = () => (
    <div className={cn("py-8 px-4", device === 'mobile' ? 'py-6' : '')}>
      <h2 className={cn("font-bold text-center mb-6", device === 'mobile' ? 'text-xl' : 'text-2xl')}>Vị trí đang tuyển</h2>
      <div className={cn("grid gap-4", device === 'mobile' ? 'grid-cols-1' : device === 'tablet' ? 'grid-cols-2' : 'grid-cols-3')}>
        {jobs.slice(0, 3).map((job) => (
          <div key={job.id} className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: `${brandColor}15`, color: brandColor }}>
                {job.type}
              </span>
            </div>
            <h4 className="font-semibold mb-2">{job.title || 'Vị trí'}</h4>
            <div className="space-y-1 text-xs text-slate-500 mb-4">
              <div className="flex items-center gap-1"><Users size={12} /> {job.department || 'Phòng ban'}</div>
              <div className="flex items-center gap-1"><MapPin size={12} /> {job.location || 'Địa điểm'}</div>
              {job.salary && <div className="flex items-center gap-1"><Tag size={12} /> {job.salary}</div>}
            </div>
            <button className="w-full py-2 rounded-lg border text-sm font-medium" style={{ borderColor: brandColor, color: brandColor }}>
              Xem chi tiết
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  // Style 3: Minimal
  const renderMinimalStyle = () => (
    <div className={cn("py-8 px-4", device === 'mobile' ? 'py-6' : '')} style={{ backgroundColor: `${brandColor}05` }}>
      <h2 className={cn("font-bold text-center mb-6", device === 'mobile' ? 'text-xl' : 'text-2xl')}>Tuyển dụng</h2>
      <div className="max-w-2xl mx-auto divide-y divide-slate-200 dark:divide-slate-700">
        {jobs.slice(0, 4).map((job) => (
          <div key={job.id} className="py-4 flex items-center justify-between">
            <div>
              <h4 className="font-medium">{job.title || 'Vị trí'}</h4>
              <p className="text-xs text-slate-500">{job.location} • {job.type}</p>
            </div>
            <ChevronRight size={16} style={{ color: brandColor }} />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Eye size={18} /> Preview Career
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {styles.map((s) => (
                <button key={s.id} type="button" onClick={() => setPreviewStyle(s.id)}
                  className={cn("px-3 py-1 text-xs font-medium rounded-md transition-all",
                    previewStyle === s.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-500 hover:text-slate-700")}>
                  {s.label}
                </button>
              ))}
            </div>
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {devices.map((d) => (
                <button key={d.id} type="button" onClick={() => setDevice(d.id)} title={d.label}
                  className={cn("p-1.5 rounded-md transition-all",
                    device === d.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-400 hover:text-slate-600")}>
                  <d.icon size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("mx-auto transition-all duration-300", deviceWidths[device])}>
          <div className="border rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-lg">
            <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 flex items-center gap-2 border-b">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex-1 ml-4">
                <div className="bg-white dark:bg-slate-700 rounded-md px-3 py-1 text-xs text-slate-400 max-w-xs">yoursite.com/careers</div>
              </div>
            </div>

            {previewStyle === 'list' && renderListStyle()}
            {previewStyle === 'cards' && renderCardsStyle()}
            {previewStyle === 'minimal' && renderMinimalStyle()}
          </div>
        </div>

        <div className="mt-3 text-xs text-slate-500">
          Style: <strong className="text-slate-700 dark:text-slate-300">{styles.find(s => s.id === previewStyle)?.label}</strong>
          {' • '}
          {device === 'desktop' && '1920px'}
          {device === 'tablet' && '768px'}
          {device === 'mobile' && '375px'}
        </div>
      </CardContent>
    </Card>
  );
};

// ============ CASESTUDY/PROJECTS PREVIEW ============
type ProjectItem = { id: number; title: string; category: string; image: string; description: string; link: string };
const CaseStudyPreview = ({ 
  projects, 
  brandColor 
}: { 
  projects: ProjectItem[]; 
  brandColor: string;
}) => {
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [previewStyle, setPreviewStyle] = useState<'grid' | 'masonry' | 'slider'>('grid');

  const devices = [
    { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
    { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
    { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' }
  ];

  const styles = [
    { id: 'grid' as const, label: 'Grid' },
    { id: 'masonry' as const, label: 'Featured' },
    { id: 'slider' as const, label: 'Slider' }
  ];

  const deviceWidths = {
    desktop: 'w-full',
    tablet: 'w-[768px] max-w-full',
    mobile: 'w-[375px] max-w-full'
  };

  // Style 1: Grid
  const renderGridStyle = () => (
    <div className={cn("py-8 px-4", device === 'mobile' ? 'py-6' : '')}>
      <h2 className={cn("font-bold text-center mb-6", device === 'mobile' ? 'text-xl' : 'text-2xl')}>Dự án tiêu biểu</h2>
      <div className={cn("grid gap-4", device === 'mobile' ? 'grid-cols-1' : device === 'tablet' ? 'grid-cols-2' : 'grid-cols-3')}>
        {projects.slice(0, 3).map((project) => (
          <div key={project.id} className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 group">
            <div className="aspect-video bg-slate-100 dark:bg-slate-700 relative overflow-hidden">
              {project.image ? (
                <img src={project.image} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ImageIcon size={32} className="text-slate-300" />
                </div>
              )}
              <div className="absolute top-2 left-2 px-2 py-1 rounded-full text-xs font-medium bg-white/90">
                {project.category || 'Danh mục'}
              </div>
            </div>
            <div className="p-4">
              <h4 className="font-semibold mb-1">{project.title || 'Tên dự án'}</h4>
              <p className="text-xs text-slate-500 line-clamp-2">{project.description || 'Mô tả dự án...'}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Style 2: Featured (1 large + 2 small)
  const renderFeaturedStyle = () => {
    const featured = projects[0];
    const others = projects.slice(1, 3);
    
    return (
      <div className={cn("py-10 px-4", device === 'mobile' ? 'py-6' : '')} style={{ backgroundColor: `${brandColor}03` }}>
        <div className="text-center mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: brandColor }}>Portfolio</p>
          <h2 className={cn("font-bold", device === 'mobile' ? 'text-xl' : 'text-2xl')}>Dự án tiêu biểu</h2>
        </div>
        
        <div className={cn(
          "grid gap-4",
          device === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'
        )}>
          {/* Featured project - large */}
          <div className={cn(
            "bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 group cursor-pointer",
            device === 'mobile' ? '' : 'col-span-2 row-span-2'
          )}>
            <div className={cn(
              "relative overflow-hidden",
              device === 'mobile' ? 'aspect-video' : 'aspect-[4/3]'
            )}>
              {featured?.image ? (
                <img src={featured.image} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              ) : (
                <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: `${brandColor}10` }}>
                  <ImageIcon size={48} style={{ color: brandColor }} className="opacity-50" />
                </div>
              )}
              {/* Overlay with info */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-medium text-white mb-3" style={{ backgroundColor: brandColor }}>
                    {featured?.category || 'Danh mục'}
                  </span>
                  <h3 className="text-white font-bold text-xl mb-2">{featured?.title || 'Tên dự án'}</h3>
                  <p className="text-white/80 text-sm line-clamp-2">{featured?.description || 'Mô tả dự án...'}</p>
                </div>
              </div>
            </div>
            {/* Always visible info on mobile */}
            {device === 'mobile' && (
              <div className="p-4">
                <span className="text-xs font-medium" style={{ color: brandColor }}>{featured?.category}</span>
                <h3 className="font-semibold mt-1">{featured?.title || 'Dự án'}</h3>
              </div>
            )}
          </div>

          {/* Other projects - small cards */}
          {others.map((project) => (
            <div key={project.id} className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 group cursor-pointer">
              <div className="aspect-video relative overflow-hidden">
                {project.image ? (
                  <img src={project.image} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: `${brandColor}10` }}>
                    <ImageIcon size={28} style={{ color: brandColor }} className="opacity-50" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                    <ExternalLink size={16} className="text-slate-700" />
                  </div>
                </div>
              </div>
              <div className="p-4">
                <span className="text-xs font-medium" style={{ color: brandColor }}>{project.category || 'Danh mục'}</span>
                <h4 className="font-semibold mt-1">{project.title || 'Dự án'}</h4>
                <p className="text-xs text-slate-500 mt-1 line-clamp-1">{project.description}</p>
              </div>
            </div>
          ))}
        </div>
        
        {projects.length > 3 && (
          <div className="text-center mt-6">
            <button className="px-6 py-2.5 rounded-full border-2 text-sm font-medium transition-colors hover:bg-opacity-10" 
              style={{ borderColor: brandColor, color: brandColor }}>
              Xem tất cả dự án ({projects.length})
            </button>
          </div>
        )}
      </div>
    );
  };

  // Style 3: Slider
  const renderSliderStyle = () => (
    <div className={cn("py-8", device === 'mobile' ? 'py-6' : '')}>
      <h2 className={cn("font-bold text-center mb-6 px-4", device === 'mobile' ? 'text-xl' : 'text-2xl')}>Dự án nổi bật</h2>
      <div className="relative px-4">
        <div className={cn("flex gap-4 overflow-hidden", device === 'mobile' ? 'gap-3' : '')}>
          {projects.slice(0, 3).map((project) => (
            <div key={project.id} className={cn("flex-shrink-0 bg-white dark:bg-slate-800 rounded-xl overflow-hidden border", device === 'mobile' ? 'w-72' : 'w-80')}>
              <div className="aspect-video bg-slate-100 dark:bg-slate-700">
                {project.image ? (
                  <img src={project.image} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: `${brandColor}10` }}>
                    <ImageIcon size={32} style={{ color: brandColor }} />
                  </div>
                )}
              </div>
              <div className="p-4">
                <span className="text-xs font-medium" style={{ color: brandColor }}>{project.category}</span>
                <h4 className="font-semibold">{project.title || 'Dự án'}</h4>
              </div>
            </div>
          ))}
        </div>
        <button className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 bg-white shadow-lg rounded-full flex items-center justify-center">
          <ChevronLeft size={20} />
        </button>
        <button className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 bg-white shadow-lg rounded-full flex items-center justify-center">
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Eye size={18} /> Preview Case Study
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {styles.map((s) => (
                <button key={s.id} type="button" onClick={() => setPreviewStyle(s.id)}
                  className={cn("px-3 py-1 text-xs font-medium rounded-md transition-all",
                    previewStyle === s.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-500 hover:text-slate-700")}>
                  {s.label}
                </button>
              ))}
            </div>
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {devices.map((d) => (
                <button key={d.id} type="button" onClick={() => setDevice(d.id)} title={d.label}
                  className={cn("p-1.5 rounded-md transition-all",
                    device === d.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-400 hover:text-slate-600")}>
                  <d.icon size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("mx-auto transition-all duration-300", deviceWidths[device])}>
          <div className="border rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-lg">
            <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 flex items-center gap-2 border-b">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex-1 ml-4">
                <div className="bg-white dark:bg-slate-700 rounded-md px-3 py-1 text-xs text-slate-400 max-w-xs">yoursite.com/portfolio</div>
              </div>
            </div>

            {previewStyle === 'grid' && renderGridStyle()}
            {previewStyle === 'masonry' && renderFeaturedStyle()}
            {previewStyle === 'slider' && renderSliderStyle()}
          </div>
        </div>

        <div className="mt-3 text-xs text-slate-500">
          Style: <strong className="text-slate-700 dark:text-slate-300">{styles.find(s => s.id === previewStyle)?.label}</strong>
          {' • '}
          {device === 'desktop' && '1920px'}
          {device === 'tablet' && '768px'}
          {device === 'mobile' && '375px'}
        </div>
      </CardContent>
    </Card>
  );
};

// ============ BLOG PREVIEW ============
const BlogPreview = ({ 
  brandColor,
  postCount
}: { 
  brandColor: string;
  postCount: number;
}) => {
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [previewStyle, setPreviewStyle] = useState<'grid' | 'list' | 'featured'>('grid');

  const devices = [
    { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
    { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
    { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' }
  ];

  const styles = [
    { id: 'grid' as const, label: 'Grid' },
    { id: 'list' as const, label: 'List' },
    { id: 'featured' as const, label: 'Featured' }
  ];

  const deviceWidths = {
    desktop: 'w-full',
    tablet: 'w-[768px] max-w-full',
    mobile: 'w-[375px] max-w-full'
  };

  const mockPosts = Array.from({ length: Math.max(postCount, 3) }, (_, i) => ({
    id: i + 1,
    title: `Bài viết mẫu ${i + 1}`,
    excerpt: 'Mô tả ngắn về nội dung bài viết...',
    date: '01/01/2024',
    category: 'Tin tức'
  }));

  // Style 1: Grid
  const renderGridStyle = () => (
    <div className={cn("py-8 px-4", device === 'mobile' ? 'py-6' : '')}>
      <h2 className={cn("font-bold text-center mb-6", device === 'mobile' ? 'text-xl' : 'text-2xl')}>Tin tức mới nhất</h2>
      <div className={cn("grid gap-4", device === 'mobile' ? 'grid-cols-1' : device === 'tablet' ? 'grid-cols-2' : 'grid-cols-3')}>
        {mockPosts.slice(0, device === 'mobile' ? 2 : 3).map((post) => (
          <div key={post.id} className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 group">
            <div className="aspect-video bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
              <FileText size={32} className="text-slate-300" />
            </div>
            <div className="p-4">
              <span className="text-xs font-medium" style={{ color: brandColor }}>{post.category}</span>
              <h4 className="font-semibold mt-1 mb-2 line-clamp-2">{post.title}</h4>
              <p className="text-xs text-slate-500 line-clamp-2">{post.excerpt}</p>
              <div className="flex items-center justify-between mt-3 text-xs text-slate-400">
                <span>{post.date}</span>
                <span style={{ color: brandColor }}>Đọc thêm →</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Style 2: List
  const renderListStyle = () => (
    <div className={cn("py-8 px-4", device === 'mobile' ? 'py-6' : '')}>
      <h2 className={cn("font-bold text-center mb-6", device === 'mobile' ? 'text-xl' : 'text-2xl')}>Bài viết gần đây</h2>
      <div className="max-w-3xl mx-auto space-y-4">
        {mockPosts.slice(0, 4).map((post) => (
          <div key={post.id} className={cn(
            "bg-white dark:bg-slate-800 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 flex",
            device === 'mobile' ? 'flex-col' : 'items-center'
          )}>
            <div className={cn("bg-slate-100 dark:bg-slate-700 flex items-center justify-center", device === 'mobile' ? 'aspect-video w-full' : 'w-40 h-24 flex-shrink-0')}>
              <FileText size={24} className="text-slate-300" />
            </div>
            <div className="p-4 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ backgroundColor: `${brandColor}15`, color: brandColor }}>{post.category}</span>
                <span className="text-xs text-slate-400">{post.date}</span>
              </div>
              <h4 className="font-semibold">{post.title}</h4>
              <p className="text-xs text-slate-500 mt-1">{post.excerpt}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Style 3: Featured
  const renderFeaturedStyle = () => (
    <div className={cn("py-8 px-4", device === 'mobile' ? 'py-6' : '')}>
      <h2 className={cn("font-bold text-center mb-6", device === 'mobile' ? 'text-xl' : 'text-2xl')}>Tin nổi bật</h2>
      <div className={cn("grid gap-4", device === 'mobile' ? 'grid-cols-1' : 'grid-cols-2')}>
        {/* Featured post */}
        <div className={cn("bg-white dark:bg-slate-800 rounded-xl overflow-hidden border group", device === 'mobile' ? '' : 'row-span-2')}>
          <div className="aspect-video bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
            <FileText size={48} className="text-slate-300" />
          </div>
          <div className="p-5">
            <span className="text-xs font-medium" style={{ color: brandColor }}>{mockPosts[0].category}</span>
            <h3 className={cn("font-bold mt-1 mb-2", device === 'mobile' ? 'text-lg' : 'text-xl')}>{mockPosts[0].title}</h3>
            <p className="text-sm text-slate-500">{mockPosts[0].excerpt}</p>
          </div>
        </div>
        {/* Side posts */}
        {mockPosts.slice(1, 3).map((post) => (
          <div key={post.id} className="bg-white dark:bg-slate-800 rounded-xl p-4 border flex items-center gap-4">
            <div className="w-20 h-20 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center flex-shrink-0">
              <FileText size={24} className="text-slate-300" />
            </div>
            <div>
              <span className="text-xs font-medium" style={{ color: brandColor }}>{post.category}</span>
              <h4 className="font-semibold text-sm mt-1">{post.title}</h4>
              <span className="text-xs text-slate-400">{post.date}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Eye size={18} /> Preview Blog
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {styles.map((s) => (
                <button key={s.id} type="button" onClick={() => setPreviewStyle(s.id)}
                  className={cn("px-3 py-1 text-xs font-medium rounded-md transition-all",
                    previewStyle === s.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-500 hover:text-slate-700")}>
                  {s.label}
                </button>
              ))}
            </div>
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {devices.map((d) => (
                <button key={d.id} type="button" onClick={() => setDevice(d.id)} title={d.label}
                  className={cn("p-1.5 rounded-md transition-all",
                    device === d.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-400 hover:text-slate-600")}>
                  <d.icon size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("mx-auto transition-all duration-300", deviceWidths[device])}>
          <div className="border rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-lg">
            <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 flex items-center gap-2 border-b">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex-1 ml-4">
                <div className="bg-white dark:bg-slate-700 rounded-md px-3 py-1 text-xs text-slate-400 max-w-xs">yoursite.com/blog</div>
              </div>
            </div>

            {previewStyle === 'grid' && renderGridStyle()}
            {previewStyle === 'list' && renderListStyle()}
            {previewStyle === 'featured' && renderFeaturedStyle()}
          </div>
        </div>

        <div className="mt-3 text-xs text-slate-500">
          Style: <strong className="text-slate-700 dark:text-slate-300">{styles.find(s => s.id === previewStyle)?.label}</strong>
          {' • '}{device === 'desktop' && '1920px'}{device === 'tablet' && '768px'}{device === 'mobile' && '375px'}
        </div>
      </CardContent>
    </Card>
  );
};

// ============ PRODUCT/SERVICE LIST PREVIEW ============
const ProductListPreview = ({ 
  brandColor,
  itemCount,
  componentType
}: { 
  brandColor: string;
  itemCount: number;
  componentType: 'ProductList' | 'ServiceList';
}) => {
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [previewStyle, setPreviewStyle] = useState<'grid' | 'list' | 'carousel'>('grid');

  const devices = [
    { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
    { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
    { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' }
  ];

  const styles = [
    { id: 'grid' as const, label: 'Grid' },
    { id: 'list' as const, label: 'List' },
    { id: 'carousel' as const, label: 'Carousel' }
  ];

  const deviceWidths = {
    desktop: 'w-full',
    tablet: 'w-[768px] max-w-full',
    mobile: 'w-[375px] max-w-full'
  };

  const isProduct = componentType === 'ProductList';
  const title = isProduct ? 'Sản phẩm nổi bật' : 'Dịch vụ của chúng tôi';

  const mockItems = Array.from({ length: Math.max(itemCount, 4) }, (_, i) => ({
    id: i + 1,
    name: isProduct ? `Sản phẩm ${i + 1}` : `Dịch vụ ${i + 1}`,
    price: isProduct ? `${(i + 1) * 100}.000đ` : '',
    description: 'Mô tả ngắn về sản phẩm/dịch vụ...'
  }));

  // Style 1: Grid
  const renderGridStyle = () => (
    <div className={cn("py-8 px-4", device === 'mobile' ? 'py-6' : '')}>
      <h2 className={cn("font-bold text-center mb-6", device === 'mobile' ? 'text-xl' : 'text-2xl')}>{title}</h2>
      <div className={cn("grid gap-4", device === 'mobile' ? 'grid-cols-2 gap-3' : device === 'tablet' ? 'grid-cols-3' : 'grid-cols-4')}>
        {mockItems.slice(0, device === 'mobile' ? 4 : 4).map((item) => (
          <div key={item.id} className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 group">
            <div className="aspect-square bg-slate-100 dark:bg-slate-700 flex items-center justify-center group-hover:bg-slate-50 transition-colors">
              <Package size={32} className="text-slate-300" />
            </div>
            <div className="p-3">
              <h4 className={cn("font-semibold", device === 'mobile' ? 'text-sm' : '')}>{item.name}</h4>
              {isProduct && <p className="text-sm font-bold mt-1" style={{ color: brandColor }}>{item.price}</p>}
              <button className={cn("w-full mt-2 py-1.5 rounded-lg text-white text-xs", device === 'mobile' ? 'py-1' : '')} style={{ backgroundColor: brandColor }}>
                {isProduct ? 'Mua ngay' : 'Xem chi tiết'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Style 2: List
  const renderListStyle = () => (
    <div className={cn("py-8 px-4", device === 'mobile' ? 'py-6' : '')}>
      <h2 className={cn("font-bold text-center mb-6", device === 'mobile' ? 'text-xl' : 'text-2xl')}>{title}</h2>
      <div className="max-w-3xl mx-auto space-y-3">
        {mockItems.slice(0, 4).map((item) => (
          <div key={item.id} className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden border flex items-center p-3 gap-4">
            <div className={cn("bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center flex-shrink-0", device === 'mobile' ? 'w-16 h-16' : 'w-20 h-20')}>
              <Package size={24} className="text-slate-300" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold">{item.name}</h4>
              <p className="text-xs text-slate-500 line-clamp-1">{item.description}</p>
              {isProduct && <p className="text-sm font-bold mt-1" style={{ color: brandColor }}>{item.price}</p>}
            </div>
            <button className="px-4 py-2 rounded-lg text-white text-sm flex-shrink-0" style={{ backgroundColor: brandColor }}>
              {isProduct ? 'Mua' : 'Xem'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  // Style 3: Carousel
  const renderCarouselStyle = () => (
    <div className={cn("py-8", device === 'mobile' ? 'py-6' : '')}>
      <h2 className={cn("font-bold text-center mb-6 px-4", device === 'mobile' ? 'text-xl' : 'text-2xl')}>{title}</h2>
      <div className="relative px-4">
        <div className={cn("flex gap-4 overflow-hidden", device === 'mobile' ? 'gap-3' : '')}>
          {mockItems.slice(0, 4).map((item) => (
            <div key={item.id} className={cn("flex-shrink-0 bg-white dark:bg-slate-800 rounded-xl overflow-hidden border", device === 'mobile' ? 'w-40' : 'w-52')}>
              <div className="aspect-square bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                <Package size={32} className="text-slate-300" />
              </div>
              <div className="p-3">
                <h4 className="font-semibold text-sm">{item.name}</h4>
                {isProduct && <p className="text-sm font-bold" style={{ color: brandColor }}>{item.price}</p>}
              </div>
            </div>
          ))}
        </div>
        <button className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 bg-white shadow-lg rounded-full flex items-center justify-center">
          <ChevronLeft size={20} />
        </button>
        <button className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 bg-white shadow-lg rounded-full flex items-center justify-center">
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Eye size={18} /> Preview {componentType}
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {styles.map((s) => (
                <button key={s.id} type="button" onClick={() => setPreviewStyle(s.id)}
                  className={cn("px-3 py-1 text-xs font-medium rounded-md transition-all",
                    previewStyle === s.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-500 hover:text-slate-700")}>
                  {s.label}
                </button>
              ))}
            </div>
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {devices.map((d) => (
                <button key={d.id} type="button" onClick={() => setDevice(d.id)} title={d.label}
                  className={cn("p-1.5 rounded-md transition-all",
                    device === d.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-400 hover:text-slate-600")}>
                  <d.icon size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("mx-auto transition-all duration-300", deviceWidths[device])}>
          <div className="border rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-lg">
            <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 flex items-center gap-2 border-b">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex-1 ml-4">
                <div className="bg-white dark:bg-slate-700 rounded-md px-3 py-1 text-xs text-slate-400 max-w-xs">yoursite.com/{isProduct ? 'products' : 'services'}</div>
              </div>
            </div>

            {previewStyle === 'grid' && renderGridStyle()}
            {previewStyle === 'list' && renderListStyle()}
            {previewStyle === 'carousel' && renderCarouselStyle()}
          </div>
        </div>

        <div className="mt-3 text-xs text-slate-500">
          Style: <strong className="text-slate-700 dark:text-slate-300">{styles.find(s => s.id === previewStyle)?.label}</strong>
          {' • '}{device === 'desktop' && '1920px'}{device === 'tablet' && '768px'}{device === 'mobile' && '375px'}
        </div>
      </CardContent>
    </Card>
  );
};

// ============ FOOTER PREVIEW ============
type FooterConfig = {
  logo: string;
  description: string;
  columns: Array<{ id: number; title: string; links: Array<{ label: string; url: string }> }>;
  copyright: string;
  showSocialLinks: boolean;
};
const FooterPreview = ({ 
  config, 
  brandColor 
}: { 
  config: FooterConfig; 
  brandColor: string;
}) => {
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [previewStyle, setPreviewStyle] = useState<'columns' | 'centered' | 'minimal'>('columns');

  const devices = [
    { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
    { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
    { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' }
  ];

  const styles = [
    { id: 'columns' as const, label: 'Columns' },
    { id: 'centered' as const, label: 'Centered' },
    { id: 'minimal' as const, label: 'Minimal' }
  ];

  const deviceWidths = {
    desktop: 'w-full',
    tablet: 'w-[768px] max-w-full',
    mobile: 'w-[375px] max-w-full'
  };

  // Style 1: Columns
  const renderColumnsStyle = () => (
    <div className={cn("py-10 px-6", device === 'mobile' ? 'py-8 px-4' : '')} style={{ backgroundColor: '#1f2937' }}>
      <div className={cn("grid gap-8", device === 'mobile' ? 'grid-cols-1' : device === 'tablet' ? 'grid-cols-3' : 'grid-cols-4')}>
        {/* Brand Column */}
        <div className={device === 'mobile' ? 'text-center' : ''}>
          <div className="w-10 h-10 rounded-lg mb-4 mx-auto md:mx-0" style={{ backgroundColor: brandColor }}></div>
          <p className="text-sm text-slate-400">{config.description || 'Mô tả công ty...'}</p>
          {config.showSocialLinks && (
            <div className={cn("flex gap-2 mt-4", device === 'mobile' ? 'justify-center' : '')}>
              <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center"><Globe size={14} className="text-slate-400" /></div>
              <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center"><Mail size={14} className="text-slate-400" /></div>
              <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center"><Phone size={14} className="text-slate-400" /></div>
            </div>
          )}
        </div>
        {/* Link Columns */}
        {config.columns.slice(0, 2).map((col) => (
          <div key={col.id} className={device === 'mobile' ? 'text-center' : ''}>
            <h4 className="font-semibold text-white mb-3">{col.title || 'Tiêu đề'}</h4>
            <ul className="space-y-2">
              {(col.links.length > 0 ? col.links : [{ label: 'Link 1', url: '#' }, { label: 'Link 2', url: '#' }]).map((link, idx) => (
                <li key={idx}><a href="#" className="text-sm text-slate-400 hover:text-white">{link.label}</a></li>
              ))}
            </ul>
          </div>
        ))}
        {/* Contact */}
        <div className={device === 'mobile' ? 'text-center' : ''}>
          <h4 className="font-semibold text-white mb-3">Liên hệ</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>Email: contact@example.com</li>
            <li>Hotline: 1900 1234</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-700 mt-8 pt-6 text-center text-xs text-slate-500">
        {config.copyright || '© 2024 Company. All rights reserved.'}
      </div>
    </div>
  );

  // Style 2: Centered
  const renderCenteredStyle = () => (
    <div className={cn("py-10 px-6 text-center", device === 'mobile' ? 'py-8 px-4' : '')} style={{ backgroundColor: '#1f2937' }}>
      <div className="w-12 h-12 rounded-lg mx-auto mb-4" style={{ backgroundColor: brandColor }}></div>
      <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">{config.description || 'Mô tả công ty...'}</p>
      <div className={cn("flex flex-wrap justify-center gap-6 mb-6", device === 'mobile' ? 'gap-4' : '')}>
        {config.columns.flatMap(col => col.links).slice(0, 5).map((link, idx) => (
          <a key={idx} href="#" className="text-sm text-slate-400 hover:text-white">{link.label || `Link ${idx + 1}`}</a>
        ))}
      </div>
      {config.showSocialLinks && (
        <div className="flex justify-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center"><Globe size={16} className="text-slate-400" /></div>
          <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center"><Mail size={16} className="text-slate-400" /></div>
          <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center"><Phone size={16} className="text-slate-400" /></div>
        </div>
      )}
      <div className="text-xs text-slate-500">{config.copyright || '© 2024 Company. All rights reserved.'}</div>
    </div>
  );

  // Style 3: Minimal
  const renderMinimalStyle = () => (
    <div className={cn("py-6 px-6", device === 'mobile' ? 'py-4 px-4' : '')} style={{ backgroundColor: '#1f2937' }}>
      <div className={cn("flex items-center justify-between", device === 'mobile' ? 'flex-col gap-4 text-center' : '')}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: brandColor }}></div>
          <span className="text-white font-semibold">YourBrand</span>
        </div>
        <div className={cn("flex gap-6", device === 'mobile' ? 'flex-wrap justify-center gap-4' : '')}>
          {['Trang chủ', 'Dịch vụ', 'Liên hệ'].map((item, idx) => (
            <a key={idx} href="#" className="text-sm text-slate-400 hover:text-white">{item}</a>
          ))}
        </div>
        <div className="text-xs text-slate-500">{config.copyright || '© 2024'}</div>
      </div>
    </div>
  );

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Eye size={18} /> Preview Footer
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {styles.map((s) => (
                <button key={s.id} type="button" onClick={() => setPreviewStyle(s.id)}
                  className={cn("px-3 py-1 text-xs font-medium rounded-md transition-all",
                    previewStyle === s.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-500 hover:text-slate-700")}>
                  {s.label}
                </button>
              ))}
            </div>
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {devices.map((d) => (
                <button key={d.id} type="button" onClick={() => setDevice(d.id)} title={d.label}
                  className={cn("p-1.5 rounded-md transition-all",
                    device === d.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-400 hover:text-slate-600")}>
                  <d.icon size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("mx-auto transition-all duration-300", deviceWidths[device])}>
          <div className="border rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-lg">
            <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 flex items-center gap-2 border-b">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex-1 ml-4">
                <div className="bg-white dark:bg-slate-700 rounded-md px-3 py-1 text-xs text-slate-400 max-w-xs">yoursite.com</div>
              </div>
            </div>

            {previewStyle === 'columns' && renderColumnsStyle()}
            {previewStyle === 'centered' && renderCenteredStyle()}
            {previewStyle === 'minimal' && renderMinimalStyle()}
          </div>
        </div>

        <div className="mt-3 text-xs text-slate-500">
          Style: <strong className="text-slate-700 dark:text-slate-300">{styles.find(s => s.id === previewStyle)?.label}</strong>
          {' • '}{device === 'desktop' && '1920px'}{device === 'tablet' && '768px'}{device === 'mobile' && '375px'}
        </div>
      </CardContent>
    </Card>
  );
};

const HomeComponentForm = ({ isEdit = false }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const currentComp = isEdit ? mockHomeComponents.find(c => c.id === id) : null;
  
  const [step, setStep] = useState(isEdit ? 2 : 1);
  const [type, setType] = useState(currentComp?.type || '');
  const [title, setTitle] = useState(currentComp?.title || '');
  const [active, setActive] = useState(currentComp?.active ?? true);

  // Get brand color from localStorage (synced with Settings)
  const [brandColor] = useState(() => localStorage.getItem('brandColor') || '#3b82f6');

  // New state for Hero Slider
  const [heroSlides, setHeroSlides] = useState([{ id: Date.now(), image: '', link: '' }]);

  // New state for Product List Manual Selection
  const [sourceType, setSourceType] = useState('category'); // 'category' | 'manual'
  const [manualProducts, setManualProducts] = useState<string[]>([]); 
  const [manualPosts, setManualPosts] = useState<string[]>([]); // For Blog component

  // New state for Image Gallery / Partners
  const [galleryItems, setGalleryItems] = useState([
    { id: 1, url: 'https://picsum.photos/200/100?random=1', link: '' },
    { id: 2, url: 'https://picsum.photos/200/100?random=2', link: '' }
  ]);
  
  // New state for FAQ
  const [faqItems, setFaqItems] = useState([
    { id: 1, question: 'Làm thế nào để đặt hàng?', answer: 'Bạn có thể đặt hàng trực tuyến qua website hoặc gọi hotline 1900 1234.' },
    { id: 2, question: 'Chính sách đổi trả ra sao?', answer: 'Chúng tôi hỗ trợ đổi trả trong vòng 30 ngày nếu có lỗi từ nhà sản xuất.' }
  ]);

  // New state for About (Advanced)
  const [aboutConfig, setAboutConfig] = useState({
    layout: 'split-left',
    subHeading: 'Câu chuyện thương hiệu',
    heading: 'Mang đến giá trị thực',
    description: '',
    image: '',
    stats: [
        { id: 1, value: '10+', label: 'Năm kinh nghiệm' },
        { id: 2, value: '5000+', label: 'Khách hàng tin dùng' }
    ],
    buttonText: 'Xem chi tiết',
    buttonLink: '/about'
  });

  // Services state
  const [servicesConfig, setServicesConfig] = useState({
    layout: 'grid-3',
    items: [
      { id: 1, icon: 'Briefcase', title: 'Tư vấn chiến lược', description: 'Đội ngũ chuyên gia giàu kinh nghiệm' },
      { id: 2, icon: 'Shield', title: 'Bảo hành trọn đời', description: 'Cam kết chất lượng sản phẩm' },
      { id: 3, icon: 'Truck', title: 'Giao hàng nhanh', description: 'Miễn phí vận chuyển toàn quốc' }
    ]
  });

  // Benefits state  
  const [benefitsConfig, setBenefitsConfig] = useState({
    layout: 'list',
    items: [
      { id: 1, icon: 'Check', title: 'Chất lượng đảm bảo', description: 'Sản phẩm chính hãng 100%' },
      { id: 2, icon: 'Clock', title: 'Tiết kiệm thời gian', description: 'Giao hàng trong 24h' },
      { id: 3, icon: 'Shield', title: 'An toàn bảo mật', description: 'Thanh toán được mã hóa' }
    ]
  });

  // Testimonials state
  const [testimonials, setTestimonials] = useState([
    { id: 1, name: 'Nguyễn Văn A', role: 'CEO, ABC Corp', content: 'Dịch vụ tuyệt vời, rất hài lòng!', avatar: '', rating: 5 },
    { id: 2, name: 'Trần Thị B', role: 'Manager, XYZ Ltd', content: 'Chất lượng sản phẩm vượt mong đợi.', avatar: '', rating: 5 }
  ]);

  // Pricing state
  const [pricingPlans, setPricingPlans] = useState([
    { id: 1, name: 'Cơ bản', price: '0', period: '/tháng', features: ['Tính năng A', 'Tính năng B'], isPopular: false, buttonText: 'Bắt đầu', buttonLink: '/register' },
    { id: 2, name: 'Chuyên nghiệp', price: '299.000', period: '/tháng', features: ['Tất cả Cơ bản', 'Tính năng C', 'Tính năng D'], isPopular: true, buttonText: 'Mua ngay', buttonLink: '/checkout' },
    { id: 3, name: 'Doanh nghiệp', price: 'Liên hệ', period: '', features: ['Tất cả Pro', 'Hỗ trợ 24/7', 'API không giới hạn'], isPopular: false, buttonText: 'Liên hệ', buttonLink: '/contact' }
  ]);

  // Case Study / Projects state
  const [projects, setProjects] = useState([
    { id: 1, title: 'Dự án Website ABC Corp', category: 'Website', image: '', description: 'Thiết kế và phát triển website doanh nghiệp', link: '' },
    { id: 2, title: 'Ứng dụng Mobile XYZ', category: 'Mobile App', image: '', description: 'Ứng dụng đặt hàng cho chuỗi F&B', link: '' }
  ]);

  // Career state
  const [jobPositions, setJobPositions] = useState([
    { id: 1, title: 'Frontend Developer', department: 'Engineering', location: 'Hà Nội', type: 'Full-time', salary: '15-25 triệu', description: '' },
    { id: 2, title: 'UI/UX Designer', department: 'Design', location: 'Remote', type: 'Full-time', salary: '12-20 triệu', description: '' }
  ]);

  // Contact state
  const [contactConfig, setContactConfig] = useState({
    showMap: true,
    mapEmbed: '',
    address: '123 Nguyễn Huệ, Quận 1, TP.HCM',
    phone: '1900 1234',
    email: 'contact@example.com',
    workingHours: 'Thứ 2 - Thứ 6: 8:00 - 17:00',
    formFields: ['name', 'email', 'phone', 'message'],
    socialLinks: [
      { id: 1, platform: 'facebook', url: '' },
      { id: 2, platform: 'zalo', url: '' }
    ]
  });

  // Footer state
  const [footerConfig, setFooterConfig] = useState({
    logo: '',
    description: 'Công ty TNHH ABC - Đối tác tin cậy của bạn',
    columns: [
      { id: 1, title: 'Về chúng tôi', links: [{ label: 'Giới thiệu', url: '/about' }, { label: 'Tuyển dụng', url: '/careers' }] },
      { id: 2, title: 'Hỗ trợ', links: [{ label: 'FAQ', url: '/faq' }, { label: 'Liên hệ', url: '/contact' }] }
    ],
    copyright: '© 2024 VietAdmin. All rights reserved.',
    showSocialLinks: true
  });

  // Stats state
  const [statsItems, setStatsItems] = useState([
    { id: 1, value: '1000+', label: 'Khách hàng' },
    { id: 2, value: '50+', label: 'Đối tác' },
    { id: 3, value: '99%', label: 'Hài lòng' },
    { id: 4, value: '24/7', label: 'Hỗ trợ' }
  ]);

  // CTA state
  const [ctaConfig, setCtaConfig] = useState({
    title: 'Sẵn sàng bắt đầu?',
    description: 'Đăng ký ngay hôm nay để nhận ưu đãi đặc biệt',
    buttonText: 'Đăng ký ngay',
    buttonLink: '/register',
    secondaryButtonText: 'Tìm hiểu thêm',
    secondaryButtonLink: '/about'
  });

  const handleTypeSelect = (selectedType: string) => {
    setType(selectedType);
    setStep(2);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(isEdit ? "Đã cập nhật component" : "Đã thêm component mới");
    navigate('/home-components');
  };

  const handleAddSlide = () => {
    setHeroSlides([...heroSlides, { id: Date.now(), image: '', link: '' }]);
  };

  const handleRemoveSlide = (slideId: number) => {
    if (heroSlides.length > 1) {
      setHeroSlides(heroSlides.filter(s => s.id !== slideId));
    } else {
      toast.error("Cần tối thiểu 1 banner");
    }
  };

  const handleAddProduct = (productId: string) => {
    if (!productId) return;
    if (manualProducts.includes(productId)) {
      toast.error("Sản phẩm đã được chọn");
      return;
    }
    setManualProducts([...manualProducts, productId]);
  };

  const handleRemoveProduct = (productId: string) => {
    setManualProducts(manualProducts.filter(id => id !== productId));
  };

  const handleAddPost = (postId: string) => {
    if (!postId) return;
    if (manualPosts.includes(postId)) {
        toast.error("Bài viết đã được chọn");
        return;
    }
    setManualPosts([...manualPosts, postId]);
  };

  const handleRemovePost = (postId: string) => {
    setManualPosts(manualPosts.filter(id => id !== postId));
  };

  const handleAddGalleryItem = () => {
    setGalleryItems([...galleryItems, { id: Date.now(), url: '', link: '' }]);
  };

  const handleRemoveGalleryItem = (itemId: number) => {
    setGalleryItems(galleryItems.filter(item => item.id !== itemId));
  };

  const handleUpdateGalleryItem = (itemId: number, field: string, value: string) => {
    setGalleryItems(galleryItems.map(item => item.id === itemId ? { ...item, [field]: value } : item));
  };
  
  // FAQ Handlers
  const handleAddFaq = () => {
    setFaqItems([...faqItems, { id: Date.now(), question: '', answer: '' }]);
  };

  const handleRemoveFaq = (id: number) => {
    setFaqItems(faqItems.filter(item => item.id !== id));
  };

  const handleUpdateFaq = (id: number, field: 'question' | 'answer', value: string) => {
    setFaqItems(faqItems.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  // About Handlers
  const handleAddAboutStat = () => {
    setAboutConfig({
       ...aboutConfig,
       stats: [...aboutConfig.stats, { id: Date.now(), value: '', label: '' }]
    });
  };

  const handleRemoveAboutStat = (id: number) => {
    setAboutConfig({
       ...aboutConfig,
       stats: aboutConfig.stats.filter(s => s.id !== id)
    });
  };

  const handleUpdateAboutStat = (id: number, field: 'value' | 'label', val: string) => {
    setAboutConfig({
       ...aboutConfig,
       stats: aboutConfig.stats.map(s => s.id === id ? { ...s, [field]: val } : s)
    });
  };


  const handleMoveItem = (index: number, direction: 'up' | 'down', list: any[], setter: (val: any) => void) => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === list.length - 1)) return;
    
    const newList = [...list];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    [newList[index], newList[swapIndex]] = [newList[swapIndex], newList[index]];
    setter(newList);
  };

  const renderSpecificFields = () => {
    switch(type) {
      case 'Hero':
        return (
          <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-medium">Danh sách Banner (Slider)</h3>
              <Button type="button" variant="outline" size="sm" onClick={handleAddSlide} className="gap-2 h-8">
                <Plus size={14} /> Thêm Banner
              </Button>
            </div>
            
            <div className="space-y-3">
              {heroSlides.map((slide, index) => (
                <Card key={slide.id} className="relative group hover:border-accent/50 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      {/* Image Preview / Upload Area */}
                      <div className="w-32 aspect-[3/1] bg-slate-100 rounded-md border border-dashed border-slate-300 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors flex-shrink-0">
                         <ImageIcon size={20} className="text-slate-400 mb-1" />
                         <span className="text-[10px] text-slate-500">Upload</span>
                      </div>

                      {/* Controls */}
                      <div className="flex-1 grid gap-3">
                         <div className="flex justify-between items-start">
                            <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">SLIDE #{index + 1}</span>
                            <div className="flex gap-1">
                                <Button 
                                  type="button" variant="ghost" size="icon" className="h-6 w-6" 
                                  disabled={index === 0} 
                                  onClick={() => handleMoveItem(index, 'up', heroSlides, setHeroSlides)}
                                >
                                  <ArrowUp size={14} className="text-slate-400 hover:text-accent" />
                                </Button>
                                <Button 
                                  type="button" variant="ghost" size="icon" className="h-6 w-6" 
                                  disabled={index === heroSlides.length - 1} 
                                  onClick={() => handleMoveItem(index, 'down', heroSlides, setHeroSlides)}
                                >
                                  <ArrowDown size={14} className="text-slate-400 hover:text-accent" />
                                </Button>
                                {heroSlides.length > 1 && (
                                  <button 
                                    type="button" 
                                    onClick={() => handleRemoveSlide(slide.id)}
                                    className="text-slate-400 hover:text-red-500 p-1 rounded-md hover:bg-red-50 transition-colors ml-1"
                                    title="Xóa banner này"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                )}
                            </div>
                         </div>
                         <div className="space-y-1">
                            <Label className="text-xs">Liên kết (Tùy chọn)</Label>
                            <Input placeholder="Ví dụ: /khuyen-mai-tet" className="h-8 text-sm" />
                         </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="text-xs text-slate-500 mt-2 bg-blue-50 p-2 rounded text-center">
               Gợi ý: Sử dụng ảnh có kích thước 1920x600px để hiển thị đẹp nhất.
            </div>
          </div>
        );
      case 'Stats':
        return (
          <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
            <div className="flex justify-between items-center">
              <h3 className="font-medium">Số liệu thống kê</h3>
              <Button type="button" variant="outline" size="sm" className="gap-2 h-8" onClick={() => {
                setStatsItems([...statsItems, { id: Date.now(), value: '', label: '' }]);
              }}>
                <Plus size={14} /> Thêm
              </Button>
            </div>
            {statsItems.map((item, idx) => (
              <div key={item.id} className="flex gap-3 items-center group">
                <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] text-slate-500 font-medium shrink-0">
                  {idx + 1}
                </div>
                <div className="space-y-1 flex-1">
                  <Input 
                    placeholder="VD: 1000+" 
                    value={item.value}
                    onChange={(e) => setStatsItems(statsItems.map(s => s.id === item.id ? {...s, value: e.target.value} : s))}
                  />
                </div>
                <div className="space-y-1 flex-1">
                  <Input 
                    placeholder="VD: Khách hàng hài lòng" 
                    value={item.label}
                    onChange={(e) => setStatsItems(statsItems.map(s => s.id === item.id ? {...s, label: e.target.value} : s))}
                  />
                </div>
                <button 
                  type="button"
                  onClick={() => statsItems.length > 1 && setStatsItems(statsItems.filter(s => s.id !== item.id))}
                  className="text-slate-300 hover:text-red-500 transition-colors p-1 opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        );
      case 'ProductList':
      case 'ServiceList':
        return (
          <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
            <h3 className="font-medium">Nguồn dữ liệu</h3>
            
            <div className="flex gap-4 mb-4">
               <div className="flex items-center gap-2">
                  <input 
                    type="radio" 
                    id="source-category" 
                    name="sourceType" 
                    checked={sourceType === 'category'} 
                    onChange={() => setSourceType('category')}
                    className="w-4 h-4 text-accent focus:ring-accent"
                  />
                  <label htmlFor="source-category" className="text-sm font-medium cursor-pointer">Theo danh mục (Tự động)</label>
               </div>
               <div className="flex items-center gap-2">
                  <input 
                    type="radio" 
                    id="source-manual" 
                    name="sourceType" 
                    checked={sourceType === 'manual'} 
                    onChange={() => setSourceType('manual')}
                    className="w-4 h-4 text-accent focus:ring-accent"
                  />
                  <label htmlFor="source-manual" className="text-sm font-medium cursor-pointer">Chọn thủ công</label>
               </div>
            </div>

            {sourceType === 'category' ? (
              <>
                <div className="space-y-2">
                  <Label>Chọn danh mục</Label>
                  <select className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="">-- Tất cả danh mục --</option>
                    {mockCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Số lượng hiển thị</Label>
                    <Input type="number" defaultValue={8} />
                  </div>
                  <div className="space-y-2">
                    <Label>Sắp xếp theo</Label>
                    <select className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
                      <option>Mới nhất</option>
                      <option>Bán chạy nhất</option>
                      <option>Giá thấp đến cao</option>
                    </select>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
                 <div className="space-y-2">
                    <Label>Thêm sản phẩm</Label>
                    <select 
                      className="w-full h-10 rounded-md border border-input bg-white px-3 py-2 text-sm"
                      onChange={(e) => {
                        handleAddProduct(e.target.value);
                        e.target.value = ""; // Reset select
                      }}
                    >
                      <option value="">-- Chọn sản phẩm để thêm --</option>
                      {mockProducts.map(p => (
                        <option key={p.id} value={p.id}>{p.name} - {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p.price)}</option>
                      ))}
                    </select>
                 </div>

                 <div className="space-y-2">
                    <Label>Danh sách đã chọn ({manualProducts.length})</Label>
                    {manualProducts.length === 0 ? (
                      <div className="text-sm text-slate-500 italic text-center py-4 border-2 border-dashed rounded-md">Chưa có sản phẩm nào được chọn</div>
                    ) : (
                      <div className="border rounded-md bg-white divide-y divide-slate-100">
                        {manualProducts.map((prodId, idx) => {
                          const prod = mockProducts.find(p => p.id === prodId);
                          if (!prod) return null;
                          return (
                            <div key={prodId} className="flex items-center justify-between p-2 hover:bg-slate-50 group">
                               <div className="flex items-center gap-3">
                                  <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500">{idx + 1}</div>
                                  <img src={prod.image} className="w-10 h-10 rounded object-cover border" alt="" />
                                  <div>
                                    <div className="text-sm font-medium line-clamp-1">{prod.name}</div>
                                    <div className="text-xs text-slate-500">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(prod.price)}</div>
                                  </div>
                               </div>
                               <div className="flex items-center">
                                  <Button 
                                    type="button" variant="ghost" size="icon" className="h-8 w-8" 
                                    disabled={idx === 0} 
                                    onClick={() => handleMoveItem(idx, 'up', manualProducts, setManualProducts)}
                                  >
                                    <ArrowUp size={14} className="text-slate-400 hover:text-accent" />
                                  </Button>
                                  <Button 
                                    type="button" variant="ghost" size="icon" className="h-8 w-8" 
                                    disabled={idx === manualProducts.length - 1} 
                                    onClick={() => handleMoveItem(idx, 'down', manualProducts, setManualProducts)}
                                  >
                                    <ArrowDown size={14} className="text-slate-400 hover:text-accent" />
                                  </Button>
                                  <button 
                                    type="button" 
                                    onClick={() => handleRemoveProduct(prodId)}
                                    className="text-slate-400 hover:text-red-500 p-1.5 rounded-md hover:bg-red-50 transition-colors ml-1"
                                  >
                                    <XIcon size={16} />
                                  </button>
                               </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                 </div>
              </div>
            )}
          </div>
        );
      case 'Blog':
        return (
          <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
            <h3 className="font-medium">Nguồn dữ liệu tin tức</h3>
            
            <div className="flex gap-4 mb-4">
               <div className="flex items-center gap-2">
                  <input 
                    type="radio" 
                    id="source-category-blog" 
                    name="sourceType" 
                    checked={sourceType === 'category'} 
                    onChange={() => setSourceType('category')}
                    className="w-4 h-4 text-accent focus:ring-accent"
                  />
                  <label htmlFor="source-category-blog" className="text-sm font-medium cursor-pointer">Theo danh mục (Tự động)</label>
               </div>
               <div className="flex items-center gap-2">
                  <input 
                    type="radio" 
                    id="source-manual-blog" 
                    name="sourceType" 
                    checked={sourceType === 'manual'} 
                    onChange={() => setSourceType('manual')}
                    className="w-4 h-4 text-accent focus:ring-accent"
                  />
                  <label htmlFor="source-manual-blog" className="text-sm font-medium cursor-pointer">Chọn thủ công</label>
               </div>
            </div>

            {sourceType === 'category' ? (
              <>
                <div className="space-y-2">
                  <Label>Chọn danh mục bài viết</Label>
                  <select className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="">-- Tất cả danh mục --</option>
                    {mockPostCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Số lượng hiển thị</Label>
                    <Input type="number" defaultValue={4} />
                  </div>
                  <div className="space-y-2">
                    <Label>Sắp xếp theo</Label>
                    <select className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
                      <option>Mới nhất</option>
                      <option>Xem nhiều nhất</option>
                      <option>Cũ nhất</option>
                    </select>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
                 <div className="space-y-2">
                    <Label>Thêm bài viết</Label>
                    <select 
                      className="w-full h-10 rounded-md border border-input bg-white px-3 py-2 text-sm"
                      onChange={(e) => {
                        handleAddPost(e.target.value);
                        e.target.value = ""; // Reset select
                      }}
                    >
                      <option value="">-- Chọn bài viết để thêm --</option>
                      {mockPosts.map(p => (
                        <option key={p.id} value={p.id}>{p.title}</option>
                      ))}
                    </select>
                 </div>

                 <div className="space-y-2">
                    <Label>Danh sách đã chọn ({manualPosts.length})</Label>
                    {manualPosts.length === 0 ? (
                      <div className="text-sm text-slate-500 italic text-center py-4 border-2 border-dashed rounded-md">Chưa có bài viết nào được chọn</div>
                    ) : (
                      <div className="border rounded-md bg-white divide-y divide-slate-100">
                        {manualPosts.map((postId, idx) => {
                          const post = mockPosts.find(p => p.id === postId);
                          if (!post) return null;
                          return (
                            <div key={postId} className="flex items-center justify-between p-2 hover:bg-slate-50 group">
                               <div className="flex items-center gap-3">
                                  <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500">{idx + 1}</div>
                                  <img src={post.thumbnail} className="w-10 h-8 rounded object-cover border" alt="" />
                                  <div>
                                    <div className="text-sm font-medium line-clamp-1">{post.title}</div>
                                    <div className="text-xs text-slate-500">{new Date(post.created).toLocaleDateString('vi-VN')}</div>
                                  </div>
                               </div>
                               <div className="flex items-center">
                                  <Button 
                                    type="button" variant="ghost" size="icon" className="h-8 w-8" 
                                    disabled={idx === 0} 
                                    onClick={() => handleMoveItem(idx, 'up', manualPosts, setManualPosts)}
                                  >
                                    <ArrowUp size={14} className="text-slate-400 hover:text-accent" />
                                  </Button>
                                  <Button 
                                    type="button" variant="ghost" size="icon" className="h-8 w-8" 
                                    disabled={idx === manualPosts.length - 1} 
                                    onClick={() => handleMoveItem(idx, 'down', manualPosts, setManualPosts)}
                                  >
                                    <ArrowDown size={14} className="text-slate-400 hover:text-accent" />
                                  </Button>
                                  <button 
                                    type="button" 
                                    onClick={() => handleRemovePost(postId)}
                                    className="text-slate-400 hover:text-red-500 p-1.5 rounded-md hover:bg-red-50 transition-colors ml-1"
                                  >
                                    <XIcon size={16} />
                                  </button>
                               </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                 </div>
              </div>
            )}
          </div>
        );
      case 'Partners':
      case 'Gallery':
      case 'TrustBadges':
        return (
          <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
            <h3 className="font-medium">Danh sách hình ảnh</h3>
            
            <div className="space-y-3">
              {galleryItems.map((item, index) => (
                <Card key={item.id} className="relative group hover:border-accent/50 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      {/* Image Preview / Upload Area */}
                      <div className="w-32 aspect-[3/1] bg-slate-100 rounded-md border border-dashed border-slate-300 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors flex-shrink-0 relative overflow-hidden">
                         {item.url ? (
                            <img src={item.url} alt="" className="w-full h-full object-cover" />
                         ) : (
                            <>
                              <ImageIcon size={20} className="text-slate-400 mb-1" />
                              <span className="text-[10px] text-slate-500">Upload</span>
                            </>
                         )}
                      </div>

                      {/* Controls */}
                      <div className="flex-1 grid gap-3">
                         <div className="flex justify-between items-start">
                            <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">ITEM #{index + 1}</span>
                            <div className="flex gap-1">
                                <Button 
                                  type="button" variant="ghost" size="icon" className="h-6 w-6" 
                                  disabled={index === 0} 
                                  onClick={() => handleMoveItem(index, 'up', galleryItems, setGalleryItems)}
                                >
                                  <ArrowUp size={14} className="text-slate-400 hover:text-accent" />
                                </Button>
                                <Button 
                                  type="button" variant="ghost" size="icon" className="h-6 w-6" 
                                  disabled={index === galleryItems.length - 1} 
                                  onClick={() => handleMoveItem(index, 'down', galleryItems, setGalleryItems)}
                                >
                                  <ArrowDown size={14} className="text-slate-400 hover:text-accent" />
                                </Button>
                                <button 
                                  type="button" 
                                  onClick={() => handleRemoveGalleryItem(item.id)}
                                  className="text-slate-400 hover:text-red-500 p-1 rounded-md hover:bg-red-50 transition-colors ml-1"
                                  title="Xóa ảnh này"
                                >
                                  <Trash2 size={16} />
                                </button>
                            </div>
                         </div>
                         <div className="space-y-1">
                            <Label className="text-xs">Liên kết (URL)</Label>
                            <Input 
                              placeholder="https://..." 
                              className="h-8 text-sm" 
                              value={item.link}
                              onChange={(e) => handleUpdateGalleryItem(item.id, 'link', e.target.value)}
                            />
                         </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Button type="button" variant="outline" size="sm" className="w-full gap-2" onClick={handleAddGalleryItem}>
              <Plus size={16} /> Thêm ảnh...
            </Button>
          </div>
        );
      case 'FAQ':
        return (
          <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-medium">Danh sách Câu hỏi thường gặp</h3>
              <Button type="button" variant="outline" size="sm" onClick={handleAddFaq} className="gap-2 h-8">
                <Plus size={14} /> Thêm câu hỏi
              </Button>
            </div>
            
            <div className="space-y-3">
              {faqItems.map((item, index) => (
                <Card key={item.id} className="relative group hover:border-accent/50 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      {/* Controls */}
                      <div className="flex flex-col gap-1 pt-1 items-center">
                          <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded mb-1">#{index + 1}</span>
                          <Button 
                            type="button" variant="ghost" size="icon" className="h-6 w-6" 
                            disabled={index === 0} 
                            onClick={() => handleMoveItem(index, 'up', faqItems, setFaqItems)}
                          >
                            <ArrowUp size={14} className="text-slate-400 hover:text-accent" />
                          </Button>
                          <Button 
                            type="button" variant="ghost" size="icon" className="h-6 w-6" 
                            disabled={index === faqItems.length - 1} 
                            onClick={() => handleMoveItem(index, 'down', faqItems, setFaqItems)}
                          >
                            <ArrowDown size={14} className="text-slate-400 hover:text-accent" />
                          </Button>
                           <button 
                            type="button" 
                            onClick={() => handleRemoveFaq(item.id)}
                            className="text-slate-400 hover:text-red-500 p-1 rounded-md hover:bg-red-50 transition-colors mt-1"
                            title="Xóa câu hỏi này"
                          >
                            <Trash2 size={16} />
                          </button>
                      </div>

                      {/* Content */}
                      <div className="flex-1 space-y-3">
                         <div className="space-y-1">
                            <Label className="text-xs">Câu hỏi</Label>
                            <Input 
                              placeholder="Nhập câu hỏi..." 
                              value={item.question}
                              onChange={(e) => handleUpdateFaq(item.id, 'question', e.target.value)}
                            />
                         </div>
                         <div className="space-y-1">
                            <Label className="text-xs">Câu trả lời</Label>
                            <textarea 
                              className="w-full h-24 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50" 
                              placeholder="Nhập câu trả lời..."
                              value={item.answer}
                              onChange={(e) => handleUpdateFaq(item.id, 'answer', e.target.value)}
                            ></textarea>
                         </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
             {faqItems.length === 0 && (
                <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-lg text-slate-500 bg-slate-50">
                    Chưa có câu hỏi nào. Bấm "Thêm câu hỏi" để bắt đầu.
                </div>
            )}
            {faqItems.length > 0 && (
               <Button type="button" variant="outline" size="sm" className="w-full gap-2 border-dashed" onClick={handleAddFaq}>
                  <Plus size={14} /> Thêm câu hỏi tiếp theo
               </Button>
            )}
          </div>
        );
      case 'About':
        return (
          <div className="space-y-6 border-t border-slate-100 dark:border-slate-800 pt-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                      <Label>Tiêu đề nhỏ (Sub-heading)</Label>
                      <Input 
                        value={aboutConfig.subHeading} 
                        onChange={(e) => setAboutConfig({...aboutConfig, subHeading: e.target.value})} 
                        placeholder="VD: Về chúng tôi"
                      />
                   </div>
                   <div className="space-y-2">
                      <Label>Tiêu đề chính (Heading)</Label>
                      <Input 
                        value={aboutConfig.heading} 
                        onChange={(e) => setAboutConfig({...aboutConfig, heading: e.target.value})}
                        placeholder="VD: Mang đến giá trị thực"
                        className="font-medium text-lg"
                      />
                   </div>
                   <div className="space-y-2">
                      <Label>Mô tả ngắn</Label>
                      <textarea 
                        className="w-full h-32 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                        value={aboutConfig.description}
                        onChange={(e) => setAboutConfig({...aboutConfig, description: e.target.value})}
                        placeholder="Mô tả về doanh nghiệp..."
                      ></textarea>
                   </div>
                   
                   <div className="grid grid-cols-2 gap-4 pt-2">
                      <div className="space-y-2">
                         <Label>Text nút bấm</Label>
                         <Input 
                            value={aboutConfig.buttonText} 
                            onChange={(e) => setAboutConfig({...aboutConfig, buttonText: e.target.value})}
                            placeholder="Xem thêm" 
                          />
                      </div>
                      <div className="space-y-2">
                         <Label>Liên kết</Label>
                         <Input 
                            value={aboutConfig.buttonLink} 
                            onChange={(e) => setAboutConfig({...aboutConfig, buttonLink: e.target.value})}
                            placeholder="/about" 
                          />
                      </div>
                   </div>
                </div>

                <div className="space-y-6">
                   {/* Image Uploader */}
                   <Card>
                      <CardHeader className="py-4"><CardTitle className="text-sm">Hình ảnh minh họa</CardTitle></CardHeader>
                      <CardContent>
                        <div className="aspect-video bg-slate-100 rounded-lg border border-dashed border-slate-300 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors relative group overflow-hidden">
                           {aboutConfig.image ? (
                              <>
                                <img src={aboutConfig.image} alt="Preview" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                   <Button variant="secondary" size="sm" onClick={(e) => { e.stopPropagation(); setAboutConfig({...aboutConfig, image: ''}); }}>Xóa ảnh</Button>
                                </div>
                              </>
                           ) : (
                              <>
                                <ImageIcon size={24} className="text-slate-400 mb-2" />
                                <span className="text-xs text-slate-500">Tải ảnh lên (16:9)</span>
                              </>
                           )}
                        </div>
                      </CardContent>
                   </Card>

                   {/* Stats Builder */}
                   <Card>
                      <CardHeader className="flex flex-row items-center justify-between py-4">
                         <CardTitle className="text-sm">Số liệu ấn tượng</CardTitle>
                         <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={handleAddAboutStat}><Plus size={16}/></Button>
                      </CardHeader>
                      <CardContent className="space-y-3 pt-0">
                         {aboutConfig.stats.map((stat, idx) => (
                           <div key={stat.id} className="flex gap-2 items-center group">
                              <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] text-slate-500 font-medium shrink-0">
                                {idx + 1}
                              </div>
                              <Input 
                                className="h-8 text-sm flex-1" 
                                placeholder="Số liệu (VD: 10+)" 
                                value={stat.value}
                                onChange={(e) => handleUpdateAboutStat(stat.id, 'value', e.target.value)}
                              />
                              <Input 
                                className="h-8 text-sm flex-[1.5]" 
                                placeholder="Nhãn (VD: Năm KN)" 
                                value={stat.label}
                                onChange={(e) => handleUpdateAboutStat(stat.id, 'label', e.target.value)}
                              />
                              <button 
                                type="button"
                                onClick={() => handleRemoveAboutStat(stat.id)}
                                className="text-slate-300 hover:text-red-500 transition-colors p-1"
                              >
                                <XIcon size={16} />
                              </button>
                           </div>
                         ))}
                         {aboutConfig.stats.length === 0 && <div className="text-xs text-center text-slate-400 py-2">Chưa có số liệu nào</div>}
                      </CardContent>
                   </Card>
                </div>
             </div>
          </div>
        );
      case 'CTA':
        return (
           <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
            <h3 className="font-medium">Nội dung CTA</h3>
            <div className="space-y-2">
              <Label>Tiêu đề</Label>
              <Input 
                placeholder="Đăng ký ngay hôm nay" 
                value={ctaConfig.title}
                onChange={(e) => setCtaConfig({...ctaConfig, title: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>Mô tả ngắn</Label>
              <textarea 
                className="w-full h-20 rounded-md border border-input bg-background px-3 py-2 text-sm" 
                placeholder="Mô tả ưu đãi..."
                value={ctaConfig.description}
                onChange={(e) => setCtaConfig({...ctaConfig, description: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nút chính</Label>
                <Input 
                  placeholder="Đăng ký" 
                  value={ctaConfig.buttonText}
                  onChange={(e) => setCtaConfig({...ctaConfig, buttonText: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Link nút chính</Label>
                <Input 
                  placeholder="/register" 
                  value={ctaConfig.buttonLink}
                  onChange={(e) => setCtaConfig({...ctaConfig, buttonLink: e.target.value})}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nút phụ (tuỳ chọn)</Label>
                <Input 
                  placeholder="Tìm hiểu thêm" 
                  value={ctaConfig.secondaryButtonText}
                  onChange={(e) => setCtaConfig({...ctaConfig, secondaryButtonText: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Link nút phụ</Label>
                <Input 
                  placeholder="/about" 
                  value={ctaConfig.secondaryButtonLink}
                  onChange={(e) => setCtaConfig({...ctaConfig, secondaryButtonLink: e.target.value})}
                />
              </div>
            </div>
          </div>
        );
      case 'Services':
      case 'Benefits':
        const isServices = type === 'Services';
        const currentItems = isServices ? servicesConfig.items : benefitsConfig.items;
        const setCurrentItems = isServices 
          ? (items: typeof servicesConfig.items) => setServicesConfig({...servicesConfig, items}) 
          : (items: typeof benefitsConfig.items) => setBenefitsConfig({...benefitsConfig, items});
        
        return (
          <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
            <div className="flex justify-between items-center">
              <h3 className="font-medium">{isServices ? 'Danh sách dịch vụ' : 'Danh sách lợi ích'}</h3>
              <Button type="button" variant="outline" size="sm" className="gap-2 h-8" onClick={() => {
                const newItem = { id: Date.now(), icon: 'Star', title: '', description: '' };
                setCurrentItems([...currentItems, newItem]);
              }}>
                <Plus size={14} /> Thêm mục
              </Button>
            </div>
            
            <div className="space-y-3">
              {currentItems.map((item, index) => (
                <Card key={item.id} className="relative group hover:border-accent/50 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <div className="flex flex-col gap-1 pt-1 items-center">
                        <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">#{index + 1}</span>
                        <Button type="button" variant="ghost" size="icon" className="h-6 w-6" disabled={index === 0}
                          onClick={() => handleMoveItem(index, 'up', currentItems, setCurrentItems)}>
                          <ArrowUp size={14} className="text-slate-400 hover:text-accent" />
                        </Button>
                        <Button type="button" variant="ghost" size="icon" className="h-6 w-6" disabled={index === currentItems.length - 1}
                          onClick={() => handleMoveItem(index, 'down', currentItems, setCurrentItems)}>
                          <ArrowDown size={14} className="text-slate-400 hover:text-accent" />
                        </Button>
                        <button type="button" onClick={() => setCurrentItems(currentItems.filter(i => i.id !== item.id))}
                          className="text-slate-400 hover:text-red-500 p-1 rounded-md hover:bg-red-50 transition-colors mt-1">
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div className="flex-1 space-y-3">
                        <div className="grid grid-cols-3 gap-3">
                          <div className="space-y-1">
                            <Label className="text-xs">Icon</Label>
                            <select className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
                              value={item.icon} onChange={(e) => setCurrentItems(currentItems.map(i => i.id === item.id ? {...i, icon: e.target.value} : i))}>
                              <option value="Star">Star</option>
                              <option value="Check">Check</option>
                              <option value="Shield">Shield</option>
                              <option value="Clock">Clock</option>
                              <option value="Briefcase">Briefcase</option>
                              <option value="Award">Award</option>
                              <option value="Heart">Heart</option>
                              <option value="Zap">Zap</option>
                            </select>
                          </div>
                          <div className="col-span-2 space-y-1">
                            <Label className="text-xs">Tiêu đề</Label>
                            <Input className="h-9" value={item.title} placeholder="Nhập tiêu đề..."
                              onChange={(e) => setCurrentItems(currentItems.map(i => i.id === item.id ? {...i, title: e.target.value} : i))} />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Mô tả</Label>
                          <Input value={item.description} placeholder="Mô tả ngắn..."
                            onChange={(e) => setCurrentItems(currentItems.map(i => i.id === item.id ? {...i, description: e.target.value} : i))} />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'Testimonials':
        return (
          <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
            <div className="flex justify-between items-center">
              <h3 className="font-medium">Đánh giá từ khách hàng</h3>
              <Button type="button" variant="outline" size="sm" className="gap-2 h-8" onClick={() => {
                setTestimonials([...testimonials, { id: Date.now(), name: '', role: '', content: '', avatar: '', rating: 5 }]);
              }}>
                <Plus size={14} /> Thêm đánh giá
              </Button>
            </div>
            
            <div className="space-y-3">
              {testimonials.map((item, index) => (
                <Card key={item.id} className="relative group hover:border-accent/50 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <div className="flex flex-col gap-1 pt-1 items-center">
                        <div className="w-12 h-12 rounded-full bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center cursor-pointer hover:bg-slate-50">
                          <UserIcon size={20} className="text-slate-400" />
                        </div>
                        <button type="button" onClick={() => setTestimonials(testimonials.filter(t => t.id !== item.id))}
                          className="text-slate-400 hover:text-red-500 p-1 rounded-md hover:bg-red-50 transition-colors mt-2">
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div className="flex-1 space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <Label className="text-xs">Họ tên</Label>
                            <Input className="h-9" value={item.name} placeholder="Nguyễn Văn A"
                              onChange={(e) => setTestimonials(testimonials.map(t => t.id === item.id ? {...t, name: e.target.value} : t))} />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Chức vụ / Công ty</Label>
                            <Input className="h-9" value={item.role} placeholder="CEO, ABC Corp"
                              onChange={(e) => setTestimonials(testimonials.map(t => t.id === item.id ? {...t, role: e.target.value} : t))} />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Nội dung đánh giá</Label>
                          <textarea className="w-full h-20 rounded-md border border-input bg-background px-3 py-2 text-sm" 
                            value={item.content} placeholder="Nhập nội dung đánh giá..."
                            onChange={(e) => setTestimonials(testimonials.map(t => t.id === item.id ? {...t, content: e.target.value} : t))} />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Đánh giá sao</Label>
                          <div className="flex gap-1">
                            {[1,2,3,4,5].map(star => (
                              <button key={star} type="button" onClick={() => setTestimonials(testimonials.map(t => t.id === item.id ? {...t, rating: star} : t))}
                                className={cn("p-1", star <= item.rating ? "text-yellow-400" : "text-slate-300")}>
                                <Star size={20} fill={star <= item.rating ? "currentColor" : "none"} />
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'Pricing':
        return (
          <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
            <div className="flex justify-between items-center">
              <h3 className="font-medium">Các gói dịch vụ</h3>
              <Button type="button" variant="outline" size="sm" className="gap-2 h-8" onClick={() => {
                setPricingPlans([...pricingPlans, { id: Date.now(), name: '', price: '', period: '/tháng', features: [], isPopular: false, buttonText: 'Chọn gói', buttonLink: '' }]);
              }}>
                <Plus size={14} /> Thêm gói
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pricingPlans.map((plan, index) => (
                <Card key={plan.id} className={cn("relative", plan.isPopular && "border-accent ring-1 ring-accent")}>
                  {plan.isPopular && <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-white text-xs px-3 py-1 rounded-full">Phổ biến</div>}
                  <CardContent className="p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <Input className="h-9 font-medium" value={plan.name} placeholder="Tên gói"
                        onChange={(e) => setPricingPlans(pricingPlans.map(p => p.id === plan.id ? {...p, name: e.target.value} : p))} />
                      <button type="button" onClick={() => setPricingPlans(pricingPlans.filter(p => p.id !== plan.id))}
                        className="text-slate-400 hover:text-red-500 p-1 ml-2">
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <Input className="h-9 flex-1" value={plan.price} placeholder="Giá"
                        onChange={(e) => setPricingPlans(pricingPlans.map(p => p.id === plan.id ? {...p, price: e.target.value} : p))} />
                      <Input className="h-9 w-24" value={plan.period} placeholder="/tháng"
                        onChange={(e) => setPricingPlans(pricingPlans.map(p => p.id === plan.id ? {...p, period: e.target.value} : p))} />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Tính năng (mỗi dòng 1 tính năng)</Label>
                      <textarea className="w-full h-24 rounded-md border border-input bg-background px-3 py-2 text-sm"
                        value={plan.features.join('\n')} placeholder="Tính năng A&#10;Tính năng B"
                        onChange={(e) => setPricingPlans(pricingPlans.map(p => p.id === plan.id ? {...p, features: e.target.value.split('\n').filter(f => f.trim())} : p))} />
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" id={`popular-${plan.id}`} checked={plan.isPopular}
                        onChange={(e) => setPricingPlans(pricingPlans.map(p => p.id === plan.id ? {...p, isPopular: e.target.checked} : p))}
                        className="w-4 h-4 rounded border-slate-300 text-accent focus:ring-accent" />
                      <label htmlFor={`popular-${plan.id}`} className="text-sm">Đánh dấu phổ biến</label>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Input className="h-8 text-sm" value={plan.buttonText} placeholder="Text nút"
                        onChange={(e) => setPricingPlans(pricingPlans.map(p => p.id === plan.id ? {...p, buttonText: e.target.value} : p))} />
                      <Input className="h-8 text-sm" value={plan.buttonLink} placeholder="Link"
                        onChange={(e) => setPricingPlans(pricingPlans.map(p => p.id === plan.id ? {...p, buttonLink: e.target.value} : p))} />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'CaseStudy':
        return (
          <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
            <div className="flex justify-between items-center">
              <h3 className="font-medium">Dự án tiêu biểu</h3>
              <Button type="button" variant="outline" size="sm" className="gap-2 h-8" onClick={() => {
                setProjects([...projects, { id: Date.now(), title: '', category: '', image: '', description: '', link: '' }]);
              }}>
                <Plus size={14} /> Thêm dự án
              </Button>
            </div>
            
            <div className="space-y-3">
              {projects.map((project, index) => (
                <Card key={project.id} className="relative group hover:border-accent/50 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <div className="w-32 aspect-video bg-slate-100 rounded-md border border-dashed border-slate-300 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 flex-shrink-0">
                        <ImageIcon size={20} className="text-slate-400 mb-1" />
                        <span className="text-[10px] text-slate-500">Upload</span>
                      </div>
                      <div className="flex-1 space-y-3">
                        <div className="flex justify-between">
                          <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">#{index + 1}</span>
                          <button type="button" onClick={() => setProjects(projects.filter(p => p.id !== project.id))}
                            className="text-slate-400 hover:text-red-500 p-1">
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <Label className="text-xs">Tên dự án</Label>
                            <Input className="h-9" value={project.title} placeholder="Tên dự án"
                              onChange={(e) => setProjects(projects.map(p => p.id === project.id ? {...p, title: e.target.value} : p))} />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Danh mục</Label>
                            <Input className="h-9" value={project.category} placeholder="Website, Mobile..."
                              onChange={(e) => setProjects(projects.map(p => p.id === project.id ? {...p, category: e.target.value} : p))} />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Mô tả ngắn</Label>
                          <Input value={project.description} placeholder="Mô tả dự án..."
                            onChange={(e) => setProjects(projects.map(p => p.id === project.id ? {...p, description: e.target.value} : p))} />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Link chi tiết</Label>
                          <Input value={project.link} placeholder="/projects/abc"
                            onChange={(e) => setProjects(projects.map(p => p.id === project.id ? {...p, link: e.target.value} : p))} />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'Career':
        return (
          <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
            <div className="flex justify-between items-center">
              <h3 className="font-medium">Vị trí tuyển dụng</h3>
              <Button type="button" variant="outline" size="sm" className="gap-2 h-8" onClick={() => {
                setJobPositions([...jobPositions, { id: Date.now(), title: '', department: '', location: '', type: 'Full-time', salary: '', description: '' }]);
              }}>
                <Plus size={14} /> Thêm vị trí
              </Button>
            </div>
            
            <div className="space-y-3">
              {jobPositions.map((job, index) => (
                <Card key={job.id} className="relative group hover:border-accent/50 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <div className="flex flex-col gap-1 pt-1 items-center">
                        <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">#{index + 1}</span>
                        <button type="button" onClick={() => setJobPositions(jobPositions.filter(j => j.id !== job.id))}
                          className="text-slate-400 hover:text-red-500 p-1 rounded-md hover:bg-red-50 transition-colors mt-2">
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div className="flex-1 space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <Label className="text-xs">Vị trí</Label>
                            <Input className="h-9" value={job.title} placeholder="Frontend Developer"
                              onChange={(e) => setJobPositions(jobPositions.map(j => j.id === job.id ? {...j, title: e.target.value} : j))} />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Phòng ban</Label>
                            <Input className="h-9" value={job.department} placeholder="Engineering"
                              onChange={(e) => setJobPositions(jobPositions.map(j => j.id === job.id ? {...j, department: e.target.value} : j))} />
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                          <div className="space-y-1">
                            <Label className="text-xs">Địa điểm</Label>
                            <Input className="h-9" value={job.location} placeholder="Hà Nội / Remote"
                              onChange={(e) => setJobPositions(jobPositions.map(j => j.id === job.id ? {...j, location: e.target.value} : j))} />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Loại hình</Label>
                            <select className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
                              value={job.type} onChange={(e) => setJobPositions(jobPositions.map(j => j.id === job.id ? {...j, type: e.target.value} : j))}>
                              <option>Full-time</option>
                              <option>Part-time</option>
                              <option>Contract</option>
                              <option>Internship</option>
                            </select>
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Mức lương</Label>
                            <Input className="h-9" value={job.salary} placeholder="15-25 triệu"
                              onChange={(e) => setJobPositions(jobPositions.map(j => j.id === job.id ? {...j, salary: e.target.value} : j))} />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Mô tả công việc</Label>
                          <textarea className="w-full h-20 rounded-md border border-input bg-background px-3 py-2 text-sm"
                            value={job.description} placeholder="Yêu cầu, quyền lợi..."
                            onChange={(e) => setJobPositions(jobPositions.map(j => j.id === job.id ? {...j, description: e.target.value} : j))} />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'Contact':
        return (
          <div className="space-y-6 border-t border-slate-100 dark:border-slate-800 pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="font-medium">Thông tin liên hệ</h3>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Địa chỉ</Label>
                    <Input value={contactConfig.address} placeholder="123 Nguyễn Huệ, Q1, TP.HCM"
                      onChange={(e) => setContactConfig({...contactConfig, address: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Số điện thoại</Label>
                      <Input value={contactConfig.phone} placeholder="1900 1234"
                        onChange={(e) => setContactConfig({...contactConfig, phone: e.target.value})} />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Email</Label>
                      <Input value={contactConfig.email} placeholder="contact@example.com"
                        onChange={(e) => setContactConfig({...contactConfig, email: e.target.value})} />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Giờ làm việc</Label>
                    <Input value={contactConfig.workingHours} placeholder="T2-T6: 8:00-17:00"
                      onChange={(e) => setContactConfig({...contactConfig, workingHours: e.target.value})} />
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <h3 className="font-medium">Bản đồ</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="show-map" checked={contactConfig.showMap}
                      onChange={(e) => setContactConfig({...contactConfig, showMap: e.target.checked})}
                      className="w-4 h-4 rounded border-slate-300 text-accent focus:ring-accent" />
                    <label htmlFor="show-map" className="text-sm">Hiển thị bản đồ</label>
                  </div>
                  {contactConfig.showMap && (
                    <div className="space-y-1">
                      <Label className="text-xs">Google Maps Embed URL</Label>
                      <textarea className="w-full h-24 rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
                        value={contactConfig.mapEmbed} placeholder="<iframe src='https://www.google.com/maps/embed?...'></iframe>"
                        onChange={(e) => setContactConfig({...contactConfig, mapEmbed: e.target.value})} />
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-medium">Mạng xã hội</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {['facebook', 'zalo', 'youtube', 'tiktok'].map(platform => (
                  <div key={platform} className="space-y-1">
                    <Label className="text-xs capitalize">{platform}</Label>
                    <Input placeholder={`Link ${platform}`} className="h-9"
                      value={contactConfig.socialLinks.find(s => s.platform === platform)?.url || ''}
                      onChange={(e) => {
                        const existing = contactConfig.socialLinks.find(s => s.platform === platform);
                        if (existing) {
                          setContactConfig({...contactConfig, socialLinks: contactConfig.socialLinks.map(s => s.platform === platform ? {...s, url: e.target.value} : s)});
                        } else {
                          setContactConfig({...contactConfig, socialLinks: [...contactConfig.socialLinks, { id: Date.now(), platform, url: e.target.value }]});
                        }
                      }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'Footer':
        return (
          <div className="space-y-6 border-t border-slate-100 dark:border-slate-800 pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="font-medium">Thông tin chung</h3>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Logo Footer</Label>
                    <div className="w-32 h-12 bg-slate-100 rounded-md border border-dashed border-slate-300 flex items-center justify-center cursor-pointer hover:bg-slate-50">
                      <ImageIcon size={20} className="text-slate-400" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Mô tả công ty</Label>
                    <textarea className="w-full h-20 rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={footerConfig.description} placeholder="Công ty TNHH ABC..."
                      onChange={(e) => setFooterConfig({...footerConfig, description: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Copyright</Label>
                    <Input value={footerConfig.copyright} placeholder="© 2024 Company. All rights reserved."
                      onChange={(e) => setFooterConfig({...footerConfig, copyright: e.target.value})} />
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-medium">Cột liên kết</h3>
                  <Button type="button" variant="outline" size="sm" className="gap-1 h-7 text-xs" onClick={() => {
                    setFooterConfig({...footerConfig, columns: [...footerConfig.columns, { id: Date.now(), title: '', links: [] }]});
                  }}>
                    <Plus size={12} /> Thêm cột
                  </Button>
                </div>
                <div className="space-y-3">
                  {footerConfig.columns.map((col, colIndex) => (
                    <Card key={col.id} className="p-3">
                      <div className="flex justify-between items-center mb-2">
                        <Input className="h-8 w-40 font-medium" value={col.title} placeholder="Tiêu đề cột"
                          onChange={(e) => setFooterConfig({...footerConfig, columns: footerConfig.columns.map(c => c.id === col.id ? {...c, title: e.target.value} : c)})} />
                        <button type="button" onClick={() => setFooterConfig({...footerConfig, columns: footerConfig.columns.filter(c => c.id !== col.id)})}
                          className="text-slate-400 hover:text-red-500 p-1">
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div className="space-y-2 pl-2 border-l-2 border-slate-100">
                        {col.links.map((link, linkIndex) => (
                          <div key={linkIndex} className="flex gap-2">
                            <Input className="h-7 text-xs flex-1" value={link.label} placeholder="Label"
                              onChange={(e) => {
                                const newLinks = [...col.links];
                                newLinks[linkIndex] = {...link, label: e.target.value};
                                setFooterConfig({...footerConfig, columns: footerConfig.columns.map(c => c.id === col.id ? {...c, links: newLinks} : c)});
                              }} />
                            <Input className="h-7 text-xs flex-1" value={link.url} placeholder="/url"
                              onChange={(e) => {
                                const newLinks = [...col.links];
                                newLinks[linkIndex] = {...link, url: e.target.value};
                                setFooterConfig({...footerConfig, columns: footerConfig.columns.map(c => c.id === col.id ? {...c, links: newLinks} : c)});
                              }} />
                            <button type="button" className="text-slate-300 hover:text-red-500"
                              onClick={() => {
                                const newLinks = col.links.filter((_, i) => i !== linkIndex);
                                setFooterConfig({...footerConfig, columns: footerConfig.columns.map(c => c.id === col.id ? {...c, links: newLinks} : c)});
                              }}>
                              <XIcon size={14} />
                            </button>
                          </div>
                        ))}
                        <button type="button" className="text-xs text-accent hover:underline"
                          onClick={() => {
                            const newLinks = [...col.links, { label: '', url: '' }];
                            setFooterConfig({...footerConfig, columns: footerConfig.columns.map(c => c.id === col.id ? {...c, links: newLinks} : c)});
                          }}>
                          + Thêm link
                        </button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
            <h3 className="font-medium">Nội dung chi tiết</h3>
            <LexicalEditor initialContent={""} />
          </div>
        );
    }
  };

  // Step 1: Select Type
  if (step === 1) {
    return (
      <div className="max-w-5xl mx-auto space-y-6 pb-20">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Chọn loại Component</h1>
            <p className="text-sm text-slate-500">Chọn module bạn muốn thêm vào trang chủ</p>
          </div>
          <Link to="/home-components"><Button variant="ghost">Hủy bỏ</Button></Link>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {COMPONENT_TYPES.map((t) => {
            const Icon = t.icon;
            return (
              <button 
                key={t.value}
                onClick={() => handleTypeSelect(t.value)}
                className="flex flex-col items-center p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-accent hover:shadow-md transition-all text-center group"
              >
                <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-3 group-hover:bg-accent/10 group-hover:text-accent transition-colors">
                  <Icon size={24} />
                </div>
                <div className="font-medium text-slate-900 dark:text-slate-100">{t.label}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.description}</div>
              </button>
            )
          })}
        </div>
      </div>
    );
  }

  // Step 2: Fill Form
  const TypeInfo = COMPONENT_TYPES.find(t => t.value === type);
  const TypeIcon = TypeInfo?.icon || Grid;

  return (
    <div className={cn("mx-auto space-y-6 pb-20", type === 'Hero' ? "max-w-5xl" : "max-w-3xl")}>
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-accent/10 rounded-lg text-accent">
            <TypeIcon size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{isEdit ? `Sửa ${TypeInfo?.label}` : `Thêm ${TypeInfo?.label}`}</h1>
            <p className="text-sm text-slate-500">{TypeInfo?.description}</p>
          </div>
        </div>
        {!isEdit && <Button variant="ghost" onClick={() => setStep(1)}>Chọn lại loại</Button>}
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-2">
                <Label>Tên hiển thị (Admin Label)</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="VD: Banner Khuyến mãi Tết" required />
              </div>
              <div className="space-y-2">
                <Label>Trạng thái</Label>
                <select 
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={active ? 'active' : 'inactive'}
                  onChange={(e) => setActive(e.target.value === 'active')}
                >
                  <option value="active">Hiển thị</option>
                  <option value="inactive">Ẩn</option>
                </select>
              </div>
            </div>

            {/* Dynamic Fields Based on Type */}
            {renderSpecificFields()}

          </CardContent>
          
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 rounded-b-lg flex justify-end gap-3">
            <Link to="/home-components"><Button type="button" variant="ghost">Hủy bỏ</Button></Link>
            <Button type="submit" className="bg-accent">{isEdit ? 'Lưu thay đổi' : 'Tạo mới'}</Button>
          </div>
        </form>
      </Card>

      {/* Responsive Preview Components */}
      {type === 'Hero' && (
        <HeroBannerPreview slides={heroSlides} brandColor={brandColor} />
      )}
      {type === 'Stats' && (
        <StatsPreview items={statsItems} brandColor={brandColor} />
      )}
      {type === 'FAQ' && (
        <FaqPreview items={faqItems} brandColor={brandColor} />
      )}
      {(type === 'Partners' || type === 'Gallery' || type === 'TrustBadges') && (
        <GalleryPreview items={galleryItems} brandColor={brandColor} componentType={type as 'Partners' | 'Gallery' | 'TrustBadges'} />
      )}
      {type === 'Testimonials' && (
        <TestimonialsPreview items={testimonials} brandColor={brandColor} />
      )}
      {type === 'Pricing' && (
        <PricingPreview plans={pricingPlans} brandColor={brandColor} />
      )}
      {type === 'Services' && (
        <ServicesPreview 
          items={servicesConfig.items} 
          brandColor={brandColor} 
          componentType="Services"
        />
      )}
      {type === 'Benefits' && (
        <BenefitsPreview 
          items={benefitsConfig.items} 
          brandColor={brandColor} 
        />
      )}
      {type === 'About' && (
        <AboutPreview config={aboutConfig} brandColor={brandColor} />
      )}
      {type === 'CTA' && (
        <CtaPreview config={ctaConfig} brandColor={brandColor} />
      )}
      {type === 'Contact' && (
        <ContactPreview config={contactConfig} brandColor={brandColor} />
      )}
      {type === 'Career' && (
        <CareerPreview jobs={jobPositions} brandColor={brandColor} />
      )}
      {type === 'CaseStudy' && (
        <CaseStudyPreview projects={projects} brandColor={brandColor} />
      )}
      {type === 'Blog' && (
        <BlogPreview brandColor={brandColor} postCount={manualPosts.length || 4} />
      )}
      {(type === 'ProductList' || type === 'ServiceList') && (
        <ProductListPreview 
          brandColor={brandColor} 
          itemCount={manualProducts.length || 8} 
          componentType={type as 'ProductList' | 'ServiceList'} 
        />
      )}
      {type === 'Footer' && (
        <FooterPreview config={footerConfig} brandColor={brandColor} />
      )}
    </div>
  );
};

// --- COLOR UTILS ---
const hexToHSL = (hex: string): { h: number; s: number; l: number } => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { h: 0, s: 0, l: 0 };
  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
};

const hslToHex = (h: number, s: number, l: number): string => {
  s /= 100; l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
};

const generateTintsShades = (hex: string): string[] => {
  const { h, s, l } = hexToHSL(hex);
  const lightnesses = [95, 85, 75, 65, 55, 45, 35, 25, 15, 5];
  return lightnesses.map(newL => hslToHex(h, s, newL));
};

// --- SETTINGS PAGE ---
const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [brandColor, setBrandColor] = useState(() => {
    return localStorage.getItem('brandColor') || '#3b82f6';
  });

  // Save brandColor to localStorage when changed
  React.useEffect(() => {
    localStorage.setItem('brandColor', brandColor);
  }, [brandColor]);

  const tabs = [
    { id: 'general', label: 'Chung' },
    { id: 'contact', label: 'Liên hệ' },
    { id: 'seo', label: 'SEO' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Cài đặt hệ thống</h1>
        <p className="text-slate-500">Quản lý các cấu hình chung cho website của bạn.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-64 flex-shrink-0">
          <div className="flex flex-col space-y-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "text-left px-4 py-2 rounded-md text-sm font-medium transition-colors",
                  activeTab === tab.id ? "bg-white shadow-sm text-accent" : "text-slate-600 hover:bg-white/50"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 space-y-6">
          {activeTab === 'general' && (
            <>
              <Card>
                <CardHeader><CardTitle>Thông tin chung</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Tên Website</Label>
                    <Input defaultValue="VietAdmin Shop" />
                  </div>
                  <div className="space-y-2">
                    <Label>Mô tả ngắn</Label>
                    <Input defaultValue="Hệ thống bán hàng trực tuyến hàng đầu" />
                  </div>
                  <div className="space-y-2">
                    <Label>Múi giờ</Label>
                    <select className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
                      <option>GMT+07:00 Bangkok, Hanoi, Jakarta</option>
                    </select>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Màu sắc thương hiệu</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3 mb-3">
                    <input
                      type="color"
                      value={brandColor}
                      onChange={(e) => setBrandColor(e.target.value)}
                      className="w-10 h-10 rounded-lg cursor-pointer border border-slate-200 dark:border-slate-700"
                    />
                    <Input 
                      value={brandColor.toUpperCase()} 
                      onChange={(e) => {
                        const val = e.target.value;
                        if (/^#[0-9A-Fa-f]{6}$/.test(val)) setBrandColor(val);
                      }}
                      className="w-24 font-mono text-sm uppercase"
                      maxLength={7}
                    />
                    <span className="text-xs text-slate-500 dark:text-slate-400">Màu chủ đạo</span>
                  </div>
                  <div className="flex rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
                    {generateTintsShades(brandColor).map((shade, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setBrandColor(shade)}
                        className="flex-1 h-9 transition-all hover:scale-y-125 hover:z-10 relative group"
                        style={{ backgroundColor: shade }}
                        title={shade.toUpperCase()}
                      >
                        <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 text-[9px] font-mono font-bold"
                          style={{ color: idx < 5 ? '#000' : '#fff' }}>
                          {shade.toUpperCase().slice(1)}
                        </span>
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-slate-400 mt-2">Click vào shade để chọn</p>
                </CardContent>
              </Card>
            </>
          )}
          
          {activeTab === 'contact' && (
            <Card>
              <CardHeader><CardTitle>Thông tin liên hệ</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Email liên hệ</Label>
                  <Input defaultValue="contact@vietadmin.com" />
                </div>
                <div className="space-y-2">
                  <Label>Hotline</Label>
                  <Input defaultValue="1900 1234" />
                </div>
                <div className="space-y-2">
                  <Label>Địa chỉ</Label>
                  <Input defaultValue="123 Nguyễn Huệ, Quận 1, TP.HCM" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Facebook</Label>
                    <Input defaultValue="https://facebook.com/vietadmin" placeholder="URL Facebook" />
                  </div>
                  <div className="space-y-2">
                    <Label>Zalo</Label>
                    <Input defaultValue="0901234567" placeholder="Số Zalo" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Google Maps Embed</Label>
                  <Input defaultValue="https://maps.google.com/..." placeholder="URL nhúng Google Maps" />
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'seo' && (
            <Card>
              <CardHeader><CardTitle>Cài đặt SEO</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Meta Title mặc định</Label>
                  <Input defaultValue="VietAdmin - Hệ thống bán hàng trực tuyến" />
                  <p className="text-xs text-slate-500">Tối đa 60 ký tự</p>
                </div>
                <div className="space-y-2">
                  <Label>Meta Description mặc định</Label>
                  <textarea className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm" defaultValue="VietAdmin cung cấp giải pháp bán hàng online chuyên nghiệp với hàng ngàn sản phẩm chất lượng cao." />
                  <p className="text-xs text-slate-500">Tối đa 160 ký tự</p>
                </div>
                <div className="space-y-2">
                  <Label>Meta Keywords</Label>
                  <Input defaultValue="bán hàng online, shop online, vietadmin" placeholder="từ khóa 1, từ khóa 2, ..." />
                </div>
                <div className="space-y-2">
                  <Label>Hình ảnh OG mặc định</Label>
                  <div className="flex gap-2">
                    <Input defaultValue="/og-image.jpg" placeholder="URL hình ảnh" className="flex-1" />
                    <Button variant="outline"><Upload size={14} /></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex justify-end">
            <Button className="bg-accent" onClick={() => toast.success("Đã lưu cài đặt")}>
              <Save size={16} className="mr-2"/> Lưu thay đổi
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- IMAGES PAGE ---
const ImagesPage = () => (
  <div className="space-y-6">
    <div className="flex justify-between items-center">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Thư viện ảnh</h1>
      <Button className="gap-2"><Upload size={16}/> Tải ảnh lên</Button>
    </div>
    
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {mockImages.map((img) => (
        <div key={img.id} className="group relative aspect-square rounded-lg border border-slate-200 bg-white overflow-hidden hover:shadow-md transition-all">
          <img src={img.url} alt={img.filename} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full"><Edit size={14} /></Button>
            <Button variant="destructive" size="icon" className="h-8 w-8 rounded-full"><Trash2 size={14} /></Button>
          </div>
          <div className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm p-2 text-xs truncate border-t border-slate-100 dark:border-slate-800">
            {img.filename}
          </div>
        </div>
      ))}
    </div>
  </div>
);

// --- PLACEHOLDER FOR OTHER PAGES ---
const ComingSoon = ({ title }: { title: string }) => (
  <div className="flex flex-col items-center justify-center min-h-[400px] text-center space-y-4">
    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
      <MoreHorizontal size={32} />
    </div>
    <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
    <p className="text-slate-500 max-w-sm">Trang này đã được định tuyến nhưng chưa có nội dung chi tiết trong bản demo này.</p>
    <Link to="/dashboard"><Button variant="outline">Quay về Dashboard</Button></Link>
  </div>
);

// --- ROUTES CONFIGURATION ---
const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          
          {/* Posts */}
          <Route path="posts" element={<PostsList />} />
          <Route path="posts/create" element={<PostForm />} />
          <Route path="posts/:id/edit" element={<PostForm isEdit />} />
          
          {/* Post Categories */}
          <Route path="post-categories" element={<PostCategoriesList />} />
          <Route path="post-categories/create" element={<PostCategoryForm />} />
          <Route path="post-categories/:id/edit" element={<PostCategoryForm isEdit />} />
          
          {/* Comments */}
          <Route path="comments" element={<CommentsList />} />

          {/* E-Commerce */}
          <Route path="products" element={<ProductsList />} />
          <Route path="products/create" element={<ProductForm />} />
          <Route path="products/:id/edit" element={<ProductForm isEdit />} />
          
          <Route path="categories" element={<ProductCategoriesList />} />
          <Route path="categories/create" element={<ProductCategoryForm />} />
          <Route path="categories/:id/edit" element={<ProductCategoryForm isEdit />} />
          
          <Route path="customers" element={<CustomersList />} />
          <Route path="customers/create" element={<CustomerForm />} />
          <Route path="customers/:id/edit" element={<CustomerForm isEdit />} />

          {/* Users & Roles */}
          <Route path="users" element={<UsersList />} />
          <Route path="users/create" element={<UserForm />} />
          <Route path="users/:id/edit" element={<UserForm isEdit />} />

          <Route path="roles" element={<RolesList />} />
          <Route path="roles/create" element={<RoleForm />} />
          <Route path="roles/:id/edit" element={<RoleForm isEdit />} />

          {/* Website Management - UPDATED */}
          <Route path="menus" element={<MenuBuilder />} />
          <Route path="home-components" element={<HomeComponentsList />} />
          <Route path="home-components/create" element={<HomeComponentForm />} />
          <Route path="home-components/:id/edit" element={<HomeComponentForm isEdit />} />

          {/* Others */}
          <Route path="images" element={<ImagesPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
};

export default App;
