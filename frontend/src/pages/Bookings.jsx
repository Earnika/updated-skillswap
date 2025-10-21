import { useState, useEffect } from 'react';
import { bookingService } from '../services/bookingService';
import { Calendar, Clock, User, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [type, setType] = useState('all');

  useEffect(() => {
    fetchBookings();
  }, [filter, type]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = { type };
      if (filter !== 'all') params.status = filter;
      
      const response = await bookingService.getMyBookings(params);
      setBookings(response.data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (bookingId, status) => {
    try {
      await bookingService.updateBookingStatus(bookingId, { status });
      fetchBookings();
    } catch (error) {
      console.error('Error updating booking:', error);
      alert(error.response?.data?.message || 'Failed to update booking');
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-blue-500" />;
      case 'cancelled':
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Bookings</h1>
        <p className="text-gray-600">Manage your skill exchange sessions</p>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select
              className="input-field"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="all">All Bookings</option>
              <option value="requested">Requested by Me</option>
              <option value="provided">Provided by Me</option>
            </select>
          </div>

          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              className="input-field"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bookings List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : bookings.length > 0 ? (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div key={booking._id} className="card hover:shadow-lg transition-shadow">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {booking.skill.title}
                    </h3>
                    <span className={`px-2 py-1 text-xs font-medium rounded ${getStatusColor(booking.status)}`}>
                      {booking.status}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4" />
                      <span>{formatDate(booking.scheduledDate)}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4" />
                      <span>{booking.duration} minutes ({booking.creditsUsed} credits)</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4" />
                      <span>
                        {type === 'provided' ? 'Requested by: ' : 'Provider: '}
                        {type === 'provided' ? booking.requester.name : booking.provider.name}
                      </span>
                    </div>

                    {booking.notes && (
                      <p className="text-gray-700 mt-2">
                        <strong>Notes:</strong> {booking.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-2 min-w-[150px]">
                  {booking.status === 'pending' && type === 'provided' && (
                    <>
                      <button
                        onClick={() => handleStatusUpdate(booking._id, 'confirmed')}
                        className="btn-primary text-sm py-2"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(booking._id, 'rejected')}
                        className="btn-secondary text-sm py-2"
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {booking.status === 'confirmed' && type === 'provided' && (
                    <button
                      onClick={() => handleStatusUpdate(booking._id, 'completed')}
                      className="btn-primary text-sm py-2"
                    >
                      Mark Complete
                    </button>
                  )}

                  {booking.status === 'pending' && type === 'requested' && (
                    <button
                      onClick={() => handleStatusUpdate(booking._id, 'cancelled')}
                      className="btn-secondary text-sm py-2"
                    >
                      Cancel
                    </button>
                  )}

                  {booking.status === 'completed' && type === 'requested' && !booking.review && (
                    <button
                      className="btn-outline text-sm py-2"
                      onClick={() => alert('Review feature coming soon!')}
                    >
                      Add Review
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12">
          <p className="text-gray-600">No bookings found</p>
        </div>
      )}
    </div>
  );
};

export default Bookings;
