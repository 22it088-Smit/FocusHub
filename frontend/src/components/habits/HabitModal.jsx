import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function HabitModal({ isOpen, onClose, onSave, habit = null }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    color: '#4f46e5',
    tags: [],
    targetDays: 7
  });
  const [tagInput, setTagInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('modal-open');
      if (habit) {
        setFormData({
          title: habit.title || '',
          description: habit.description || '',
          color: habit.color || '#4f46e5',
          tags: habit.tags || [],
          targetDays: habit.targetDays || 7
        });
      } else {
        setFormData({
          title: '',
          description: '',
          color: '#4f46e5',
          tags: [],
          targetDays: 7
        });
      }
      setErrors({});
    } else {
      document.body.classList.remove('modal-open');
    }
    return () => document.body.classList.remove('modal-open');
  }, [isOpen, habit]);

  const presetColors = ['#4f46e5','#0ea5e9','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899','#64748b'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleAddTag = () => {
    const t = tagInput.trim();
    if (!t) return;
    if (!formData.tags.includes(t)) {
      setFormData(prev => ({ ...prev, tags: [...prev.tags, t] }));
    }
    setTagInput('');
  };

  const handleRemoveTag = (tag) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
  };

  const handleSubmit = async (e) => {
    e && e.preventDefault();
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }
    setIsSubmitting(true);
    try {
      await onSave({
        ...formData,
        targetDays: Number(formData.targetDays)
      });
      onClose();
    } catch (err) {
      console.error('HabitModal save error', err);
      setErrors({ submit: 'Failed to save habit' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="modal-overlay">
        <motion.div
          className="modal habit-modal"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.12 }}
        >
          <div className="modal-header">
            <h2>{habit ? 'Edit Habit' : 'New Habit'}</h2>
            <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
          </div>

          <form className="habit-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="title" className="form-label">Title</label>
              <input
                id="title"
                name="title"
                className={`form-input ${errors.title ? 'error' : ''}`}
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Read docs for 20 minutes"
              />
              {errors.title && <div className="error-message">{errors.title}</div>}
            </div>

            <div className="form-group">
              <label htmlFor="description" className="form-label">Description</label>
              <textarea
                id="description"
                name="description"
                className="form-input"
                value={formData.description}
                onChange={handleChange}
                placeholder="Optional details about this habit"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Color</label>
              <div className="color-picker">
                {presetColors.map(c => (
                  <button
                    key={c}
                    type="button"
                    className={`color-option ${formData.color === c ? 'selected' : ''}`}
                    style={{ backgroundColor: c }}
                    onClick={() => setFormData(prev => ({ ...prev, color: c }))}
                    aria-label={`Select color ${c}`}
                  />
                ))}
                <input
                  type="color"
                  name="color"
                  value={formData.color}
                  onChange={handleChange}
                  style={{ width: 40, height: 36, borderRadius: 6, border: 'none' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="targetDays" className="form-label">Target days per week</label>
              <select
                id="targetDays"
                name="targetDays"
                value={formData.targetDays}
                onChange={handleChange}
                className="form-input"
              >
                {[1,2,3,4,5,6,7].map(n => <option key={n} value={n}>{n} day{n>1 ? 's' : ''}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Tags</label>
              <div className="tag-input-container">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                  placeholder="Add a tag and press Enter"
                  className="form-input"
                />
                <button type="button" className="tag-add-btn" onClick={handleAddTag}>Add</button>
              </div>
              <div className="tag-list">
                {formData.tags.map(t => (
                  <span key={t} className="tag">
                    {t}
                    <button type="button" className="tag-remove" onClick={() => handleRemoveTag(t)}>×</button>
                  </span>
                ))}
              </div>
            </div>

            {errors.submit && <div className="error-message">{errors.submit}</div>}

            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : (habit ? 'Update Habit' : 'Create Habit')}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}