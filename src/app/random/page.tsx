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
}
