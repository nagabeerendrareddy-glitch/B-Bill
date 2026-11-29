import React, { useState, useRef, useEffect } from 'react';
import {
  QrCode,
  Mic,
  Pencil,
  Trash2,
  Plus,
  AlertTriangle,
  MessageCircle,
  Copy,
  Check,
  Sparkles,
  BadgeCheck,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { DigitalBill, LanguageCode, QRBillItem, RecipientRole, ShopItem } from '../types';
import { UI_STRINGS } from '../i18n';
import { formatINR } from '../utils/format';
import { parseQRVoiceItem } from '../utils/voiceParser';
import { speakText, startSpeechRecognition } from '../utils/speech';

interface QRBillsScreenProps {
  language: LanguageCode;
  bill: DigitalBill;
  shopItems: ShopItem[];
  onUpdateBillItems: (items: QRBillItem[]) => void;
  onSimulateScanSample: () => void;
  onPayViaUPI: () => void;
  onSendToShopkeeperSupply: (buyerRole: RecipientRole) => void;
  onOpenWhatsApp: (recipient: string, message: string) => void;
}

export const QRBillsScreen: React.FC<QRBillsScreenProps> = ({
  language,
  bill,
  shopItems,
  onUpdateBillItems,
  onSimulateScanSample,
  onPayViaUPI,
  onSendToShopkeeperSupply,
  onOpenWhatsApp,
}) => {
  const t = UI_STRINGS[language];
  const [mode, setMode] = useState<'scan' | 'receipt'>('scan');
  const [forwardTo, setForwardTo] = useState<RecipientRole>('Parent');
  const [isScanningAnim, setIsScanningAnim] = useState(false);
  const [qrScanned, setQrScanned] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const handleStartLiveCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera unavailable here — use Scan Shop QR below.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 50);
    } catch {
      setCameraError('Camera permission denied — tap Scan Shop QR below.');
    }
  };

  // Scanned Shop Item + Quantity Picker state
  const catalogItems =
    shopItems.length > 0
      ? shopItems
      : [
          { id: 'def-rice', name: 'Rice (1 kg)', price: 110, category: 'Kirana' },
          { id: 'def-oil', name: 'Cooking Oil (1L)', price: 180, category: 'Kirana' },
          { id: 'def-atta', name: 'Atta (1 kg)', price: 60, category: 'Kirana' },
          { id: 'def-sugar', name: 'Sugar (1 kg)', price: 50, category: 'Kirana' },
          { id: 'def-puncture', name: 'Puncture Repair', price: 150, category: 'Mechanic' },
        ];
  const [selectedCatalogId, setSelectedCatalogId] = useState<string>(catalogItems[0].id);
  const [selectedQty, setSelectedQty] = useState<number>(1);
  const [catalogQtys, setCatalogQtys] = useState<Record<string, number>>({});
  const [catalogSearch, setCatalogSearch] = useState('');

  // Manual / edit item state
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [itemNameInput, setItemNameInput] = useState('');
  const [itemPriceInput, setItemPriceInput] = useState('');
  const [addingManual, setAddingManual] = useState(false);
  const [isVoiceAdding, setIsVoiceAdding] = useState(false);

  const missingPriceItem = bill.items.find((i) => i.price === null || i.price <= 0);
  const totalAmount = bill.items.reduce((sum, i) => sum + (i.price || 0), 0);

  const selectedCatalogItem =
    catalogItems.find((c) => c.id === selectedCatalogId) || catalogItems[0];
  const autoCalculatedPrice = selectedCatalogItem.price * selectedQty;

  const handleAddSelectedWithQuantity = () => {
    const newItem: QRBillItem = {
      id: `qr-${Date.now()}-${selectedCatalogItem.id}`,
      name: `${selectedQty} × ${selectedCatalogItem.name}`,
      quantity: String(selectedQty),
      price: autoCalculatedPrice,
    };
    onUpdateBillItems([...bill.items, newItem]);
    speakText(
      `Added ${selectedQty} ${selectedCatalogItem.name}, ${autoCalculatedPrice} rupees.`,
      language
    );
    setSelectedQty(1);
  };

  const handleSimulateScan = () => {
    setIsScanningAnim(true);
    setTimeout(() => {
      setIsScanningAnim(false);
      setQrScanned(true);
      speakText(
        `${bill.shopName} QR scanned. Select items and quantities to build your bill.`,
        language
      );
    }, 600);
  };

  const handleSetCatalogItemQty = (
    item: { id: string; name: string; price: number },
    nextQty: number
  ) => {
    const clamped = Math.max(0, nextQty);
    setCatalogQtys((prev) => ({ ...prev, [item.id]: clamped }));

    const taggedId = `cat-${item.id}`;
    const others = bill.items.filter((b) => b.id !== taggedId);
    if (clamped === 0) {
      onUpdateBillItems(others);
    } else {
      onUpdateBillItems([
        ...others,
        {
          id: taggedId,
          name: `${clamped} × ${item.name}`,
          quantity: String(clamped),
          price: item.price * clamped,
        },
      ]);
    }
  };

  const handleVoiceAddItem = (presetText?: string) => {
    const processText = (txt: string) => {
      const parsed = parseQRVoiceItem(txt, shopItems);
      if (parsed.priceUpdate !== undefined && missingPriceItem) {
        onUpdateBillItems(
          bill.items.map((i) =>
            i.id === missingPriceItem.id ? { ...i, price: parsed.priceUpdate! } : i
          )
        );
        speakText(`${missingPriceItem.name} price ${parsed.priceUpdate} rupaye add ho gaya.`, language);
      } else if (parsed.item) {
        onUpdateBillItems([...bill.items, parsed.item]);
        if (parsed.item.price === null) {
          speakText(`${parsed.item.name} add kiya. Kripya price batayein.`, language);
        }
      }
    };

    if (presetText) {
      processText(presetText);
      return;
    }

    if (isVoiceAdding) return;
    setIsVoiceAdding(true);
    startSpeechRecognition(
      language,
      (text, isFinal) => {
        if (isFinal) processText(text);
      },
      () => {},
      () => setIsVoiceAdding(false)
    );
  };

  const handleCopyLink = () => {
    const link = `https://b-bill.app/receipt/${bill.billNo.replace('#', '')}?total=${totalAmount}`;
    navigator.clipboard?.writeText(link);
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 2000);
  };

  const upiLink = `upi://pay?pa=bbill@okicici&pn=${encodeURIComponent(
    bill.shopName
  )}&am=${totalAmount}&cu=INR&tn=${encodeURIComponent(bill.billNo)}`;

  const receiptWhatsAppMsg = `🧾 *B-Bill Digital Receipt (For ${forwardTo})*\n*${
    bill.shopName
  }*\nBill No: ${bill.billNo}\nDate: ${bill.dateLabel}\n\n${bill.items
    .map((i) => `• ${i.name}: ${i.price !== null ? formatINR(i.price) : 'Pending'}`)
    .join('\n')}\n\n*Total: ${formatINR(totalAmount)}*\nStatus: ${
    bill.status === 'paid' ? 'PAID via UPI ✅' : `Unpaid 🟠\nPay via UPI: ${upiLink}`
  }`;

  const qrPayload = JSON.stringify({
    billNo: bill.billNo,
    shop: bill.shopName,
    total: totalAmount,
    status: bill.status,
  });

  return (
    <div className="px-4 pt-3 pb-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900">{t.qrBills}</h1>
      </div>

      {/* Segmented Toggle */}
      <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-full border border-slate-200">
        <button
          onClick={() => setMode('scan')}
          className={`py-2 rounded-full text-xs font-extrabold transition ${
            mode === 'scan' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600'
          }`}
        >
          {t.scanQR}
        </button>
        <button
          onClick={() => setMode('receipt')}
          className={`py-2 rounded-full text-xs font-extrabold transition ${
            mode === 'receipt' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600'
          }`}
        >
          {t.myBillQR}
        </button>
      </div>

      {mode === 'scan' ? (
        !qrScanned ? (
          /* STEP 1: QR SCANNER PAGE */
          <div className="space-y-4">
            <div className="relative rounded-3xl bg-slate-900 overflow-hidden p-6 flex flex-col items-center justify-center min-h-[280px] border border-slate-800">
              {cameraActive ? (
                <div className="relative w-48 h-48 rounded-2xl overflow-hidden border-2 border-emerald-400 shadow-lg bg-black">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute left-2 right-2 h-0.5 bg-emerald-400 shadow-[0_0_8px_#10b981] animate-scan" />
                </div>
              ) : (
                <div className="relative w-44 h-44 border-2 border-emerald-400/50 rounded-2xl bg-white/95 flex flex-col items-center justify-center p-3 shadow-lg">
                  <p className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">
                    SCAN SHOP QR
                  </p>
                  <QRCodeSVG value={qrPayload} size={98} level="M" />
                  <p className="text-[10px] font-bold text-slate-700 mt-1 truncate max-w-full">
                    {bill.shopName}
                  </p>
                  <div
                    className={`absolute left-1 right-1 h-0.5 bg-emerald-500 shadow-[0_0_8px_#10b981] ${
                      isScanningAnim ? 'animate-scan' : 'top-1/2'
                    }`}
                  />
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <button
                  onClick={() => {
                    stopCamera();
                    handleSimulateScan();
                  }}
                  className="px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md transition"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isScanningAnim ? 'Scanning...' : 'Scan Shop QR'}</span>
                </button>
                <button
                  onClick={cameraActive ? stopCamera : handleStartLiveCamera}
                  className="px-4 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition"
                >
                  {cameraActive ? 'Stop Camera' : 'Live Camera'}
                </button>
              </div>
              {cameraError && (
                <p className="text-[11px] text-orange-300 font-semibold mt-2 text-center">
                  {cameraError}
                </p>
              )}
              <p className="text-[11px] text-slate-400 mt-2 text-center">
                Opens the shop&apos;s entire items page with automatic pricing
              </p>
            </div>
          </div>
        ) : (
          /* STEP 2: ENTIRE SHOP ITEMS PAGE (AFTER SCANNING QR) */
          <div className="space-y-4">
            {/* Scanned Shop Header */}
            <div className="bg-emerald-600 text-white rounded-2xl p-3.5 flex items-center justify-between shadow-xs">
              <div>
                <p className="text-[10px] font-bold text-emerald-100 uppercase tracking-wider">
                  ✓ QR Scanned • Entire Shop Menu
                </p>
                <h2 className="text-base font-extrabold">{bill.shopName}</h2>
              </div>
              <button
                onClick={() => setQrScanned(false)}
                className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition"
              >
                ← Re-Scan
              </button>
            </div>

            {/* Search Items */}
            <input
              value={catalogSearch}
              onChange={(e) => setCatalogSearch(e.target.value)}
              placeholder="Search shop items..."
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 outline-none"
            />

            {/* Full Interactive Catalog List */}
            <div className="space-y-2.5">
              {catalogItems
                .filter((item) =>
                  item.name.toLowerCase().includes(catalogSearch.toLowerCase())
                )
                .map((item) => {
                  const qty = catalogQtys[item.id] || 0;
                  const lineTotal = item.price * qty;

                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl p-3.5 border flex items-center justify-between gap-3 transition ${
                        qty > 0
                          ? 'bg-emerald-50/70 border-emerald-300'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-sm text-slate-900 truncate">
                            {item.name}
                          </p>
                          {'category' in item && item.category && (
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                              {item.category}
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-extrabold text-emerald-700 mt-0.5">
                          {formatINR(item.price)} / unit
                          {qty > 0 && (
                            <span className="ml-2 text-slate-900">
                              • Subtotal: {formatINR(lineTotal)}
                            </span>
                          )}
                        </p>
                      </div>

                      {/* Quantity Stepper */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => handleSetCatalogItemQty(item, 1)}
                            className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold transition"
                          >
                            + Add
                          </button>
                        ) : (
                          <div className="flex items-center gap-1.5 bg-white border border-emerald-300 rounded-xl p-1">
                            <button
                              type="button"
                              onClick={() => handleSetCatalogItemQty(item, qty - 1)}
                              className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-extrabold text-sm text-slate-800"
                            >
                              −
                            </button>
                            <span className="w-6 text-center font-extrabold text-sm text-slate-900">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleSetCatalogItemQty(item, qty + 1)}
                              className="w-7 h-7 rounded-lg bg-emerald-600 hover:bg-emerald-700 font-extrabold text-sm text-white"
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* Scanned Bill Summary & Custom/Manual Items */}
            <div className="bg-white border border-slate-200 rounded-3xl p-4 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-600">
                  Selected Items ({bill.items.length})
                </span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setAddingManual((v) => !v);
                      setItemNameInput('');
                      setItemPriceInput('');
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Manual Add
                  </button>
                  <span className="text-xl font-extrabold text-slate-900">
                    {formatINR(totalAmount)}
                  </span>
                </div>
              </div>

              {/* Manual Add Inline Row */}
              {addingManual && (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-2.5 flex items-center gap-2">
                  <input
                    value={itemNameInput}
                    onChange={(e) => setItemNameInput(e.target.value)}
                    placeholder="Item (e.g. 1 kg Sugar)"
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                  />
                  <input
                    type="number"
                    value={itemPriceInput}
                    onChange={(e) => setItemPriceInput(e.target.value)}
                    placeholder="₹"
                    className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                  />
                  <button
                    onClick={() => {
                      if (!itemNameInput.trim()) return;
                      const p = parseInt(itemPriceInput, 10);
                      onUpdateBillItems([
                        ...bill.items,
                        {
                          id: `qr-${Date.now()}`,
                          name: itemNameInput.trim(),
                          price: isNaN(p) ? null : p,
                        },
                      ]);
                      setAddingManual(false);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold"
                  >
                    Add
                  </button>
                </div>
              )}

              {/* Current Bill Items with Inline Edit & Delete */}
              {bill.items.length > 0 && (
                <div className="space-y-1.5 border-t border-slate-100 pt-2">
                  {bill.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 text-xs py-1"
                    >
                      {editingItemId === item.id ? (
                        <div className="flex-1 flex items-center gap-1.5">
                          <input
                            value={itemNameInput}
                            onChange={(e) => setItemNameInput(e.target.value)}
                            className="flex-1 px-2 py-1 rounded-lg border border-slate-300 text-xs font-semibold"
                          />
                          <input
                            type="number"
                            value={itemPriceInput}
                            onChange={(e) => setItemPriceInput(e.target.value)}
                            placeholder="₹"
                            className="w-16 px-2 py-1 rounded-lg border border-slate-300 text-xs font-bold"
                          />
                          <button
                            onClick={() => {
                              const p = parseInt(itemPriceInput, 10);
                              onUpdateBillItems(
                                bill.items.map((x) =>
                                  x.id === item.id
                                    ? {
                                        ...x,
                                        name: itemNameInput.trim() || x.name,
                                        price: isNaN(p) ? null : p,
                                      }
                                    : x
                                )
                              );
                              setEditingItemId(null);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-bold"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="font-semibold text-slate-800 truncate">
                            {item.name}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              className={`font-extrabold ${
                                item.price === null ? 'text-orange-600' : 'text-slate-900'
                              }`}
                            >
                              {item.price !== null ? formatINR(item.price) : 'Missing ₹'}
                            </span>
                            <button
                              onClick={() => {
                                setEditingItemId(item.id);
                                setItemNameInput(item.name);
                                setItemPriceInput(item.price !== null ? String(item.price) : '');
                              }}
                              className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
                              aria-label="Edit bill item"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() =>
                                onUpdateBillItems(bill.items.filter((x) => x.id !== item.id))
                              }
                              className="p-1 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600"
                              aria-label="Delete bill item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {missingPriceItem && (
                <div className="bg-orange-50 border border-orange-200 rounded-2xl p-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-orange-600 shrink-0" />
                    <div>
                      <p className="text-xs font-extrabold text-orange-800">
                        Missing price for {missingPriceItem.name}?
                      </p>
                      <p className="text-[11px] text-orange-700">
                        Tap edit or speak price before finalizing
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setEditingItemId(missingPriceItem.id);
                      setItemNameInput(missingPriceItem.name);
                      setItemPriceInput('60');
                    }}
                    className="p-1.5 rounded-lg bg-white border border-orange-200 text-orange-700"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleVoiceAddItem()}
                  className={`py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                    isVoiceAdding
                      ? 'bg-red-600 text-white animate-pulse'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>{isVoiceAdding ? 'Listening...' : 'Voice Add'}</span>
                </button>
                <button
                  onClick={() => handleVoiceAddItem('Ek kilo sugar add karo')}
                  className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition truncate"
                >
                  + “Ek kilo sugar”
                </button>
              </div>

              <button
                onClick={() => setMode('receipt')}
                className="w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition"
              >
                Digital Receipt &amp; QR →
              </button>

              {bill.items.length > 0 && (
                <div className="space-y-2 pt-1">
                  {/* Option 1: Customer Pays Right There */}
                  <button
                    disabled={Boolean(missingPriceItem)}
                    onClick={() => {
                      onPayViaUPI();
                      setMode('receipt');
                    }}
                    className={`w-full py-3 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 transition ${
                      missingPriceItem
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                    }`}
                  >
                    <span>Pay Now via UPI ({formatINR(totalAmount)})</span>
                  </button>

                  {/* Option 2: Send to Shopkeeper & Pay After Receiving */}
                  <button
                    disabled={Boolean(missingPriceItem)}
                    onClick={() => onSendToShopkeeperSupply(forwardTo)}
                    className={`w-full py-3 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 transition ${
                      missingPriceItem
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        : 'bg-orange-600 hover:bg-orange-700 text-white shadow-sm'
                    }`}
                  >
                    <span>Send to Shopkeeper • Pay After Receiving</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )
      ) : (
        /* Digital Receipt View */
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-extrabold text-base text-slate-900">B-Bill</p>
                <p className="text-xs text-slate-500 font-medium">Digital Receipt</p>
              </div>
              <BadgeCheck className="w-5 h-5 text-slate-800" />
            </div>

            <div className="flex items-start justify-between border-t border-b border-dashed border-slate-200 py-3">
              <div>
                <p className="font-extrabold text-sm text-slate-900">{bill.shopName}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Date: {bill.dateLabel} • {bill.timeLabel}
                </p>
                <p className="text-[11px] text-slate-500">Bill No: {bill.billNo}</p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                  bill.status === 'paid'
                    ? 'bg-emerald-100 text-emerald-700 border border-emerald-300'
                    : 'bg-orange-100 text-orange-700 border border-orange-300'
                }`}
              >
                {bill.status === 'paid' ? '✓ PAID via UPI' : '▲ Unpaid'}
              </span>
            </div>

            {/* Itemized Table */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-bold text-slate-400 uppercase">
                <span>Items</span>
                <span>Amount</span>
              </div>
              {bill.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm font-semibold text-slate-800">
                  <span>{item.name}</span>
                  <span>{item.price !== null ? formatINR(item.price) : '—'}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200 pt-3 flex items-center justify-between">
              <span className="text-base font-extrabold text-slate-900">Total:</span>
              <span className="text-2xl font-extrabold text-slate-900">
                {formatINR(totalAmount)}
              </span>
            </div>

            {/* Scannable QR Code */}
            <div className="flex flex-col items-center pt-1">
              <div className="p-2.5 bg-white border border-slate-200 rounded-2xl">
                <QRCodeSVG value={qrPayload} size={112} level="M" />
              </div>
              <p className="text-[11px] text-slate-500 font-medium mt-1.5">
                Scan to View or Pay Bill
              </p>
            </div>
          </div>

          {/* Forward To Recipient Chips (Parent / Boss / Customer / Accountant) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-3 space-y-2">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Forward Bill &amp; UPI Link To
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {(['Parent', 'Boss', 'Customer', 'Accountant'] as RecipientRole[]).map((role) => (
                <button
                  key={role}
                  onClick={() => setForwardTo(role)}
                  className={`py-1.5 rounded-xl text-[11px] font-bold border transition ${
                    forwardTo === role
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5">
            {bill.status === 'unpaid' && (
              <button
                onClick={onPayViaUPI}
                className="w-full py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm transition"
              >
                <span>{t.payViaUPI}</span>
                <span className="px-1.5 py-0.5 rounded bg-white/15 text-[10px] font-bold">
                  UPI
                </span>
              </button>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => onOpenWhatsApp(forwardTo, receiptWhatsAppMsg)}
                className="py-3 px-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t.shareWhatsApp}</span>
              </button>

              <button
                onClick={handleCopyLink}
                className="py-3 px-3 rounded-2xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 transition"
              >
                {copiedToast ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-700">Link Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>{t.copyLink}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

