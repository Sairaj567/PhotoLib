"use client";

import { useState } from 'react';
import { Photo } from '@/lib/googleDrive';
import styles from './PhotoModal.module.css';
import { format } from 'date-fns';

interface PhotoModalProps {
  photo: Photo;
  onClose: () => void;
  onUpdate: (id: string, metadata: { customDate?: string; caption?: string }) => void;
}

export default function PhotoModal({ photo, onClose, onUpdate }: PhotoModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  
  // Safe date parsing
  const getInitialDate = () => {
    try {
      let dateStr = photo.properties?.customDate || photo.imageMediaMetadata?.time || photo.createdTime;
      let d = new Date(dateStr);
      if (isNaN(d.getTime())) {
         if (photo.createdTime) d = new Date(photo.createdTime);
         if (isNaN(d.getTime())) d = new Date();
      }
      return d.toISOString().split('T')[0];
    } catch (e) {
      return new Date().toISOString().split('T')[0];
    }
  };

  const [date, setDate] = useState(getInitialDate());
  const [caption, setCaption] = useState(photo.properties?.caption || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/photos', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: photo.id, customDate: date, caption }),
      });
      
      if (res.ok) {
        onUpdate(photo.id, { customDate: date, caption });
        setIsEditing(false);
      } else {
        alert('Failed to save changes');
      }
    } catch (error) {
      alert('Error saving changes');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <button className={styles.closeBtn} onClick={onClose}>&times;</button>
        
        <div className={styles.imageContainer}>
          <img 
            src={`/api/image?id=${photo.id}`} 
            alt={photo.name} 
            className={styles.image} 
          />
        </div>
        
        <div className={styles.details}>
          {isEditing ? (
            <div className={styles.form}>
              <label>
                Date:
                <input type="date" value={date} onChange={e => setDate(e.target.value)} />
              </label>
              <label>
                Caption:
                <textarea value={caption} onChange={e => setCaption(e.target.value)} placeholder="Add a memory..." />
              </label>
              <div className={styles.actions}>
                <button onClick={handleSave} disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button onClick={() => setIsEditing(false)} className={styles.cancelBtn}>Cancel</button>
              </div>
            </div>
          ) : (
            <>
              <div className={styles.info}>
                <h3>{(() => {
                  try {
                    return format(new Date(date), 'MMMM d, yyyy');
                  } catch (e) {
                    return 'Unknown Date';
                  }
                })()}</h3>
                {caption && <p className={styles.caption}>{caption}</p>}
              </div>
              <button onClick={() => setIsEditing(true)} className={styles.editBtn}>
                Edit Memory
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
