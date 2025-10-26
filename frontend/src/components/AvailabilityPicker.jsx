import { useState } from 'react';
import { Check } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TIME_SLOTS = [
  '00:00', '01:00', '02:00', '03:00', '04:00', '05:00',
  '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
  '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
  '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'
];

const AvailabilityPicker = ({ availability = {}, onChange, readOnly = false }) => {
  const [selectedDay, setSelectedDay] = useState('Monday');

  const isSlotSelected = (day, time) => {
    return availability[day]?.includes(time) || false;
  };

  const toggleSlot = (day, time) => {
    if (readOnly) return;

    const daySlots = availability[day] || [];
    const newSlots = daySlots.includes(time)
      ? daySlots.filter(t => t !== time)
      : [...daySlots, time].sort();

    onChange({
      ...availability,
      [day]: newSlots
    });
  };

  const toggleAllDay = (day) => {
    if (readOnly) return;

    const daySlots = availability[day] || [];
    const newSlots = daySlots.length === TIME_SLOTS.length ? [] : [...TIME_SLOTS];

    onChange({
      ...availability,
      [day]: newSlots
    });
  };

  const getSelectedSlotsCount = (day) => {
    return availability[day]?.length || 0;
  };

  return (
    <div className="space-y-4">
      {/* Day Selector */}
      <div className="flex flex-wrap gap-2">
        {DAYS.map((day) => {
          const slotsCount = getSelectedSlotsCount(day);
          return (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDay(day)}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                selectedDay === day
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {day.slice(0, 3)}
              {slotsCount > 0 && (
                <span className="ml-1 text-xs">({slotsCount})</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Time Slots Grid */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">{selectedDay}</h3>
          {!readOnly && (
            <button
              type="button"
              onClick={() => toggleAllDay(selectedDay)}
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              {getSelectedSlotsCount(selectedDay) === TIME_SLOTS.length
                ? 'Clear All'
                : 'Select All'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
          {TIME_SLOTS.map((time) => {
            const isSelected = isSlotSelected(selectedDay, time);
            return (
              <button
                key={time}
                type="button"
                onClick={() => toggleSlot(selectedDay, time)}
                disabled={readOnly}
                className={`relative px-2 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                } ${readOnly ? 'cursor-default' : 'cursor-pointer'}`}
              >
                {time}
                {isSelected && (
                  <Check className="absolute top-0 right-0 h-3 w-3 text-white" />
                )}
              </button>
            );
          })}
        </div>

        {getSelectedSlotsCount(selectedDay) === 0 && (
          <p className="text-center text-gray-500 text-sm mt-4">
            {readOnly ? 'No availability set' : 'Click time slots to add availability'}
          </p>
        )}
      </div>

      {/* Summary */}
      <div className="bg-indigo-50 rounded-lg p-4">
        <h4 className="font-semibold text-indigo-900 mb-2">Weekly Summary</h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
          {DAYS.map((day) => {
            const count = getSelectedSlotsCount(day);
            return (
              <div key={day} className="flex justify-between">
                <span className="text-gray-700">{day.slice(0, 3)}:</span>
                <span className="font-medium text-indigo-700">
                  {count} {count === 1 ? 'slot' : 'slots'}
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-3 pt-3 border-t border-indigo-200">
          <div className="flex justify-between font-semibold text-indigo-900">
            <span>Total:</span>
            <span>
              {DAYS.reduce((sum, day) => sum + getSelectedSlotsCount(day), 0)} slots
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AvailabilityPicker;
