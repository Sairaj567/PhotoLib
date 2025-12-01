"use client";

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import CalendarView from '@/components/CalendarView';
import PhotoModal from '@/components/PhotoModal';
import { Photo } from '@/lib/googleDrive';
import styles from './page.module.css';

async function fetchPhotos(): Promise<Photo[]> {
  const res = await fetch('/api/photos');
  if (!res.ok) throw new Error('Failed to fetch photos');
  return res.json();
}

export default function CalendarPage() {
  const { data: photos, isLoading, error } = useQuery({
    queryKey: ['photos'],
    queryFn: fetchPhotos,
  });

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

  if (isLoading) return <div className="container">Loading memories...</div>;
  if (error) return <div className="container">Error loading memories.</div>;

  const photosForDate = selectedDate && photos 
    ? photos.filter(p => {
        let dateStr = p.properties?.customDate || p.imageMediaMetadata?.time || p.createdTime;
        let pDate = new Date(dateStr);
        
        if (isNaN(pDate.getTime())) {
           if (p.createdTime) pDate = new Date(p.createdTime);
           if (isNaN(pDate.getTime())) pDate = new Date();
        }

        return pDate.toDateString() === selectedDate.toDateString();
      })
    : [];

  return (
    <main className={styles.main}>
      <div className="container">
        <h1 className={styles.title}>Memory Calendar</h1>
        <CalendarView 
          photos={photos || []} 
          onDateSelect={setSelectedDate} 
        />
        
        {selectedDate && (
          <div className={styles.dayView}>
            <h2>Memories from {selectedDate.toLocaleDateString()}</h2>
            <div className={styles.photoGrid}>
              {photosForDate.length > 0 ? (
                photosForDate.map(photo => (
                  <div key={photo.id} className={styles.photoCard} onClick={() => setSelectedPhoto(photo)}>
                    <img src={photo.thumbnailLink} alt="memory" />
                  </div>
                ))
              ) : (
                <p>No memories recorded for this day.</p>
              )}
            </div>
          </div>
        )}

        {selectedPhoto && (
          <PhotoModal 
            photo={selectedPhoto} 
            onClose={() => setSelectedPhoto(null)}
            onUpdate={(id, meta) => {
              // Invalidate query or update local state
              // For now we rely on React Query invalidation if we implemented it, 
              // or just let the modal update and we refresh on next visit.
              // To be perfect, we should update the cache.
            }}
          />
        )}
      </div>
    </main>
  );
}
