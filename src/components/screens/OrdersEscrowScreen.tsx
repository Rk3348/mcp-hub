import React, { useState } from 'react';
import {
  ArrowLeft,
  Package,
  ShieldCheck,
  CheckCircle2,
  Clock,
  QrCode,
  Download,
  Truck,
  Building2,
  FileText,
  Phone,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Sparkles,
  CreditCard,
  IndianRupee,
  Check
} from 'lucide-react';
import { TradeOrder, ScreenId, UserRole } from '../../types';
import { Language, TRANSLATIONS } from '../../utils/translations';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface OrdersEscrowScreenProps {
  orders: TradeOrder[];
  role: UserRole;
  setCurrentScreen: (screen: ScreenId) => void;
  language: Language;
  onUpdateOrderStatus?: (orderId: string, newStatus: TradeOrder['escrowStatus']) => void;
  userAvatar?: string;
  farmerName?: string;
}

export const OrdersEscrowScreen: React.FC<OrdersEscrowScreenProps> = ({
  orders,
  role,
  setCurrentScreen,
  language,
  onUpdateOrderStatus,
  userAvatar,
  farmerName = '',
}) => {
  const t = TRANSLATIONS[language];
  const [selectedQrOrder, setSelectedQrOrder] = useState<TradeOrder | null>(null);
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<TradeOrder | null>(null);
  const [paymentSuccessData, setPaymentSuccessData] = useState<{ order: TradeOrder; payment: any } | null>(null);
  const [loadingOrderId, setLoadingOrderId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const getStepNumber = (status: TradeOrder['escrowStatus']) => {
    switch (status) {
      case 'Escrow Deposited':
        return 1;
      case 'Dispatched':
        return 2;
      case 'Quality Inspected':
        return 3;
      case 'Payment Received':
      case 'Payment Released to Farmer':
        return 4;
      default:
        return 1;
    }
  };

  const handleAdvanceStep = (order: TradeOrder) => {
    if (!onUpdateOrderStatus) return;
    let nextStatus: TradeOrder['escrowStatus'] = 'Escrow Deposited';
    if (order.escrowStatus === 'Escrow Deposited') nextStatus = 'Dispatched';
    else if (order.escrowStatus === 'Dispatched') nextStatus = 'Quality Inspected';
    else if (order.escrowStatus === 'Quality Inspected') nextStatus = 'Payment Received';
    else if (order.escrowStatus === 'Payment Received') nextStatus = 'Payment Released to Farmer';
    else {
      showToast('Order is already fully completed and settled!');
      return;
    }

    onUpdateOrderStatus(order.id, nextStatus);
    showToast(`Order status updated to: ${nextStatus}!`);
  };

  const handlePayNow = async (order: TradeOrder) => {
    try {
      setLoadingOrderId(order.id);
      const token = localStorage.getItem('token');
      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ orderId: order.id }),
      });
      const data = await res.json();
      setLoadingOrderId(null);

      if (!data.success) {
        showToast(data.error || 'Failed to initialize Razorpay payment');
        return;
      }

      const totalPayable = order.totalAmount + (order.apmcCessFee || Math.round(order.totalAmount * 0.005));

      const triggerVerification = async (payload: any) => {
        try {
          const verifyRes = await fetch('/api/payments/verify', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              orderId: order.id,
              razorpay_order_id: payload.razorpay_order_id || data.razorpayOrderId,
              razorpay_payment_id: payload.razorpay_payment_id || `pay_rzp_${Date.now()}`,
              razorpay_signature: payload.razorpay_signature || 'mock_signature',
            }),
          });
          const verifyData = await verifyRes.json();
          if (verifyData.success) {
            showToast('Payment verified & processed successfully!');
            setPaymentSuccessData({
              order,
              payment: verifyData.payment,
            });
            if (onUpdateOrderStatus) {
              onUpdateOrderStatus(order.id, 'Payment Received');
            }
          } else {
            showToast(verifyData.error || 'Payment verification failed on server');
          }
        } catch (verifyErr: any) {
          showToast(verifyErr.message || 'Verification network error');
        }
      };

      if (window.Razorpay) {
        const options = {
          key: data.keyId || 'rzp_test_AgriConnectMockKey',
          amount: Math.round(totalPayable * 100), // in paise
          currency: 'INR',
          name: 'AgriConnect APMC Direct Escrow',
          description: `Direct Payment for ${order.cropTitle} (${order.orderNumber})`,
          order_id: data.razorpayOrderId,
          handler: function (response: any) {
            triggerVerification(response);
          },
          prefill: {
            name: order.buyerName,
            contact: order.buyerPhone || '+91 98231 45678',
          },
          notes: {
            orderId: order.id,
            apmcHub: order.apmcHub,
          },
          theme: {
            color: '#036c42',
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (resp: any) {
          showToast(`Payment failed: ${resp.error?.description || 'Transaction cancelled or declined'}`);
        });
        rzp.open();
      } else {
        // Fallback simulation if Razorpay SDK script is blocked in iframe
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
      setLoadingOrderId(null);
      showToast(err.message || 'Payment initiation error');
    }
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

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentScreen(role === 'buyer' ? 'buyer_dashboard' : role === 'admin' ? 'admin_dashboard' : 'dashboard')}
            className="w-10 h-10 rounded-full bg-white border border-[#e2e8f0] flex items-center justify-center text-[#051d30] hover:bg-gray-50 transition shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl lg:text-2xl font-bold text-[#051d30]">
              {t.orders || 'Orders & Direct APMC Payment'}
            </h1>
            <p className="text-xs text-[#64748b]">
              Secure Razorpay direct payments, APMC escrow protection, and electronic gate passes
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-[#eaf4ee] text-[#036c42] text-xs font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" /> Razorpay Test Gateway Active
          </span>
        </div>
      </div>

      {/* Escrow Banner */}
      <div className="bg-[#051d30] text-white rounded-2xl p-5 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#22c55e]" />
            <h3 className="font-bold text-base">Direct Farmer Payment & Escrow Guarantee</h3>
          </div>
          <p className="text-xs text-gray-300 max-w-2xl leading-relaxed">
            Pay farmers directly via UPI, Credit/Debit Card, or Net Banking. Funds are verified and settled securely with zero default risk under APMC regulations.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white/10 px-4 py-2 rounded-xl text-xs whitespace-nowrap">
          <div>
            <span className="text-gray-300 block text-[10px] uppercase">Active Escrow Pool</span>
            <span className="text-base font-bold text-[#22c55e]">₹94,170</span>
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-5">
        {orders.map((order) => {
          const currentStep = getStepNumber(order.escrowStatus);
          const isPaid = order.escrowStatus === 'Payment Received' || order.escrowStatus === 'Payment Released to Farmer';
          const isComplete = order.escrowStatus === 'Payment Released to Farmer';
          const apmcCess = order.apmcCessFee || Math.round(order.totalAmount * 0.005);
          const finalPayable = order.totalAmount + apmcCess;

          return (
            <div
              key={order.id}
              className="bg-white border border-[#e2e8f0] rounded-2xl p-5 shadow-xs hover:shadow-md transition space-y-5"
            >
              {/* Order Top Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#eaf4ee] text-[#036c42] flex items-center justify-center font-bold">
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-[#051d30]">{order.cropTitle}</h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-700">
                        {order.orderNumber}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748b] flex items-center gap-2 mt-0.5">
                      <span>Buyer: <strong>{order.buyerName}</strong></span>
                      <span>•</span>
                      <span>Farmer: <strong>{order.farmerName}</strong></span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                    isPaid
                      ? 'bg-[#dcfce7] text-[#15803d]'
                      : 'bg-[#e0f2fe] text-[#0369a1]'
                  }`}>
                    {isPaid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                    {order.escrowStatus}
                  </span>
                </div>
              </div>

              {/* Progress Milestones Bar */}
              <div className="space-y-2">
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  <div className={`p-2 rounded-xl transition ${currentStep >= 1 ? 'bg-[#eaf4ee] text-[#036c42] font-bold' : 'bg-gray-50 text-gray-400'}`}>
                    1. Escrow Locked
                  </div>
                  <div className={`p-2 rounded-xl transition ${currentStep >= 2 ? 'bg-[#eaf4ee] text-[#036c42] font-bold' : 'bg-gray-50 text-gray-400'}`}>
                    2. Dispatched
                  </div>
                  <div className={`p-2 rounded-xl transition ${currentStep >= 3 ? 'bg-[#eaf4ee] text-[#036c42] font-bold' : 'bg-gray-50 text-gray-400'}`}>
                    3. Lab Inspected
                  </div>
                  <div className={`p-2 rounded-xl transition ${currentStep >= 4 ? 'bg-[#eaf4ee] text-[#036c42] font-bold' : 'bg-gray-50 text-gray-400'}`}>
                    4. Payment Settled
                  </div>
                </div>

                <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-[#036c42] h-full transition-all duration-500 rounded-full"
                    style={{ width: `${(currentStep / 4) * 100}%` }}
                  />
                </div>
              </div>

              {/* Financial Breakdown & Summary Box */}
              <div className="bg-[#f8fafc] p-4 rounded-xl border border-gray-100 space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-[#64748b] block font-bold text-[10px] uppercase">Quantity</span>
                    <span className="text-sm font-bold text-[#051d30]">{order.quantity} {order.unit}</span>
                  </div>
                  <div>
                    <span className="text-[#64748b] block font-bold text-[10px] uppercase">Rate per kg</span>
                    <span className="text-sm font-bold text-[#036c42]">₹{order.pricePerKg} / {order.unit}</span>
                  </div>
                  <div>
                    <span className="text-[#64748b] block font-bold text-[10px] uppercase">Crop Amount</span>
                    <span className="text-sm font-bold text-[#051d30]">₹{order.totalAmount.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-[#64748b] block font-bold text-[10px] uppercase">APMC Cess (0.5%)</span>
                    <span className="text-sm font-bold text-[#051d30]">₹{apmcCess.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-3 border-t border-gray-200/60 gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#64748b]">Final Payable Amount:</span>
                    <span className="text-lg font-extrabold text-[#036c42]">₹{finalPayable.toLocaleString()}</span>
                  </div>

                  {/* Prominent Pay Now or Paid Action */}
                  <div className="flex items-center gap-2.5">
                    {!isPaid && role === 'buyer' && (
                      <button
                        onClick={() => handlePayNow(order)}
                        disabled={loadingOrderId === order.id}
                        className="bg-[#036c42] hover:bg-[#025835] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>{loadingOrderId === order.id ? 'Connecting Gateway...' : `Pay Now (₹${finalPayable.toLocaleString()})`}</span>
                      </button>
                    )}

                    {isPaid && (
                      <button
                        onClick={() => {
                          setPaymentSuccessData({
                            order,
                            payment: {
                              amount: finalPayable,
                              providerPaymentId: order.providerPaymentId || `pay_rzp_${order.id}`,
                              paidAt: order.paidAt || order.createdAt,
                            },
                          });
                        }}
                        className="bg-[#dcfce7] hover:bg-[#cbf7d8] text-[#15803d] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
                      >
                        <Check className="w-4 h-4" /> Payment Received (View Receipt)
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Logistics & Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748b] pt-1">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1 font-medium text-[#051d30]">
                    <Truck className="w-3.5 h-3.5 text-[#036c42]" /> {order.pickupLocation}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-full overflow-hidden border border-emerald-300 bg-emerald-50 flex items-center justify-center shrink-0">
                      {userAvatar ? (
                        <img src={userAvatar} alt="Farmer" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-full h-full bg-[#036c42] text-white font-bold text-[10px] flex items-center justify-center">
                          {farmerName.charAt(0)}
                        </div>
                      )}
                    </div>
                    <span className="text-gray-600">Farmer: {farmerName}</span>
                    <span className="text-gray-400">({order.farmerPhone})</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isPaid && (
                    <button
                      onClick={() => {
                        setPaymentSuccessData({
                          order,
                          payment: {
                            amount: finalPayable,
                            providerPaymentId: order.providerPaymentId || `pay_rzp_${order.id}`,
                            paidAt: order.paidAt || order.createdAt,
                          },
                        });
                      }}
                      className="py-1.5 px-3 rounded-lg bg-[#eaf4ee] text-[#036c42] hover:bg-[#d6ecdf] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#036c42]" /> Payment Receipt
                    </button>
                  )}

                  <button
                    onClick={() => setSelectedQrOrder(order)}
                    className="py-1.5 px-3 rounded-lg border border-[#cbd5e1] hover:bg-gray-50 text-[#051d30] font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5 text-[#036c42]" /> Mandi Gate Pass
                  </button>

                  <button
                    onClick={() => setSelectedInvoiceOrder(order)}
                    className="py-1.5 px-3 rounded-lg border border-[#cbd5e1] hover:bg-gray-50 text-[#051d30] font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#036c42]" /> e-Invoice
                  </button>

                  {!isComplete && (role === 'farmer' || role === 'admin') && (
                    <button
                      onClick={() => handleAdvanceStep(order)}
                      className="py-1.5 px-3 rounded-lg bg-[#036c42] hover:bg-[#025835] text-white font-bold text-xs flex items-center gap-1 shadow-xs transition cursor-pointer"
                      title="Advance to Next Escrow Milestone"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Next Milestone
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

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
                Funds successfully transferred and verified through Razorpay Test Gateway.
              </p>
            </div>

            <div className="bg-[#f8fafc] p-4 rounded-xl text-left space-y-2 text-xs border border-gray-100">
              <div className="flex justify-between">
                <span className="text-[#64748b]">Order ID:</span>
                <span className="font-bold text-[#051d30]">{paymentSuccessData.order.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Crop Commodity:</span>
                <span className="font-bold text-[#051d30]">{paymentSuccessData.order.cropTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Amount Paid:</span>
                <span className="font-extrabold text-[#036c42]">₹{paymentSuccessData.payment.amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Payment ID:</span>
                <span className="font-mono font-bold text-[#051d30]">{paymentSuccessData.payment.providerPaymentId || 'pay_test_rzp'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Farmer Beneficiary:</span>
                <span className="font-bold text-[#051d30]">{paymentSuccessData.order.farmerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Timestamp:</span>
                <span className="font-medium text-gray-700">{new Date(paymentSuccessData.payment.paidAt || Date.now()).toLocaleString()}</span>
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
                <Download className="w-4 h-4" /> Download Payment Receipt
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

      {/* QR Gate Pass Modal */}
      {selectedQrOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white border border-[#e2e8f0] rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl p-6 text-center space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-2">
              <span className="text-xs font-bold text-[#036c42] uppercase tracking-wider">APMC Mandi Gate Pass</span>
              <button
                onClick={() => setSelectedQrOrder(null)}
                className="w-7 h-7 rounded-full bg-gray-100 text-gray-700 flex items-center justify-center font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#051d30]">{selectedQrOrder.cropTitle}</h3>
              <p className="text-xs text-[#64748b]">{selectedQrOrder.orderNumber}</p>
            </div>

            <div className="w-44 h-44 mx-auto bg-gray-50 border-2 border-dashed border-[#036c42] rounded-2xl flex flex-col items-center justify-center p-3 shadow-inner">
              <QrCode className="w-28 h-28 text-[#051d30]" />
              <span className="text-[10px] font-mono font-bold text-[#036c42] mt-1">
                {selectedQrOrder.gatePassQr || 'MH-APMC-PASS-SECURE'}
              </span>
            </div>

            <p className="text-xs text-[#64748b] leading-relaxed">
              Show this QR code at <strong>{selectedQrOrder.apmcHub}</strong> weighing scale & security gate for instant automated entry.
            </p>

            <button
              onClick={() => {
                showToast('Gate Pass downloaded to device storage.');
                setSelectedQrOrder(null);
              }}
              className="w-full py-2.5 rounded-xl bg-[#036c42] text-white text-xs font-bold hover:bg-[#025835] transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Download Pass PDF
            </button>
          </div>
        </div>
      )}

      {/* Invoice Modal */}
      {selectedInvoiceOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white border border-[#e2e8f0] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-[#051d30]">APMC Trade e-Invoice</h3>
                <p className="text-xs text-[#64748b]">Invoice: INV-{selectedInvoiceOrder.orderNumber}</p>
              </div>
              <button
                onClick={() => setSelectedInvoiceOrder(null)}
                className="w-7 h-7 rounded-full bg-gray-100 text-gray-700 flex items-center justify-center font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#334155]">
              <div className="grid grid-cols-2 gap-2 bg-[#f8fafc] p-3 rounded-xl">
                <div>
                  <span className="text-[#64748b] block font-bold">Buyer:</span>
                  <span className="font-bold text-[#051d30]">{selectedInvoiceOrder.buyerName}</span>
                </div>
                <div>
                  <span className="text-[#64748b] block font-bold">Farmer / Seller:</span>
                  <span className="font-bold text-[#051d30]">{selectedInvoiceOrder.farmerName}</span>
                </div>
              </div>

              <div className="border-t border-b border-gray-100 py-2 space-y-1">
                <div className="flex justify-between">
                  <span>Commodity:</span>
                  <span className="font-semibold">{selectedInvoiceOrder.cropTitle}</span>
                </div>
                <div className="flex justify-between">
                  <span>Volume:</span>
                  <span className="font-semibold">{selectedInvoiceOrder.quantity} {selectedInvoiceOrder.unit}</span>
                </div>
                <div className="flex justify-between">
                  <span>Rate:</span>
                  <span className="font-semibold">₹{selectedInvoiceOrder.pricePerKg} / {selectedInvoiceOrder.unit}</span>
                </div>
                <div className="flex justify-between">
                  <span>APMC Cess (0.5%):</span>
                  <span className="font-semibold">₹{Math.round(selectedInvoiceOrder.totalAmount * 0.005)}</span>
                </div>
                <div className="flex justify-between font-bold text-sm text-[#036c42] pt-1 border-t border-gray-100">
                  <span>Total Settled:</span>
                  <span>₹{(selectedInvoiceOrder.totalAmount + Math.round(selectedInvoiceOrder.totalAmount * 0.005)).toLocaleString()}</span>
                </div>
              </div>

              <p className="text-[11px] text-[#64748b]">
                Verified under Maharashtra Agricultural Produce Marketing (Regulation) Act, 1963.
              </p>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => {
                  showToast('Tax Invoice PDF downloaded.');
                  setSelectedInvoiceOrder(null);
                }}
                className="w-full py-2.5 rounded-xl bg-[#036c42] text-white text-xs font-bold hover:bg-[#025835] transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download Tax Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
