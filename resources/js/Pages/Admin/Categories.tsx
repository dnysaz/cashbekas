import AdminLayout from '@/Layouts/AdminLayout';
import { PageProps } from '@/types';
import { Head, router } from '@inertiajs/react';
import { useRef, useState } from 'react';
import { storageUrl } from '@/utils';

interface CategoryItem {
    id: number;
    name: string;
    slug: string;
    icon: string | null;
    parent_id: number | null;
    sort_order: number;
    description: string | null;
    listings_count: number;
    total_listings?: number;
    children: (CategoryItem & { listings_count: number })[];
}

interface CategoriesPageProps extends Record<string, unknown> {
    categories: CategoryItem[];
    stats: {
        total: number;
        parents: number;
        subcategories: number;
        with_listings: number;
    };
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
    return (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-gray-700 transition-all">
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-sm text-gray-500 mt-0.5">{label}</p>
            <div className={`w-2 h-2 rounded-full mt-3 ${color}`} />
        </div>
    );
}

const EMOJI_LIST = [
    '📱', '💻', '📟', '📷', '🔊', '📺', '🔌', '🎮',
    '🚗', '🏍️', '🚲', '🔧', '🏠', '🪑', '🍳', '🎨', '🧊',
    '👕', '👔', '👗', '👶', '👟', '⌚', '⚽', '📚', '🎸', '🎲',
    '🏢', '🌳', '🏬', '🛠️', '📖', '🍕', '💊', '🎫', '📦',
    '🎵', '🐾', '💍', '👑', '🎒', '🧸', '🏋️', '🎧', '💡', '🖥️',
];

