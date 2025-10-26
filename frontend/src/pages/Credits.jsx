import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { creditService } from '../services/creditService';
import { 
  Coins, TrendingUp, TrendingDown, Download, 
  Info, AlertCircle, ArrowUp, ArrowDown, BarChart3 
} from 'lucide-react';

const Credits = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [stats, setStats] = useState(null);
  const [balanceHistory, setBalanceHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    type: 'all',
    startDate: '',
    endDate: '',
    page: 1
  });

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [historyRes, statsRes] = await Promise.all([
        creditService.getTransactionHistory(filters),
        creditService.getCreditStats(30)
      ]);

      setTransactions(historyRes.data || []);
      setStats(historyRes.stats || {});
      setBalanceHistory(statsRes.balanceOverTime || []);
    } catch (error) {
      console.error('Error loading credit data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleExportCSV = () => {
    const headers = ['Date', 'Type', 'Amount', 'Reason', 'Balance After'];
    const rows = transactions.map(t => [
      new Date(t.createdAt).toLocaleString(),
      t.type,
      t.amount,
      t.reason,
      t.balanceAfter
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `credit-history-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const getTypeColor = (type) => {
    const colors = {
      earned: 'text-green-600 bg-green-100',
      spent: 'text-red-600 bg-red-100',
      bonus: 'text-blue-600 bg-blue-100',
      refund: 'text-yellow-600 bg-yellow-100'
    };
    return colors[type] || 'text-gray-600 bg-gray-100';
  };

  const getTypeIcon = (type) => {
    return type === 'earned' || type === 'bonus' || type === 'refund' ? (
      <ArrowUp className="h-4 w-4" />
    ) : (
      <ArrowDown className="h-4 w-4" />
    );
  };

  const maxBalance = Math.max(...balanceHistory.map(h => h.balance), user?.skillCredits || 0);
  const minBalance = Math.min(...balanceHistory.map(h => h.balance), 0);

  const isLowBalance = user?.skillCredits < 3;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">My Credits</h1>
              <p className="text-indigo-100">Manage your time credit balance</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-indigo-100 mb-1">Current Balance</div>
              <div className="text-5xl font-bold flex items-center gap-2">
                <Coins className="h-12 w-12" />
                {user?.skillCredits || 0}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Low Balance Warning */}
        {isLowBalance && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-6 w-6 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-yellow-900 mb-1">Low Credit Balance</h3>
                <p className="text-sm text-yellow-700 mb-2">
                  You have less than 3 credits remaining. Teach sessions to earn more credits!
                </p>
                <button className="text-sm font-medium text-yellow-800 hover:text-yellow-900 underline">
                  Browse teaching opportunities →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* How to Earn Credits */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start gap-3">
            <Info className="h-6 w-6 text-blue-600 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-blue-900 mb-2">How to Earn Credits</h3>
              <ul className="space-y-2 text-sm text-blue-800">
                <li className="flex items-start gap-2">
                  <span className="font-semibold">•</span>
                  <span><strong>Teach Sessions:</strong> Earn 1 credit for each hour you teach</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-semibold">•</span>
                  <span><strong>Sign Up Bonus:</strong> New members receive 5 free credits</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-semibold">•</span>
                  <span><strong>Referrals:</strong> Invite friends and earn bonus credits</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-semibold">•</span>
                  <span><strong>Fair Exchange:</strong> 1 hour taught = 1 credit = 1 hour learned</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600">Total Earned</span>
              <TrendingUp className="h-5 w-5 text-green-500" />
            </div>
            <div className="text-3xl font-bold text-gray-900">
              {stats?.earned?.total || 0}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              {stats?.earned?.count || 0} transactions
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600">Total Spent</span>
              <TrendingDown className="h-5 w-5 text-red-500" />
            </div>
            <div className="text-3xl font-bold text-gray-900">
              {Math.abs(stats?.spent?.total || 0)}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              {stats?.spent?.count || 0} transactions
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600">Net Change</span>
              <Coins className="h-5 w-5 text-indigo-500" />
            </div>
            <div className="text-3xl font-bold text-gray-900">
              {(stats?.earned?.total || 0) + (stats?.spent?.total || 0)}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Last 30 days
            </div>
          </div>
        </div>

        {/* Balance History Visualization */}
        {balanceHistory.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <BarChart3 className="h-6 w-6 text-indigo-600" />
                Credit Balance Over Time
              </h2>
              <span className="text-sm text-gray-500">Last 30 days</span>
            </div>
            <div className="space-y-2">
              {balanceHistory.slice(-10).map((item, index) => {
                const percentage = maxBalance > 0 ? (item.balance / maxBalance) * 100 : 0;
                return (
                  <div key={index} className="flex items-center gap-3">
                    <span className="text-xs text-gray-500 w-16">
                      {new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                    <div className="flex-1 bg-gray-100 rounded-full h-8 relative overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all duration-300 flex items-center justify-end pr-3"
                        style={{ width: `${percentage}%` }}
                      >
                        {percentage > 20 && (
                          <span className="text-xs font-semibold text-white">
                            {item.balance}
                          </span>
                        )}
                      </div>
                      {percentage <= 20 && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-700">
                          {item.balance}
                        </span>
                      )}
                    </div>
                    <span className={`text-xs font-medium w-12 text-right ${
                      item.amount > 0 ? 'text-green-600' : item.amount < 0 ? 'text-red-600' : 'text-gray-600'
                    }`}>
                      {item.amount > 0 ? '+' : ''}{item.amount}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Transaction History */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Transaction History</h2>
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </button>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4">
              <select
                value={filters.type}
                onChange={(e) => handleFilterChange('type', e.target.value)}
                className="input-field max-w-xs"
              >
                <option value="all">All Types</option>
                <option value="earned">Earned</option>
                <option value="spent">Spent</option>
                <option value="bonus">Bonus</option>
                <option value="refund">Refund</option>
              </select>

              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                className="input-field max-w-xs"
                placeholder="Start Date"
              />

              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                className="input-field max-w-xs"
                placeholder="End Date"
              />

              {(filters.type !== 'all' || filters.startDate || filters.endDate) && (
                <button
                  onClick={() => setFilters({ type: 'all', startDate: '', endDate: '', page: 1 })}
                  className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Reason
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Balance After
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                      Loading transactions...
                    </td>
                  </tr>
                ) : transactions.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                      No transactions found
                    </td>
                  </tr>
                ) : (
                  transactions.map((transaction) => (
                    <tr key={transaction._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(transaction.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(transaction.type)}`}>
                          {getTypeIcon(transaction.type)}
                          {transaction.type}
                        </span>
                      </td>
                      <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold ${
                        transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.amount > 0 ? '+' : ''}{transaction.amount}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {transaction.reason}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {transaction.balanceAfter}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Credits;
