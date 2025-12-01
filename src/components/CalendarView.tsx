"use client";

import { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import styles from './CalendarView.module.css';
import { Photo } from '@/lib/googleDrive';

interface CalendarViewProps {
  photos: Photo[];
  onDateSelect: (date: Date) => void;
}

export default function CalendarView({ photos, onDateSelect }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  // Group photos by date
  const photosByDate = photos.reduce((acc, photo) => {
    let dateStr = photo.properties?.customDate || photo.imageMediaMetadata?.time || photo.createdTime;
    let date = new Date(dateStr);

    // Validate date
    if (isNaN(date.getTime())) {
      // Try fallback to createdTime if specific metadata failed
      if (photo.createdTime) {
        date = new Date(photo.createdTime);
      }
      // If still invalid, use current date or skip (using current date to ensure it shows up somewhere)
      if (isNaN(date.getTime())) {
        console.warn('Invalid date for photo:', photo.id, dateStr);
        date = new Date(); 
      }
    }
    
    const dateKey = format(date, 'yyyy-MM-dd');
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(photo);
    return acc;
  }, {} as Record<string, Photo[]>);

  return (
    <div className={styles.calendar}>
      <div className={styles.header}>
        <button onClick={prevMonth}>&lt;</button>
        <h2>{format(currentDate, 'MMMM yyyy')}</h2>
        <button onClick={nextMonth}>&gt;</button>
      </div>
      <div className={styles.grid}>
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className={styles.dayHeader}>{day}</div>
        ))}
        {days.map(day => {
          const dateKey = format(day, 'yyyy-MM-dd');
          const dayPhotos = photosByDate[dateKey] || [];
          const hasPhotos = dayPhotos.length > 0;

          return (
            <div 
              key={day.toString()} 
              className={`${styles.day} ${!isSameMonth(day, currentDate) ? styles.disabled : ''} ${hasPhotos ? styles.hasPhotos : ''}`}
              onClick={() => onDateSelect(day)}
            >
              <span className={styles.dateNumber}>{format(day, 'd')}</span>
              {hasPhotos && (
                <div className={styles.preview}>
                  <img src={dayPhotos[0].thumbnailLink} alt="memory" />
                  {dayPhotos.length > 1 && <span className={styles.count}>+{dayPhotos.length - 1}</span>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
