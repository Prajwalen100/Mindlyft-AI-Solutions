import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, Clock, Edit3, MapPin, Plus, Trash2, User } from 'lucide-react';
import { adminFetch } from '../adminApi';
import {
  ConfirmDialog,
  MediaUrlField,
  StatusBadge,
  inputCls,
  labelCls,
} from '../components/AdminUi';
import { EditWithPreview } from '../components/EditWithPreview';
import { PREVIEW_NEW_ITEM_ID } from '../../context/CmsContext';
import type { CmsEventSession } from '../../types/cms';

export function EventsModule({
  onCmsMutated,
  notify,
}: {
  onCmsMutated: () => Promise<void>;
  notify: (type: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [events, setEvents] = useState<CmsEventSession[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CmsEventSession | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsEventSession | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [bannerImage, setBannerImage] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [location, setLocation] = useState('');
  const [speakerName, setSpeakerName] = useState('');
  const [registrationLink, setRegistrationLink] = useState('');
  const [category, setCategory] = useState('Workshop');
  const [eventStatus, setEventStatus] = useState<'Upcoming' | 'Completed' | 'Cancelled'>('Upcoming');
  const [visibility, setVisibility] = useState<'published' | 'draft'>('published');

  const load = useCallback(async () => {
    try {
      const data = await adminFetch<{ events: CmsEventSession[] }>('/api/admin/events');
      setEvents(data.events);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load events.');
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setBannerImage('');
    setEventDate('');
    setStartTime('11:00');
    setEndTime('12:30');
    setLocation('Pune & Online');
    setSpeakerName('');
    setRegistrationLink('/register');
    setCategory('Workshop');
    setEventStatus('Upcoming');
    setVisibility('published');
    setModalOpen(true);
  };

  const openEdit = (ev: CmsEventSession) => {
    setEditing(ev);
    setName(ev.name);
    setDescription(ev.description);
    setBannerImage(ev.bannerImage);
    setEventDate(ev.eventDate);
    setStartTime(ev.startTime);
    setEndTime(ev.endTime);
    setLocation(ev.location);
    setSpeakerName(ev.speakerName);
    setRegistrationLink(ev.registrationLink);
    setCategory(ev.category);
    setEventStatus((ev.eventStatus as 'Upcoming' | 'Completed' | 'Cancelled') || 'Upcoming');
    setVisibility((ev.visibility as 'published' | 'draft') || 'published');
    setModalOpen(true);
  };

  const buildPayload = () => ({
      name,
      description,
      bannerImage,
      eventDate,
      startTime,
      endTime,
      location,
      speakerName,
      registrationLink,
      category,
      eventStatus,
      visibility,
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = buildPayload();
    try {
      if (editing) {
        await adminFetch(`/api/admin/events/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        notify('success', `Updated session "${name}".`);
      } else {
        await adminFetch('/api/admin/events', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('success', `Created session "${name}".`);
      }
      setModalOpen(false);
      await load();
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminFetch(`/api/admin/events/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      notify('success', 'Session deleted.');
      await load();
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-[#171133]">Events &amp; Sessions</h2>
          <p className="text-xs sm:text-sm text-[#625985]">
            Workshops and live sessions shown on your website.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Event</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.map((ev) => (
          <div key={ev.id} className="rounded-2xl bg-white border border-[#E2DCF3] overflow-hidden flex flex-col justify-between">
            <div>
              {ev.bannerImage && (
                <div className="h-36 bg-[#F8F6FC]">
                  <img src={ev.bannerImage} alt={ev.name} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#433A63]">{ev.category}</span>
                  <div className="flex items-center gap-1.5">
                    <StatusBadge status={ev.eventStatus} />
                    <StatusBadge status={ev.visibility} />
                  </div>
                </div>
                <h3 className="font-display font-bold text-base text-[#171133]">{ev.name}</h3>
                <p className="text-xs text-[#625985] line-clamp-2">{ev.description}</p>
                <div className="text-[11px] text-[#433A63] space-y-1 pt-1">
                  {ev.eventDate && (
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#433A63]" />
                      <span>{ev.eventDate}</span>
                    </div>
                  )}
                  {ev.startTime && (
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#433A63]" />
                      <span>{ev.startTime}{ev.endTime ? ` – ${ev.endTime}` : ''}</span>
                    </div>
                  )}
                  {ev.location && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#5A3B8C]" />
                      <span>{ev.location}</span>
                    </div>
                  )}
                  {ev.speakerName && (
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#5A3B8C]" />
                      <span>{ev.speakerName}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="px-4 py-3 border-t border-[#E2DCF3] flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => openEdit(ev)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#171133] bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white hover:text-white cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(ev)}
                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <EditWithPreview
        open={modalOpen}
        title={editing ? `Edit event: ${editing.name}` : 'Add a new event'}
        subtitle="Fill in the details. The preview on the right updates as you type."
        onClose={() => setModalOpen(false)}
        previewPath="/"
        previewNote="Events show on pages that contain an Events block."
        collection="eventsSessions"
        previewItem={modalOpen ? { ...buildPayload(), id: editing?.id ?? PREVIEW_NEW_ITEM_ID } : null}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Session Name *</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Session Category</label>
              <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Workshop / Webinar / Demo Day" className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Session Description</label>
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} />
          </div>
          <MediaUrlField label="Session Image / Banner" value={bannerImage} onChange={setBannerImage} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Date</label>
              <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Start Time</label>
              <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>End Time</label>
              <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Location</label>
              <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Speaker Name</label>
              <input type="text" value={speakerName} onChange={(e) => setSpeakerName(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Registration Link</label>
              <input type="text" value={registrationLink} onChange={(e) => setRegistrationLink(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Event stage</label>
              <select value={eventStatus} onChange={(e) => setEventStatus(e.target.value as 'Upcoming' | 'Completed' | 'Cancelled')} className={inputCls}>
                <option value="Upcoming">Upcoming</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Who can see it?</label>
              <select value={visibility} onChange={(e) => setVisibility(e.target.value as 'published' | 'draft')} className={inputCls}>
                <option value="published">Live – visitors can see it</option>
                <option value="draft">Draft – hidden from visitors</option>
              </select>
            </div>
          </div>
          <div className="sticky bottom-0 -mx-5 sm:-mx-6 px-5 sm:px-6 py-3 bg-white border-t border-[#E2DCF3] flex justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-xs text-[#433A63] border border-[#DCD5F0] cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] cursor-pointer">Save Event</button>
          </div>
        </form>
      </EditWithPreview>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Session?"
        message={`Delete "${deleteTarget?.name}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
