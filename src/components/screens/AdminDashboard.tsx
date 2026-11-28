import React, { useState } from 'react';
import {
  Users,
  CreditCard,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
  Shield,
  Search,
  Filter,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { AdminTransaction, ScreenId } from '../../types';
import { ADMIN_TRANSACTIONS } from '../../data/mockData';

interface AdminDashboardProps {
  setCurrentScreen: (screen: ScreenId) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  setCurrentScreen: _setCurrentScreen,
}) => {
  const [transactions, setTransactions] = useState<AdminTransaction[]>(ADMIN_TRANSACTIONS);
  const [selectedTxnModal, setSelectedTxnModal] = useState<AdminTransaction | null>(null);

  const handleStatusChange = (id: string, newStatus: 'Verified' | 'Flagged') => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t))
    );
    if (selectedTxnModal?.id === id) {
      setSelectedTxnModal({ ...selectedTxnModal, status: newStatus });
    }
  };

  const userGrowthData = [
    { month: 'Jan', users: 3200 },
    { month: 'Feb', users: 4800 },
    { month: 'Mar', users: 6100 },
    { month: 'Apr', users: 7900 },
    { month: 'May', users: 9400 },
    { month: 'Jun', users: 10800 },
    { month: 'Jul', users: 11900 },
    { month: 'Aug', users: 12450 },
  ];

  const dailyVolumeData = [
    { day: 'Mon', count: 380, volume: 18.2 },
    { day: 'Tue', count: 420, volume: 22.1 },
    { day: 'Wed', count: 390, volume: 19.5 },
    { day: 'Thu', count: 460, volume: 24.8 },
    { day: 'Fri', count: 580, volume: 32.4 },
    { day: 'Sat', count: 620, volume: 38.6 },
    { day: 'Sun', count: 390, volume: 21.0 },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#ba1a1a] uppercase tracking-wider mb-1">
            <Shield className="w-4 h-4" />
            MCP Hub Central Supervisor Console
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#051d30]">
            Market Operations & Surveillance
          </h1>
          <p className="text-xs text-[#64748b]">
            Direct APMC node monitoring, transaction escrow validation & dispute clearing
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold bg-green-100 text-green-800 px-3 py-1.5 rounded-lg flex items-center gap-1.5 border border-green-200">
            <span className="w-2 h-2 rounded-full bg-green-600 animate-pulse"></span>
            APMC Nodes 100% Operational
          </span>
        </div>
      </div>

      {/* 4 Stat Cards matching spec */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1 */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl p-5 shadow-[0_2px_4px_rgba(52,73,94,0.06)] flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#eaf4ee] flex items-center justify-center text-[#036c42]">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#036c42] bg-[#eaf4ee] px-2 py-0.5 rounded-full flex items-center gap-0.5">
              +8.5% <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-[#036c42]">12,450</div>
            <div className="text-xs font-medium text-[#64748b] mt-1">Active Farmers & Buyers</div>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl p-5 shadow-[0_2px_4px_rgba(52,73,94,0.06)] flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#edf4ff] flex items-center justify-center text-[#006397]">
              <CreditCard className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#006397] bg-[#edf4ff] px-2 py-0.5 rounded-full flex items-center gap-0.5">
              +12% <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-[#006397]">3,240</div>
            <div className="text-xs font-medium text-[#64748b] mt-1">Trades Settled This Month</div>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl p-5 shadow-[0_2px_4px_rgba(52,73,94,0.06)] flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#fff7ed] flex items-center justify-center text-[#944a00]">
              <TrendingUp className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#944a00] bg-[#fff7ed] px-2 py-0.5 rounded-full flex items-center gap-0.5">
              +18% <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-[#944a00]">₹2.5 Cr</div>
            <div className="text-xs font-medium text-[#64748b] mt-1">Gross Merchandise Value (GMV)</div>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl p-5 shadow-[0_2px_4px_rgba(52,73,94,0.06)] flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#fee2e2] flex items-center justify-center text-[#ba1a1a]">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-[#ba1a1a] bg-[#fee2e2] px-2 py-0.5 rounded-full">
              Action Required
            </span>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-[#ba1a1a]">87</div>
            <div className="text-xs font-medium text-[#64748b] mt-1">Pending Quality Verifications</div>
          </div>
        </div>
      </div>

      {/* 2 Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Growth Line Chart */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl p-6 shadow-[0_2px_4px_rgba(52,73,94,0.06)]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-[#051d30]">User Onboarding Growth</h2>
              <p className="text-xs text-[#64748b]">Verified farmer & aggregator registration trend</p>
            </div>
            <span className="text-xs font-bold text-[#036c42] bg-[#eaf4ee] px-2.5 py-1 rounded-lg">
              12.4k Total
            </span>
          </div>

          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={userGrowthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={{ stroke: '#e2e8f0' }} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis tickLine={false} axisLine={false} tickFormatter={(val) => `${val / 1000}k`} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip 
                  formatter={(val: any) => [`${val} Users`, 'Registered']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Line type="monotone" dataKey="users" stroke="#006397" strokeWidth={3} dot={{ r: 4, fill: '#006397' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Daily Transactions Bar Chart */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl p-6 shadow-[0_2px_4px_rgba(52,73,94,0.06)]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-[#051d30]">Daily Trade Settlement Volume</h2>
              <p className="text-xs text-[#64748b]">Weekly trade frequency & turnover peak days</p>
            </div>
            <span className="text-xs font-bold text-[#006397] bg-[#edf4ff] px-2.5 py-1 rounded-lg">
              ₹176.6L Weekly
            </span>
          </div>

          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyVolumeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={{ stroke: '#e2e8f0' }} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis tickLine={false} axisLine={false} tickFormatter={(val) => `${val}`} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip 
                  formatter={(val: any) => [`${val} Trades`, 'Completed']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#036c42" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Table Section: Recent Transactions Needing Review */}
      <div className="bg-white border border-[#e2e8f0] rounded-2xl p-6 shadow-[0_2px_4px_rgba(52,73,94,0.06)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#051d30]">
              Recent Transactions & Inspection Verification
            </h2>
            <p className="text-xs text-[#64748b]">
              Auditing electronic invoices and APMC Mandi fee clearances
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search TXN..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-gray-300 text-xs outline-none"
              />
            </div>
            <button className="p-2 border rounded-lg text-gray-600 hover:bg-gray-50">
              <Filter className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500 font-bold uppercase tracking-wider text-[11px] bg-gray-50">
                <th className="py-3 px-4 rounded-l-lg">TXN ID</th>
                <th className="py-3 px-4">Farmer</th>
                <th className="py-3 px-4">Buyer</th>
                <th className="py-3 px-4">Commodity</th>
                <th className="py-3 px-4">Volume</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 rounded-r-lg text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium text-gray-700">
              {transactions.map((txn) => (
                <tr key={txn.id} className="hover:bg-[#f8fafc] transition">
                  <td className="py-3.5 px-4 font-bold text-[#006397]">{txn.id}</td>
                  <td className="py-3.5 px-4 text-[#051d30] font-semibold">{txn.farmerName}</td>
                  <td className="py-3.5 px-4">{txn.buyerName}</td>
                  <td className="py-3.5 px-4">{txn.crop}</td>
                  <td className="py-3.5 px-4">{txn.quantity}</td>
                  <td className="py-3.5 px-4 font-bold text-[#036c42]">
                    ₹{txn.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        txn.status === 'Verified'
                          ? 'bg-[#eaf4ee] text-[#036c42]'
                          : txn.status === 'Pending'
                          ? 'bg-[#fef3c7] text-[#b45309]'
                          : 'bg-[#fee2e2] text-[#ba1a1a]'
                      }`}
                    >
                      {txn.status === 'Verified' && <CheckCircle className="w-3 h-3" />}
                      {txn.status === 'Pending' && <AlertTriangle className="w-3 h-3" />}
                      {txn.status === 'Flagged' && <XCircle className="w-3 h-3" />}
                      {txn.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setSelectedTxnModal(txn)}
                        className="p-1.5 rounded-lg border hover:bg-gray-100 text-gray-600 cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleStatusChange(txn.id, 'Verified')}
                        className="px-2.5 py-1 rounded-lg bg-[#036c42] text-white text-[11px] font-bold hover:bg-[#025835] cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleStatusChange(txn.id, 'Flagged')}
                        className="px-2 py-1 rounded-lg border border-red-300 text-red-700 text-[11px] font-bold hover:bg-red-50 cursor-pointer"
                      >
                        Flag
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
          <span>Showing 1-5 of 124 transactions</span>
          <div className="flex gap-2">
            <button className="px-3 py-1 border rounded-lg bg-gray-50" disabled>Previous</button>
            <button className="px-3 py-1 border rounded-lg bg-white hover:bg-gray-50">Next</button>
          </div>
        </div>
      </div>

      {/* Transaction Inspection Modal */}
      {selectedTxnModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div>
                <span className="text-xs text-gray-400 font-bold uppercase">Audit Review</span>
                <h3 className="text-base font-bold text-[#051d30]">
                  Transaction #{selectedTxnModal.id}
                </h3>
              </div>
              <button
                onClick={() => setSelectedTxnModal(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Farmer:</span>
                <span className="font-bold text-gray-900">{selectedTxnModal.farmerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Buyer:</span>
                <span className="font-bold text-gray-900">{selectedTxnModal.buyerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Crop Commodity:</span>
                <span className="font-semibold text-gray-900">{selectedTxnModal.crop} ({selectedTxnModal.quantity})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Escrow Value:</span>
                <span className="font-bold text-[#036c42] text-sm">₹{selectedTxnModal.amount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">APMC Cess (1%):</span>
                <span className="font-semibold text-gray-900">₹{(selectedTxnModal.amount * 0.01).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Status:</span>
                <span className="font-bold text-[#006397]">{selectedTxnModal.status}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedTxnModal(null)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold text-gray-600"
              >
                Close
              </button>
              <button
                onClick={() => handleStatusChange(selectedTxnModal.id, 'Verified')}
                className="px-4 py-2 rounded-xl bg-[#036c42] text-white text-xs font-bold"
              >
                Approve & Release Funds
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
