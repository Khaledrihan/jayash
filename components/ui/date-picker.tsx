"use client";

import React from 'react';

interface DatePickerProps {
  date?: Date;
  onDateChange: (date: Date | null | undefined) => void;
  placeholder?: string;
}

export const DatePicker: React.FC<DatePickerProps> = ({ 
  date, 
  onDateChange, 
  placeholder = "Select date" 
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value) {
      onDateChange(new Date(value));
    } else {
      onDateChange(null);
    }
  };

  const formatDateForInput = (date?: Date) => {
    if (!date) return '';
    return date.toISOString().split('T')[0];
  };

  return (
    <input
      type="date"
      value={formatDateForInput(date)}
      onChange={handleChange}
      placeholder={placeholder}
      className="w-full p-3 bg-transparent border border-white/20 rounded-lg text-white focus:border-white focus:outline-none"
    />
  );
};
