export default function CategoriesPage({ categories, stats }: PageProps<CategoriesPageProps>) {
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<CategoryItem | null>(null);
    const [deleting, setDeleting] = useState<CategoryItem | null>(null);
    const [processing, setProcessing] = useState(false);

    const iconFileRef = useRef<HTMLInputElement>(null);

    // Form state
    const [formName, setFormName] = useState('');
    const [formSlug, setFormSlug] = useState('');
    const [formIcon, setFormIcon] = useState('');
    const [formParentId, setFormParentId] = useState<string>('');
    const [formSortOrder, setFormSortOrder] = useState('0');
    const [formDescription, setFormDescription] = useState('');
    const [formIconFile, setFormIconFile] = useState<File | null>(null);
    const [iconPreview, setIconPreview] = useState<string | null>(null);

    const openCreate = (parentId?: number) => {
        setEditing(null);
        setFormName('');
        setFormSlug('');
        setFormIcon('');
        setFormParentId(parentId ? String(parentId) : '');
        setFormSortOrder('0');
        setFormDescription('');
        setFormIconFile(null);
        setIconPreview(null);
        setShowModal(true);
    };

    const openEdit = (cat: CategoryItem) => {
        setEditing(cat);
        setFormName(cat.name);
        setFormSlug(cat.slug);
        setFormIcon(cat.icon || '');
        setFormParentId(cat.parent_id ? String(cat.parent_id) : '');
        setFormSortOrder(String(cat.sort_order));
        setFormDescription(cat.description || '');
        setFormIconFile(null);
        const isImageIcon = cat.icon && (cat.icon.includes('/') || cat.icon.startsWith('http'));
        setIconPreview(isImageIcon ? (storageUrl(cat.icon) ?? null) : null);
        setShowModal(true);
    };

    const handleSave = () => {
        if (!formName.trim()) return;
        setProcessing(true);

        if (formIconFile) {
            const formData = new FormData();
            formData.append('name', formName.trim());
            if (formSlug.trim()) formData.append('slug', formSlug.trim());
            if (formIcon) formData.append('icon', formIcon);
            if (formParentId) formData.append('parent_id', formParentId);
            formData.append('sort_order', String(Number(formSortOrder) || 0));
            if (formDescription.trim()) formData.append('description', formDescription.trim());
            formData.append('icon_image', formIconFile);

            const url = editing
                ? route('admin.categories.update', editing.id)
                : route('admin.categories.store');

            router.post(url, formData, {
                preserveState: true,
                preserveScroll: true,
                onFinish: () => { setProcessing(false); setShowModal(false); },
                onError: () => { setProcessing(false); },
            });
        } else {
            const payload = {
                name: formName.trim(),
                slug: formSlug.trim() || undefined,
                icon: formIcon || null,
                parent_id: formParentId ? Number(formParentId) : null,
                sort_order: Number(formSortOrder) || 0,
                description: formDescription.trim() || null,
            };

            if (editing) {
                router.post(route('admin.categories.update', editing.id), payload, {
                    preserveState: true,
                    preserveScroll: true,
                    onFinish: () => { setProcessing(false); setShowModal(false); },
                    onError: () => { setProcessing(false); },
                });
            } else {
                router.post(route('admin.categories.store'), payload, {
                    preserveState: true,
                    preserveScroll: true,
                    onFinish: () => { setProcessing(false); setShowModal(false); },
                    onError: () => { setProcessing(false); },
                });
            }
        }
    };

    const handleDelete = () => {
        if (!deleting) return;
        setProcessing(true);
        router.delete(route('admin.categories.destroy', deleting.id), {
            preserveState: true,
            preserveScroll: true,
            onFinish: () => { setProcessing(false); setDeleting(null); },
        });
    };

    return (
        <AdminLayout>
            <Head title="Categories — Admin" />

            <div className="p-4 sm:p-6 lg:p-8">
                {/* Page Title */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-white">Categories</h1>
                        <p className="text-gray-500 mt-1 text-sm">Manage product categories and subcategories</p>
                    </div>
                    <button
                        onClick={() => openCreate()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium rounded-xl transition-colors"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Create Category
                    </button>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <StatCard label="Total Categories" value={stats.total} color="bg-cyan-500" />
                    <StatCard label="Parent Categories" value={stats.parents} color="bg-blue-500" />
                    <StatCard label="Subcategories" value={stats.subcategories} color="bg-purple-500" />
                    <StatCard label="With Listings" value={stats.with_listings} color="bg-emerald-500" />
                </div>

                {/* Categories Grid */}
                {categories.length === 0 ? (
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-16 text-center">
                        <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center bg-gray-800 rounded-2xl">
                            <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                            </svg>
                        </div>
                        <p className="text-gray-500 text-sm mb-4">No categories yet. Create your first category to get started.</p>
                        <button
                            onClick={() => openCreate()}
                            className="inline-flex items-center gap-2 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium rounded-xl transition-colors"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Create Category
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {categories.map((cat) => (
                            <ParentCategoryCard
                                key={cat.id}
                                category={cat}
                                onEdit={openEdit}
                                onDelete={setDeleting}
                                onAddSub={openCreate}
                            />
                        ))}
                    </div>
                )}

                {/* ─── Create/Edit Modal (wider) ───────────────────── */}
                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => { if (!processing) setShowModal(false); }}>
                        <div className="absolute inset-0 bg-black/70" />
                        <div
                            className="relative bg-gray-900 border border-gray-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                onClick={() => { if (!processing) setShowModal(false); }}
                                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
                                disabled={processing}
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>

                            <h3 className="text-xl font-semibold text-white mb-7">
                                {editing ? 'Edit Category' : (formParentId ? 'Add Subcategory' : 'Create Category')}
                            </h3>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-4">
                                {/* Name */}
                                <div className={formParentId ? 'lg:col-span-2' : ''}>
                                    <label className="block text-sm text-gray-400 mb-1.5 font-medium">Name *</label>
                                    <input
                                        type="text"
                                        value={formName}
                                        onChange={(e) => {
                                            setFormName(e.target.value);
                                            if (!editing) setFormSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
                                        }}
                                        placeholder="Category name"
                                        className="w-full px-3.5 py-3 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                                    />
                                </div>

                                {/* Slug */}
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1.5 font-medium">Slug</label>
                                    <input
                                        type="text"
                                        value={formSlug}
                                        onChange={(e) => setFormSlug(e.target.value)}
                                        placeholder="auto-generated"
                                        className="w-full px-3.5 py-3 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                                    />
                                </div>

                                {/* Sort Order */}
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1.5 font-medium">Sort Order</label>
                                    <input
                                        type="number"
                                        value={formSortOrder}
                                        onChange={(e) => setFormSortOrder(e.target.value)}
                                        min="0"
                                        max="999"
                                        className="w-full px-3.5 py-3 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                                    />
                                </div>

                                {/* Parent — only show when adding subcategory or editing */}
                                {(formParentId || editing) && (
                                    <div className="lg:col-span-2">
                                        <label className="block text-sm text-gray-400 mb-1.5 font-medium">
                                            Parent Category
                                        </label>
                                        <select
                                            value={formParentId}
                                            onChange={(e) => setFormParentId(e.target.value)}
                                            className="w-full px-3.5 py-3 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                                        >
                                            <option value="">— Top Level —</option>
                                            {categories
                                                .filter((p) => !editing || p.id !== editing.id)
                                                .map((parent) => (
                                                    <option key={parent.id} value={parent.id}>
                                                        {parent.icon || '📦'} {parent.name}
                                                    </option>
                                                ))}
                                        </select>
                                    </div>
                                )}

                                {/* Icon - full width section */}
                                <div className="lg:col-span-2">
                                    <label className="block text-sm text-gray-400 mb-1.5 font-medium">Icon</label>

                                    {/* Tabs: Emoji / Upload Image */}
                                    <div className="flex items-center gap-2 mb-4">
                                        <button
                                            type="button"
                                            onClick={() => { setFormIconFile(null); setIconPreview(null); }}
                                            className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors ${
                                                !formIconFile
                                                    ? 'bg-cyan-600/20 text-cyan-400 border border-cyan-800/30'
                                                    : 'bg-gray-800 text-gray-400 border border-gray-700 hover:text-gray-200'
                                            }`}
                                        >
                                            Emoji
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => iconFileRef.current?.click()}
                                            className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors ${
                                                formIconFile
                                                    ? 'bg-cyan-600/20 text-cyan-400 border border-cyan-800/30'
                                                    : 'bg-gray-800 text-gray-400 border border-gray-700 hover:text-gray-200'
                                            }`}
                                        >
                                            Upload Image
                                        </button>
                                        {(editing && iconPreview && !formIconFile) && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (confirm('Remove current icon image?')) {
                                                        router.post(route('admin.categories.remove-icon', editing.id), {}, {
                                                            preserveState: true,
                                                            preserveScroll: true,
                                                            onSuccess: () => { setIconPreview(null); setFormIcon(''); },
                                                        });
                                                    }
                                                }}
                                                className="px-4 py-2 text-xs font-medium rounded-lg bg-red-600/10 text-red-400 border border-red-800/30 hover:bg-red-600/20 transition-colors"
                                            >
                                                Remove Icon
                                            </button>
                                        )}
                                    </div>

                                    {/* Hidden file input */}
                                    <input
                                        ref={iconFileRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp,image/svg+xml"
                                        className="hidden"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                setFormIconFile(file);
                                                setFormIcon('');
                                                setIconPreview(URL.createObjectURL(file));
                                            }
                                        }}
                                    />

                                    {/* Icon preview area */}
                                    <div className="flex items-start gap-6">
                                        {/* Preview box */}
                                        <div className="shrink-0">
                                            {(iconPreview || formIconFile) ? (
                                                <div className="w-20 h-20 rounded-xl bg-gray-800 border border-gray-700 overflow-hidden flex items-center justify-center">
                                                    <img
                                                        src={iconPreview || (formIconFile ? URL.createObjectURL(formIconFile) : '')}
                                                        alt="Icon preview"
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                            ) : formIcon && !formIcon.includes('/') && !formIcon.startsWith('http') ? (
                                                <div className="w-20 h-20 flex items-center justify-center bg-gray-800 rounded-xl text-3xl border border-gray-700">
                                                    {formIcon}
                                                </div>
                                            ) : (
                                                <div className="w-20 h-20 flex items-center justify-center bg-gray-800 rounded-xl text-gray-600 border border-gray-700">
                                                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                </div>
                                            )}
                                        </div>

                                        {/* Emoji picker (only when not uploading) */}
                                        {!formIconFile ? (
                                            <div className="flex-1 min-w-0">
                                                <input
                                                    type="text"
                                                    value={formIcon}
                                                    onChange={(e) => setFormIcon(e.target.value)}
                                                    placeholder="Type an emoji or pick one below..."
                                                    maxLength={10}
                                                    className="w-full px-3.5 py-3 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 mb-3"
                                                />
                                                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                                                    {EMOJI_LIST.map((emoji) => (
                                                        <button
                                                            key={emoji}
                                                            type="button"
                                                            onClick={() => setFormIcon(emoji)}
                                                            className={`w-9 h-9 flex items-center justify-center rounded-lg text-lg transition-colors ${
                                                                formIcon === emoji
                                                                    ? 'bg-cyan-600/30 ring-2 ring-cyan-500/50'
                                                                    : 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                                                            }`}
                                                        >
                                                            {emoji}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex-1 flex items-center text-sm text-gray-500">
                                                {formIconFile?.name}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Description */}
                                <div className="lg:col-span-2">
                                    <label className="block text-sm text-gray-400 mb-1.5 font-medium">Description</label>
                                    <textarea
                                        value={formDescription}
                                        onChange={(e) => setFormDescription(e.target.value)}
                                        rows={3}
                                        placeholder="Optional description..."
                                        className="w-full px-3.5 py-3 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 resize-none"
                                    />
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3 mt-8 pt-5 border-t border-gray-800">
                                <button
                                    onClick={() => { if (!processing) setShowModal(false); }}
                                    disabled={processing}
                                    className="flex-1 px-4 py-3 bg-gray-800 text-gray-300 text-sm font-medium rounded-xl hover:bg-gray-700 transition-colors disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={processing || !formName.trim()}
                                    className="flex-1 px-4 py-3 bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium rounded-xl transition-colors disabled:opacity-50"
                                >
                                    {processing ? 'Saving...' : editing ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Delete Confirmation Modal */}
                {deleting && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => { if (!processing) setDeleting(null); }}>
                        <div className="absolute inset-0 bg-black/70" />
                        <div className="relative bg-gray-900 border border-gray-800 rounded-2xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
                            <h3 className="text-lg font-semibold text-white mb-2">Delete Category</h3>
                            <p className="text-sm text-gray-400 mb-1">
                                Are you sure you want to delete <span className="text-white font-medium">{deleting.icon} {deleting.name}</span>?
                            </p>
                            {deleting.children.length > 0 && (
                                <p className="text-sm text-yellow-400 mb-1">
                                    ⚠️ {deleting.children.length} subcategor{deleting.children.length > 1 ? 'ies' : 'y'} will be moved to the parent level.
                                </p>
                            )}
                            {deleting.listings_count > 0 ? (
                                <p className="text-sm text-red-400 mt-2">
                                    Cannot delete — {deleting.listings_count} listing{deleting.listings_count > 1 ? 's' : ''} are using this category.
                                </p>
                            ) : (
                                <p className="text-sm text-gray-500 mt-2">This action cannot be undone.</p>
                            )}
                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={() => setDeleting(null)}
                                    disabled={processing}
                                    className="flex-1 px-4 py-2.5 bg-gray-800 text-gray-300 text-sm font-medium rounded-xl hover:bg-gray-700 transition-colors disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDelete}
                                    disabled={processing || deleting.listings_count > 0}
                                    className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {processing ? 'Deleting...' : 'Delete'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}

// ─── Parent Category Card (Grid) ─────────────────────────────

function ParentCategoryCard({
    category,
    onEdit,
    onDelete,
    onAddSub,
}: {
    category: CategoryItem;
    onEdit: (cat: CategoryItem) => void;
    onDelete: (cat: CategoryItem) => void;
    onAddSub: (parentId: number) => void;
}) {
    return (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden hover:border-gray-700 transition-all group/card flex flex-col">
            {/* Card Header */}
            <div className="p-5 pb-4">
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 flex items-center justify-center bg-gray-800 rounded-xl shrink-0 overflow-hidden">
                            {category.icon && (category.icon.includes('/') || category.icon.startsWith('http')) ? (
                                <img src={storageUrl(category.icon) ?? ''} alt="" className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-2xl">{category.icon || '📦'}</span>
                            )}
                        </div>
                        <div>
                            <h3 className="text-base font-semibold text-white">{category.name}</h3>
                            <p className="text-xs text-gray-500 font-mono mt-0.5">{category.slug}</p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => onEdit(category)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-cyan-400 hover:bg-gray-800 transition-colors"
                            title="Edit"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </button>
                        <button
                            onClick={() => onDelete(category)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-400 hover:bg-gray-800 transition-colors"
                            title="Delete"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Description */}
                {category.description && (
                    <p className="text-xs text-gray-500 mt-3 line-clamp-2">{category.description}</p>
                )}

                {/* Meta */}
                <div className="flex items-center gap-3 mt-3 text-xs text-gray-600">
                    <span>{category.children.length} subcategor{category.children.length !== 1 ? 'ies' : 'y'}</span>
                    {(category.total_listings ?? category.listings_count) > 0 && (
                        <>
                            <span className="text-gray-700">·</span>
                            <span className="text-emerald-500">{category.total_listings ?? category.listings_count} listings</span>
                        </>
                    )}
                </div>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-800/60" />

            {/* Subcategories List */}
            <div className="flex-1 px-5 py-3">
                {category.children.length === 0 ? (
                    <p className="text-xs text-gray-600 text-center py-2">No subcategories yet</p>
                ) : (
                    <div className="space-y-0.5">
                        {category.children.map((child) => (
                            <div
                                key={child.id}
                                className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-gray-800/60 transition-colors group/row"
                            >
                                <div className="w-7 h-7 flex items-center justify-center bg-gray-800/60 rounded-lg shrink-0 overflow-hidden">
                                    {child.icon && (child.icon.includes('/') || child.icon.startsWith('http')) ? (
                                        <img src={storageUrl(child.icon) ?? ''} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-sm">{child.icon || '•'}</span>
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <span className="text-sm text-gray-200">{child.name}</span>
                                    {child.listings_count > 0 && (
                                        <span className="text-xs text-emerald-500/70 ml-2">{child.listings_count}</span>
                                    )}
                                </div>
                                <div className="flex items-center gap-0.5 shrink-0">
                                    <button
                                        onClick={() => onEdit(child)}
                                        className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-cyan-400 hover:bg-gray-800 transition-colors"
                                        title="Edit"
                                    >
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                        </svg>
                                    </button>
                                    <button
                                        onClick={() => onDelete(child)}
                                        className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-400 hover:bg-gray-800 transition-colors"
                                        title="Delete"
                                    >
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Add Subcategory Button */}
            <div className="px-5 pb-4 mt-auto">
                <button
                    onClick={() => onAddSub(category.id)}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-dashed border-gray-700 text-xs text-gray-500 hover:text-cyan-400 hover:border-cyan-600/50 hover:bg-cyan-600/5 transition-all"
                >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Add Subcategory
                </button>
            </div>
        </div>
    );
}
