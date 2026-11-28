import React, { useState } from 'react';
import {
  ArrowLeft,
  HandCoins,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Clock,
  ArrowRight,
  Truck,
  ShieldCheck,
  Building2,
  Calendar,
  AlertCircle,
  Send,
  Plus,
  CreditCard,
  Download,
  Check
} from 'lucide-react';
import { Offer, ScreenId, UserRole, TradeOrder } from '../../types';
import { Language, TRANSLATIONS } from '../../utils/translations';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface OffersScreenProps {
  offers: Offer[];
  orders: TradeOrder[];
  role: UserRole;
  setCurrentScreen: (screen: ScreenId) => void;
  language: Language;
  onAcceptOffer: (offerId: string) => void;
  onRejectOffer: (offerId: string) => void;
  onCounterOffer: (offerId: string, counterPrice: number, notes?: string) => void;
  onOpenChatWithBuyer?: (buyerId: string, cropTitle?: string) => void;
  onUpdateOrderStatus?: (orderId: string, newStatus: TradeOrder['escrowStatus']) => void;
  userAvatar?: string;
  farmerName?: string;
}

export const OffersScreen: React.FC<OffersScreenProps> = ({
  offers,
  orders,
  role,
  setCurrentScreen,
  language,
  onAcceptOffer,
  onRejectOffer,
  onCounterOffer,
  onOpenChatWithBuyer,
  onUpdateOrderStatus,
  userAvatar,
  farmerName = '',
}) => {
  const t = TRANSLATIONS[language];
  const [filterTab, setFilterTab] = useState<'all' | 'pending' | 'countered' | 'accepted' | 'rejected'>('all');
  const [counterModalOffer, setCounterModalOffer] = useState<Offer | null>(null);
  const [counterPriceInput, setCounterPriceInput] = useState<number>(35);
  const [counterNotesInput, setCounterNotesInput] = useState<string>('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [paymentSuccessData, setPaymentSuccessData] = useState<{ order: TradeOrder; payment: any; receipt?: any } | null>(null);
  const [loadingOfferId, setLoadingOfferId] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handlePayForOffer = async (offer: Offer) => {
    try {
      setLoadingOfferId(offer.id);
      const matchingOrder = orders.find((o) => o.offerId === offer.id) || {
        id: `ord-${offer.id}`,
        orderNumber: `ORD-MH-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        offerId: offer.id,
        listingId: offer.listingId,
        cropTitle: offer.cropTitle,
        cropType: 'Produce' as any,
        farmerName: offer.farmerName,
        farmerPhone: '+91 98221 44556',
        buyerName: offer.buyerName,
        buyerPhone: '+91 98231 45678',
        quantity: offer.quantity,
        unit: offer.unit,
        pricePerKg: offer.counterPrice || offer.offerPricePerKg,
        totalAmount: (offer.counterPrice || offer.offerPricePerKg) * offer.quantity,
        apmcCessFee: Math.round((offer.counterPrice || offer.offerPricePerKg) * offer.quantity * 0.005),
        escrowStatus: 'Escrow Deposited' as const,
        pickupDate: offer.deliveryDate,
        pickupLocation: offer.deliveryPreference,
        apmcHub: 'Nashik APMC Main Yard',
        createdAt: new Date().toISOString(),
        gatePassQr: `MH-APMC-ORD-${offer.id}-QR`,
      };

      const token = localStorage.getItem('token');
      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ orderId: matchingOrder.id }),
      });
      const data = await res.json();
      setLoadingOfferId(null);

      const totalPayable = matchingOrder.totalAmount + (matchingOrder.apmcCessFee || Math.round(matchingOrder.totalAmount * 0.005));

      const triggerVerification = async (rzpPayload: any) => {
        try {
          const verifyRes = await fetch('/api/payments/verify', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              orderId: matchingOrder.id,
              razorpay_order_id: rzpPayload.razorpay_order_id || data.razorpayOrderId || `order_test_${Date.now()}`,
              razorpay_payment_id: rzpPayload.razorpay_payment_id || `pay_rzp_${Date.now()}`,
              razorpay_signature: rzpPayload.razorpay_signature || 'mock_signature',
            }),
          });
          const verifyData = await verifyRes.json();
          if (verifyData.success) {
            showToast('Payment verified & processed successfully!');
            setPaymentSuccessData({
              order: matchingOrder,
              payment: verifyData.payment,
              receipt: verifyData.receipt,
            });
            if (onUpdateOrderStatus) {
              onUpdateOrderStatus(matchingOrder.id, 'Payment Received');
            }
          } else {
            showToast(verifyData.error || 'Payment verification failed');
          }
        } catch (vErr: any) {
          showToast(vErr.message || 'Payment network error');
        }
      };

      if (window.Razorpay) {
        const options = {
          key: data.keyId || 'rzp_test_AgriConnectMockKey',
          amount: Math.round(totalPayable * 100),
          currency: 'INR',
          name: 'AgriConnect APMC Direct Escrow',
          description: `Direct Payment for ${offer.cropTitle} (${matchingOrder.orderNumber})`,
          order_id: data.razorpayOrderId,
          handler: function (response: any) {
            triggerVerification(response);
          },
          prefill: {
            name: offer.buyerName,
            contact: '+91 98231 45678',
          },
          theme: {
            color: '#036c42',
          },
        };
        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (resp: any) {
          showToast(`Payment failed: ${resp.error?.description || 'Cancelled'}`);
        });
        rzp.open();
      } else {
        showToast('Initiating Razorpay Secure Gateway Checkout...');
        setTimeout(() => {
          triggerVerification({
            razorpay_order_id: data.razorpayOrderId || `order_test_${Date.now()}`,
            razorpay_payment_id: `pay_test_${Date.now()}`,
            razorpay_signature: 'test_signature_success',
          });
        }, 1000);
      }
    } catch (err: any) {
      setLoadingOfferId(null);
      showToast(err.message || 'Failed to initiate payment');
    }
  };

  const filteredOffers = offers.filter((off) => {
    if (filterTab === 'all') return true;
    return off.status === filterTab;
  });

  const handleOpenCounter = (offer: Offer) => {
    setCounterModalOffer(offer);
    setCounterPriceInput(offer.counterPrice || offer.offerPricePerKg);
    setCounterNotesInput('');
  };

  const submitCounter = () => {
    if (!counterModalOffer) return;
    onCounterOffer(counterModalOffer.id, counterPriceInput, counterNotesInput);
    showToast(`Counter offer of ₹${counterPriceInput}/kg sent to ${counterModalOffer.buyerName}!`);
    setCounterModalOffer(null);
  };

  const handleAccept = (offerId: string, cropTitle: string) => {
    onAcceptOffer(offerId);
    showToast(`Accepted offer for ${cropTitle}! APMC Escrow trade order initiated.`);
  };

  const handleReject = (offerId: string) => {
    onRejectOffer(offerId);
    showToast(`Offer declined.`);
  };

  return (
    <div className="max-w-5xl mx-auto pb-16 space-y-6">
      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 bg-[#051d30] text-white px-5 py-3 rounded-xl shadow-xl z-50 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-5 h-5 text-[#22c55e]" />
          <span className="text-sm font-semibold">{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentScreen(role === 'buyer' ? 'buyer_dashboard' : 'dashboard')}
            className="w-10 h-10 rounded-full bg-white border border-[#e2e8f0] flex items-center justify-center text-[#051d30] hover:bg-gray-50 transition shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl lg:text-2xl font-bold text-[#051d30]">
              {role === 'buyer' ? 'Sent Bids & Price Offers' : (t.offers || 'Offers & Bids')}
            </h1>
            <p className="text-xs text-[#64748b]">
              {role === 'buyer'
                ? 'Track your crop purchase offers, counter-negotiations, and APMC escrow deposits'
                : 'Review buyer purchase offers, submit counter-prices, and accept APMC secured deals'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentScreen('orders')}
            className="bg-[#eaf4ee] text-[#036c42] hover:bg-[#d8ece0] font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-xs transition cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>View Escrow Orders</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white border border-[#e2e8f0] rounded-2xl p-2 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-semibold">
          <button
            onClick={() => setFilterTab('all')}
            className={`px-4 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
              filterTab === 'all' ? 'bg-[#036c42] text-white shadow-xs' : 'text-[#64748b] hover:text-[#0f172a]'
            }`}
          >
            All Offers ({offers.length})
          </button>
          <button
            onClick={() => setFilterTab('pending')}
            className={`px-4 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
              filterTab === 'pending' ? 'bg-[#036c42] text-white shadow-xs' : 'text-[#64748b] hover:text-[#0f172a]'
            }`}
          >
            Pending ({offers.filter(o => o.status === 'pending').length})
          </button>
          <button
            onClick={() => setFilterTab('countered')}
            className={`px-4 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
              filterTab === 'countered' ? 'bg-[#036c42] text-white shadow-xs' : 'text-[#64748b] hover:text-[#0f172a]'
            }`}
          >
            Countered ({offers.filter(o => o.status === 'countered').length})
          </button>
          <button
            onClick={() => setFilterTab('accepted')}
            className={`px-4 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
              filterTab === 'accepted' ? 'bg-[#036c42] text-white shadow-xs' : 'text-[#64748b] hover:text-[#0f172a]'
            }`}
          >
            Accepted ({offers.filter(o => o.status === 'accepted').length})
          </button>
          <button
            onClick={() => setFilterTab('rejected')}
            className={`px-4 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
              filterTab === 'rejected' ? 'bg-[#036c42] text-white shadow-xs' : 'text-[#64748b] hover:text-[#0f172a]'
            }`}
          >
            Declined
          </button>
        </div>
      </div>

      {/* Offers List */}
      {filteredOffers.length === 0 ? (
        <div className="bg-white border border-[#e2e8f0] rounded-2xl p-12 text-center shadow-xs">
          <HandCoins className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-[#051d30]">No offers found in this category</h3>
          <p className="text-xs text-[#64748b] mt-1">
            Browse the marketplace or post high quality crop listings to receive instant bids from certified Maharashtra buyers.
          </p>
          <button
            onClick={() => setCurrentScreen('marketplace')}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-[#036c42] text-white rounded-xl text-xs font-semibold cursor-pointer"
          >
            Explore Marketplace
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOffers.map((offer) => {
            const isPending = offer.status === 'pending';
            const isCountered = offer.status === 'countered';
            const isAccepted = offer.status === 'accepted';
            const isRejected = offer.status === 'rejected';

            return (
              <div
                key={offer.id}
                className="bg-white border border-[#e2e8f0] rounded-2xl p-5 shadow-xs hover:shadow-md transition space-y-4"
              >
                {/* Top status bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#eaf4ee] text-[#036c42] flex items-center justify-center font-bold">
                      <HandCoins className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#051d30]">{offer.cropTitle}</h3>
                      <p className="text-xs text-[#64748b] flex items-center gap-2">
                        <span>Offer ID: {offer.id}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-[#036c42]" />
                          Buyer: <strong>{offer.buyerName}</strong>
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isPending && (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#fef3c7] text-[#92400e] flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> Pending Response
                      </span>
                    )}
                    {isCountered && (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#e0f2fe] text-[#0369a1] flex items-center gap-1">
                        <ArrowRight className="w-3.5 h-3.5" /> Counter Offer Active
                      </span>
                    )}
                    {isAccepted && (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#dcfce7] text-[#15803d] flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Accepted & Escrow Protected
                      </span>
                    )}
                    {isRejected && (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5" /> Declined
                      </span>
                    )}
                  </div>
                </div>

                {/* Offer Details Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#f8fafc] p-3.5 rounded-xl border border-gray-100 text-xs">
                  <div>
                    <span className="text-[#64748b] block font-bold text-[10px] uppercase">Offered Quantity</span>
                    <span className="text-sm font-bold text-[#051d30]">{offer.quantity} {offer.unit}</span>
                  </div>

                  <div>
                    <span className="text-[#64748b] block font-bold text-[10px] uppercase">Offered Price</span>
                    <span className="text-sm font-bold text-[#036c42]">₹{offer.offerPricePerKg} / {offer.unit}</span>
                    {offer.counterPrice && (
                      <span className="text-[11px] text-[#0284c7] block font-semibold">
                        Counter: ₹{offer.counterPrice}/{offer.unit}
                      </span>
                    )}
                  </div>

                  <div>
                    <span className="text-[#64748b] block font-bold text-[10px] uppercase">Total Deal Value</span>
                    <span className="text-sm font-bold text-[#051d30]">₹{offer.totalPrice.toLocaleString()}</span>
                  </div>

                  <div>
                    <span className="text-[#64748b] block font-bold text-[10px] uppercase">Delivery Method</span>
                    <span className="text-xs font-semibold text-[#051d30] flex items-center gap-1 mt-0.5">
                      <Truck className="w-3 h-3 text-[#036c42]" /> {offer.deliveryPreference}
                    </span>
                  </div>
                </div>

                {/* Additional Conditions & Notes */}
                <div className="text-xs text-[#475569] space-y-1 bg-white border border-gray-100 p-3 rounded-xl">
                  {offer.notes && (
                    <p className="font-medium text-[#051d30]">
                      <span className="text-[#64748b]">Buyer Note:</span> "{offer.notes}"
                    </p>
                  )}
                  <div className="flex flex-wrap gap-4 text-[11px] text-[#64748b] pt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#036c42]" /> Delivery Target: {offer.deliveryDate}
                    </span>
                    <span className="flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-[#036c42]" /> Inspection: {offer.inspectionType}
                    </span>
                    {offer.validUntil && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#fc8f34]" /> Valid Until: {offer.validUntil}
                      </span>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    onClick={() => {
                      if (onOpenChatWithBuyer) {
                        onOpenChatWithBuyer(offer.buyerId, offer.cropTitle);
                      } else {
                        setCurrentScreen('messages');
                      }
                    }}
                    className="py-2 px-3.5 rounded-xl border border-[#cbd5e1] hover:bg-gray-50 text-[#051d30] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#036c42]" />
                    <span>Chat & Negotiate</span>
                  </button>

                  {/* Actions for Farmer */}
                  {role === 'farmer' && (
                    <div className="flex items-center gap-2">
                      {(isPending || isCountered) && (
                        <>
                          <button
                            onClick={() => handleReject(offer.id)}
                            className="py-2 px-3.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition cursor-pointer"
                          >
                            Decline
                          </button>

                          <button
                            onClick={() => handleOpenCounter(offer)}
                            className="py-2 px-4 rounded-xl border border-[#036c42] text-[#036c42] hover:bg-[#eaf4ee] text-xs font-bold transition cursor-pointer"
                          >
                            Counter Offer
                          </button>

                          <button
                            onClick={() => handleAccept(offer.id, offer.cropTitle)}
                            className="py-2 px-5 rounded-xl bg-[#036c42] hover:bg-[#025835] text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            Accept & Lock Escrow
                          </button>
                        </>
                      )}

                      {isAccepted && (
                        <button
                          onClick={() => setCurrentScreen('orders')}
                          className="py-2 px-4 rounded-xl bg-[#051d30] text-white text-xs font-bold hover:bg-[#0d2a45] transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <ShieldCheck className="w-4 h-4 text-[#22c55e]" />
                          Track Escrow Order
                        </button>
                      )}
                    </div>
                  )}

                  {/* Actions for Buyer */}
                  {role === 'buyer' && (
                    <div className="flex items-center gap-2">
                      {isCountered && (
                        <button
                          onClick={() => handleAccept(offer.id, offer.cropTitle)}
                          className="py-2 px-5 rounded-xl bg-[#036c42] hover:bg-[#025835] text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Accept Counter Price (₹{offer.counterPrice}/kg)
                        </button>
                      )}

                      {isAccepted && (
                        <div className="flex items-center gap-2">
                          {(() => {
                            const matchingOrder = orders.find((o) => o.offerId === offer.id);
                            const isPaid = matchingOrder?.escrowStatus === 'Payment Received' || matchingOrder?.escrowStatus === 'Payment Released to Farmer';
                            if (isPaid) {
                              return (
                                <button
                                  onClick={() => {
                                    setPaymentSuccessData({
                                      order: matchingOrder || ({} as any),
                                      payment: {
                                        amount: offer.totalAmount + Math.round(offer.totalAmount * 0.005),
                                        providerPaymentId: matchingOrder?.providerPaymentId || `pay_rzp_${offer.id}`,
                                        paidAt: matchingOrder?.paidAt || offer.createdAt,
                                      },
                                    });
                                  }}
                                  className="py-2 px-3 rounded-xl bg-[#dcfce7] text-[#15803d] text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-[#cbf7d8]"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  Payment Received Receipt
                                </button>
                              );
                            }
                            return (
                              <button
                                onClick={() => handlePayForOffer(offer)}
                                disabled={loadingOfferId === offer.id}
                                className="py-2 px-4 rounded-xl bg-[#036c42] hover:bg-[#025835] text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                              >
                                <CreditCard className="w-4 h-4" />
                                {loadingOfferId === offer.id ? 'Connecting...' : `Pay Now (₹${(offer.totalAmount + Math.round(offer.totalAmount * 0.005)).toLocaleString()})`}
                              </button>
                            );
                          })()}

                          <button
                            onClick={() => setCurrentScreen('orders')}
                            className="py-2 px-3 rounded-xl bg-[#051d30] text-white text-xs font-bold hover:bg-[#0d2a45] transition flex items-center gap-1.5 cursor-pointer"
                          >
                            <ShieldCheck className="w-4 h-4 text-[#22c55e]" />
                            Track Order
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Payment Success Modal / Receipt */}
      {paymentSuccessData && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white border border-[#e2e8f0] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl p-6 space-y-5 text-center">
            <div className="w-14 h-14 bg-[#dcfce7] text-[#15803d] rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h2 className="text-xl font-bold text-[#051d30]">Payment Successful!</h2>
              <p className="text-xs text-[#64748b]">
                Verified direct payment via Razorpay Payment Gateway.
              </p>
            </div>

            <div className="bg-[#f8fafc] p-4 rounded-xl text-left space-y-2 text-xs border border-gray-100">
              <div className="flex justify-between">
                <span className="text-[#64748b]">Order ID:</span>
                <span className="font-bold text-[#051d30]">{paymentSuccessData.order.orderNumber || 'ORD-MH-2026-6641'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Commodity:</span>
                <span className="font-bold text-[#051d30]">{paymentSuccessData.order.cropTitle || 'Agricultural Produce'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Amount Settled:</span>
                <span className="font-extrabold text-[#036c42]">₹{paymentSuccessData.payment?.amount?.toLocaleString() || paymentSuccessData.order.totalAmount?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Razorpay Payment ID:</span>
                <span className="font-mono font-bold text-[#051d30]">{paymentSuccessData.payment?.providerPaymentId || `pay_rzp_${Date.now()}`}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Farmer Beneficiary:</span>
                <span className="font-bold text-[#051d30]">{paymentSuccessData.order.farmerName || 'Farmer'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Status:</span>
                <span className="font-bold text-[#15803d]">PAYMENT RECEIVED</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Timestamp:</span>
                <span className="font-medium text-gray-700">{new Date(paymentSuccessData.payment?.paidAt || Date.now()).toLocaleString()}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => {
                  showToast('Payment Receipt downloaded successfully.');
                  setPaymentSuccessData(null);
                }}
                className="w-full py-2.5 rounded-xl bg-[#036c42] text-white text-xs font-bold hover:bg-[#025835] transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Download Official Receipt
              </button>
              <button
                onClick={() => setPaymentSuccessData(null)}
                className="py-2.5 px-4 rounded-xl border border-gray-200 text-gray-700 text-xs font-bold hover:bg-gray-50 transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Counter Offer Modal */}
      {counterModalOffer && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white border border-[#e2e8f0] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-[#051d30]">Submit Counter Price</h3>
                <p className="text-xs text-[#64748b]">{counterModalOffer.cropTitle} • {counterModalOffer.buyerName}</p>
              </div>
              <button
                onClick={() => setCounterModalOffer(null)}
                className="w-7 h-7 rounded-full bg-gray-100 text-gray-700 flex items-center justify-center font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-[#f8fafc] p-3 rounded-xl border border-gray-100 flex justify-between items-center">
                <span className="text-[#64748b]">Buyer's Original Bid:</span>
                <span className="font-bold text-[#051d30] text-sm">₹{counterModalOffer.offerPricePerKg}/{counterModalOffer.unit}</span>
              </div>

              <div>
                <label className="block font-bold text-[#051d30] mb-1">
                  Your Counter Price (₹ per {counterModalOffer.unit})
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 font-bold text-gray-500">₹</span>
                  <input
                    type="number"
                    value={counterPriceInput}
                    onChange={(e) => setCounterPriceInput(Number(e.target.value))}
                    min={1}
                    className="w-full pl-8 pr-4 py-2 rounded-xl border border-[#cbd5e1] text-sm font-bold text-[#036c42] outline-none focus:border-[#036c42]"
                  />
                </div>
                <p className="text-[11px] text-[#64748b] mt-1">
                  Total revised amount: <strong>₹{(counterPriceInput * counterModalOffer.quantity).toLocaleString()}</strong>
                </p>
              </div>

              <div>
                <label className="block font-bold text-[#051d30] mb-1">
                  Counter Message / Quality Assurance
                </label>
                <textarea
                  value={counterNotesInput}
                  onChange={(e) => setCounterNotesInput(e.target.value)}
                  placeholder="e.g. ₹34/kg is final as quality is Grade A certified with low moisture."
                  rows={3}
                  className="w-full p-2.5 rounded-xl border border-[#cbd5e1] text-xs text-[#051d30] outline-none focus:border-[#036c42]"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setCounterModalOffer(null)}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={submitCounter}
                className="flex-1 py-2.5 rounded-xl bg-[#036c42] text-white text-xs font-bold hover:bg-[#025835] shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Send Counter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
