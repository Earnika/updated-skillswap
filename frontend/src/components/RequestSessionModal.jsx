import { useState, useEffect } from 'react';
import { X, Calendar, Clock, MessageSquare, Coins, AlertCircle } from 'lucide-react';
import { sessionService } from '../services/sessionService';
import { useNotification } from './NotificationContainer';

const DURATION_OPTIONS = [
  { value: 30, label: '30 minutes', credits: 0.5 },
  { value: 60, label: '1 hour', credits: 1 },
  { value: 120, label: '2 hours', credits: 2 },
];

const RequestSessionModal = ({ isOpen, onClose, teacher, onSuccess }) => {
  const notify = useNotification();
  const [loading, setLoading] = useState(false);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState('');
  
  const [formData, setFormData] = useState({
    skillId: '',
    dateTime: '',
    duration: 60,
    notes: '',
  });

  useEffect(() => {
    if (isOpen) {
      // Reset form when modal opens
      setFormData({
        skillId: teacher?.skillsOffered?.[0]?._id || '',
        dateTime: '',
        duration: 60,
        notes: '',
      });
      setAvailabilityError('');
    }
  }, [isOpen, teacher]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear availability error when date/time changes
    if (name === 'dateTime' || name === 'duration') {
      setAvailabilityError('');
    }
  };

  const checkAvailability = async () => {
    if (!formData.dateTime) return;

    setCheckingAvailability(true);
    setAvailabilityError('');

    try {
      const response = await sessionService.checkAvailability(
        teacher._id,
        formData.dateTime,
        formData.duration
      );

      if (!response.data.available) {
        setAvailabilityError(response.data.message || 'Teacher is not available at this time');
      }
    } catch (err) {
      setAvailabilityError('Unable to check availability');
    } finally {
      setCheckingAvailability(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.skillId || !formData.dateTime) {
      notify.error('Please fill in all required fields');
      return;
    }

    if (availabilityError) {
      notify.error('Please select an available time slot');
      return;
    }

    setLoading(true);

    try {
      const sessionData = {
        teacherId: teacher._id,
        skillId: formData.skillId,
        dateTime: formData.dateTime,
        duration: formData.duration,
        notes: formData.notes,
      };

      await sessionService.requestSession(sessionData);
      
      notify.success('Session request sent successfully!');
      onSuccess?.();
      onClose();
    } catch (err) {
      notify.error(err.response?.data?.message || 'Failed to send session request');
    } finally {
      setLoading(false);
    }
  };

  const getSelectedSkill = () => {
    return teacher?.skillsOffered?.find(s => s._id === formData.skillId);
  };

  const getCreditCost = () => {
    const option = DURATION_OPTIONS.find(o => o.value === parseInt(formData.duration));
    return option?.credits || 1;
  };

  const getMinDateTime = () => {
    // Minimum: 2 hours from now
    const min = new Date();
    min.setHours(min.getHours() + 2);
    return min.toISOString().slice(0, 16);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full animate-scale-in">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
          >
            <X className="h-5 w-5 text-gray-600" />
          </button>

          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-t-2xl">
            <h2 className="text-2xl font-bold mb-2">Request Session</h2>
            <div className="flex items-center gap-3">
              <img
                src={teacher?.avatar || 'https://via.placeholder.com/48'}
                alt={teacher?.name}
                className="w-12 h-12 rounded-full border-2 border-white"
              />
              <div>
                <p className="font-semibold">{teacher?.name}</p>
                <p className="text-indigo-100 text-sm">
                  {teacher?.rating ? `${teacher.rating.toFixed(1)} ⭐` : 'New teacher'}
                </p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Select Skill */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Skill *
              </label>
              <select
                name="skillId"
                value={formData.skillId}
                onChange={handleChange}
                required
                className="input-field"
              >
                <option value="">Choose a skill...</option>
                {teacher?.skillsOffered?.map((skill) => (
                  <option key={skill._id} value={skill._id}>
                    {skill.title} - {skill.level}
                  </option>
                ))}
              </select>
              {getSelectedSkill() && (
                <p className="text-xs text-gray-500 mt-1">
                  {getSelectedSkill().description}
                </p>
              )}
            </div>

            {/* Date and Time */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="inline h-4 w-4 mr-1" />
                Date and Time *
              </label>
              <input
                type="datetime-local"
                name="dateTime"
                value={formData.dateTime}
                onChange={handleChange}
                onBlur={checkAvailability}
                min={getMinDateTime()}
                required
                className="input-field"
              />
              {checkingAvailability && (
                <p className="text-xs text-blue-600 mt-1 flex items-center gap-1">
                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
                  Checking availability...
                </p>
              )}
              {availabilityError && (
                <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {availabilityError}
                </p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                Sessions must be scheduled at least 2 hours in advance
              </p>
            </div>

            {/* Duration */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Clock className="inline h-4 w-4 mr-1" />
                Duration *
              </label>
              <div className="grid grid-cols-3 gap-3">
                {DURATION_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, duration: option.value }))}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      formData.duration === option.value
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="font-semibold">{option.label}</div>
                    <div className="text-xs text-gray-500">{option.credits} credits</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MessageSquare className="inline h-4 w-4 mr-1" />
                Message / Notes (optional)
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows="3"
                className="input-field"
                placeholder="Add any specific topics or questions you'd like to cover..."
              />
            </div>

            {/* Credit Cost Summary */}
            <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Coins className="h-5 w-5 text-indigo-600" />
                  <span className="font-medium text-gray-900">Credit Cost</span>
                </div>
                <span className="text-2xl font-bold text-indigo-600">
                  {getCreditCost()} {getCreditCost() === 1 ? 'credit' : 'credits'}
                </span>
              </div>
              <p className="text-xs text-gray-600 mt-2">
                Credits will be deducted when the teacher accepts your request
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || checkingAvailability || !!availabilityError}
                className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Sending...
                  </span>
                ) : (
                  'Send Request'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RequestSessionModal;
