import React, { useState } from 'react';
import { X, Plus, Trash2, Pencil, Store, Tag, Check } from 'lucide-react';
import { ShopItem } from '../types';
import { formatINR } from '../utils/format';

interface ShopCatalogModalProps {
  shopName: string;
  shopItems: ShopItem[];
  onUpdateShopName: (name: string) => void;
  onAddItem: (item: Omit<ShopItem, 'id'>) => void;
  onUpdateItem: (id: string, name: string, price: number, category?: string) => void;
  onDeleteItem: (id: string) => void;
  onClose: () => void;
}

const SHOP_TYPES = ['Kirana', 'Mechanic', 'Tailor', 'Bakery', 'Medical', 'Other'];

export const ShopCatalogModal: React.FC<ShopCatalogModalProps> = ({
  shopName,
  shopItems,
  onUpdateShopName,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onClose,
}) => {
  const [nameInput, setNameInput] = useState(shopName);
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemCategory, setItemCategory] = useState('Kirana');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseInt(itemPrice, 10);
    if (!itemName.trim() || isNaN(priceNum) || priceNum <= 0) return;

    onAddItem({
      name: itemName.trim(),
      price: priceNum,
      category: itemCategory,
    });
    setItemName('');
    setItemPrice('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full max-w-[420px] max-h-[90vh] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Store className="w-5 h-5 text-emerald-400" />
            <div>
              <h2 className="font-extrabold text-base leading-tight">Shop Items &amp; Prices</h2>
              <p className="text-[11px] text-slate-300">
                Add items for any shop (Kirana, Mechanic, Tailor, Bakery)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/15 transition"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
          {/* Shop Name */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-1.5">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Your Shop / Business Name
            </label>
            <div className="flex gap-2">
              <input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="e.g. Rajesh Garage, Meena Tailors"
                className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 outline-none"
              />
              <button
                onClick={() => onUpdateShopName(nameInput.trim() || 'My Shop')}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition"
              >
                Save
              </button>
            </div>
          </div>

          {/* Add New Item & Price Form */}
          <form
            onSubmit={handleAdd}
            className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3.5 space-y-3"
          >
            <p className="text-xs font-extrabold text-emerald-900 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-emerald-700" />
              Add New Item or Service
            </p>

            {/* Shop Type Chips */}
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {SHOP_TYPES.map((type) => (
                <button
                  type="button"
                  key={type}
                  onClick={() => setItemCategory(type)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap transition ${
                    itemCategory === type
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-[1.5fr_1fr] gap-2">
              <input
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="Item / Service (e.g. Oil Change)"
                className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900 outline-none"
              />
              <input
                type="number"
                value={itemPrice}
                onChange={(e) => setItemPrice(e.target.value)}
                placeholder="Price (₹)"
                className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-extrabold text-slate-900 outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-xs transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add Item to Shop List</span>
            </button>
          </form>

          {/* Catalog Items List */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-600">
              Saved Shop Items ({shopItems.length})
            </p>

            {shopItems.length === 0 ? (
              <div className="border border-dashed border-slate-300 rounded-2xl p-5 text-center text-xs text-slate-500">
                No items added yet. Add any product or service above—it will appear in your Shop
                and QR quick-tap bills!
              </div>
            ) : (
              shopItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  {editingId === item.id ? (
                    <div className="flex-1 flex items-center gap-2">
                      <input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
                      />
                      <input
                        type="number"
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                        className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                      />
                      <button
                        onClick={() => {
                          const p = parseInt(editPrice, 10);
                          if (editName.trim() && p > 0) {
                            onUpdateItem(item.id, editName.trim(), p, item.category);
                            setEditingId(null);
                          }
                        }}
                        className="p-1.5 rounded-lg bg-emerald-600 text-white"
                        aria-label="Save item"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-slate-900 truncate">{item.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs font-extrabold text-emerald-700">
                            {formatINR(item.price)}
                          </span>
                          {item.category && (
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                              {item.category}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => {
                            setEditingId(item.id);
                            setEditName(item.name);
                            setEditPrice(String(item.price));
                          }}
                          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                          aria-label="Edit item"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteItem(item.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-slate-500 hover:text-red-600"
                          aria-label="Delete item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

