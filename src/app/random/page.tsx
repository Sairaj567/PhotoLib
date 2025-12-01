"use client";

import { useQuery } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { Photo } from '@/lib/googleDrive';
import PhotoModal from '@/components/PhotoModal';
import styles from './page.module.css';

async function fetchPhotos(): Promise<Photo[]> {
  const res = await fetch('/api/photos');
  if (!res.ok) throw new Error('Failed to fetch photos');
  return res.json();
}

export default function RandomPage() {
  const { data: photos, isLoading } = useQuery({
    queryKey: ['photos'],
    queryFn: fetchPhotos,
  });

  const [currentPhoto, setCurrentPhoto] = useState<Photo | null>(null);

  const pickRandom = () => {
    if (photos && photos.length > 0) {
      const random = photos[Math.floor(Math.random() * photos.length)];
      setCurrentPhoto(random);
    }
  };

  useEffect(() => {
    if (photos && !currentPhoto) {
      pickRandom();
    }
  }, [photos]);

  if (isLoading) return <div className="container">Loading memories...</div>;

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <h1 className={styles.title}>Random Memory</h1>

        <div className={styles.actions}>
          <button onClick={pickRandom} className="btn-primary">
            {currentPhoto ? 'Another Memory' : 'Show Me a Memory'}
          </button>
        </div>

        {currentPhoto && (
          <div className={styles.card}>
            <img
              src={`/api/image?id=${currentPhoto.id}`}
              alt="Random memory"
              className={styles.image}
              onClick={() => setCurrentPhoto(currentPhoto)}
            />
          </div>
        )}

        {currentPhoto && (
          <PhotoModal
            photo={currentPhoto}
            onClose={() => setCurrentPhoto(null)}
            onUpdate={(id, meta) => {
              // Handle update
            }}
          />
        )}
      </div>
    </main>
  );
}
