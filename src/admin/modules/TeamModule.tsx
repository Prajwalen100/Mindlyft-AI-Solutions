import React, { useCallback, useEffect, useState } from 'react';
import { Edit3, Plus, Star, Trash2 } from 'lucide-react';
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
import type { CmsPage, CmsSection, CmsTeamMember } from '../../types/cms';

export function TeamModule({
  onCmsMutated,
  notify,
}: {
  onCmsMutated: () => Promise<void>;
  notify: (type: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [members, setMembers] = useState<CmsTeamMember[]>([]);
  const [teamSections, setTeamSections] = useState<CmsSection[]>([]);
  const [selectedSectionKey, setSelectedSectionKey] = useState<string>('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CmsTeamMember | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsTeamMember | null>(null);

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [group, setGroup] = useState('Team Members');
  const [department, setDepartment] = useState('');
  const [affiliation, setAffiliation] = useState('');
  const [location, setLocation] = useState('Pune, India');
  const [photo, setPhoto] = useState('');
  const [bio, setBio] = useState('');
  const [expertiseText, setExpertiseText] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [github, setGithub] = useState('');
  const [website, setWebsite] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [status, setStatus] = useState('published');
  const [displayOrder, setDisplayOrder] = useState(1);

  const load = useCallback(async () => {
    try {
      const [teamData, pagesData] = await Promise.all([
        adminFetch<{ teamMembers: CmsTeamMember[] }>('/api/admin/team'),
        adminFetch<{ pages: CmsPage[] }>('/api/admin/pages'),
      ]);
      setMembers(teamData.teamMembers);

      // Load all team_grid sections across pages (especially /team)
      const teamGridSections: CmsSection[] = [];
      await Promise.all(
        pagesData.pages.map(async (p) => {
          try {
            const sRes = await adminFetch<{ sections: CmsSection[] }>(
              `/api/admin/pages/${p.id}/sections`
            );
            sRes.sections
              .filter((s) => s.sectionType === 'team_grid')
              .forEach((s) => teamGridSections.push(s));
          } catch {
            // ignore
          }
        })
      );
      setTeamSections(teamGridSections);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load team members.');
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = (presetGroup = 'Team Members', secKey = '') => {
    setEditing(null);
    setName('');
    setRole('');
    setGroup(presetGroup);
    setSelectedSectionKey(secKey);
    setDepartment(presetGroup === 'Director' ? 'Executive Leadership' : 'Engineering');
    setAffiliation(
      presetGroup === 'Director' ? 'Executive Leadership · MindLyft AI' : 'Core Engineering · MindLyft AI'
    );
    setLocation('Pune, India');
    setPhoto('');
    setBio('');
    setExpertiseText('');
    setHighlightsText('');
    setLinkedin('');
    setGithub('');
    setWebsite('');
    setIsFeatured(presetGroup === 'Director');
    setStatus('published');
    setDisplayOrder(members.length + 1);
    setModalOpen(true);
  };

  const openEdit = (m: CmsTeamMember) => {
    setEditing(m);
    setSelectedSectionKey('');
    setName(m.name);
    setRole(m.role);
    setGroup(m.group);
    setDepartment(m.department);
    setAffiliation(m.affiliation);
    setLocation(m.location);
    setPhoto(m.photo);
    setBio(m.bio);
    setExpertiseText(m.expertise.join(', '));
    setHighlightsText(m.focusHighlights.join('\n'));
    setLinkedin(m.socials?.linkedin || '');
    setGithub(m.socials?.github || '');
    setWebsite(m.socials?.website || '');
    setIsFeatured(m.isFeatured);
    setStatus(m.status);
    setDisplayOrder(m.displayOrder);
    setModalOpen(true);
  };

  const buildPayload = () => ({
      name,
      role,
      group,
      department,
      affiliation,
      location,
      photo,
      bio,
      expertise: expertiseText.split(',').map((s) => s.trim()).filter(Boolean),
      focusHighlights: highlightsText.split('\n').map((s) => s.trim()).filter(Boolean),
      socials: {
        ...(linkedin ? { linkedin } : {}),
        ...(github ? { github } : {}),
        ...(website ? { website } : {}),
      },
      isFeatured,
      status,
      displayOrder,
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = buildPayload();
    try {
      if (editing) {
        await adminFetch(`/api/admin/team/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        notify('success', `Updated "${name}".`);
      } else {
        const res = await adminFetch<{ id: number; member?: CmsTeamMember }>('/api/admin/team', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const newId = Number(res.id || res.member?.id || 0);
        // If added directly from a specific custom section, link memberId if section tracks explicit IDs
        if (selectedSectionKey && newId > 0) {
          const targetSec = teamSections.find((s) => s.sectionKey === selectedSectionKey);
          if (
            targetSec &&
            (Array.isArray(targetSec.content?.memberIds) ||
              !['team-leadership', 'team-engineering'].includes(targetSec.sectionKey))
          ) {
            const curIds = Array.isArray(targetSec.content?.memberIds)
              ? (targetSec.content.memberIds as number[]).map(Number)
              : [];
            if (!curIds.includes(newId)) {
              await adminFetch(`/api/admin/sections/${targetSec.id}`, {
                method: 'PUT',
                body: JSON.stringify({
                  title: targetSec.title,
                  subheading: targetSec.subheading,
                  description: targetSec.description,
                  content: {
                    ...(targetSec.content || {}),
                    memberIds: [...curIds, newId],
                  },
                  isVisible: targetSec.isVisible,
                  desktopVisible: targetSec.desktopVisible,
                  mobileVisible: targetSec.mobileVisible,
                  publishNow: true,
                }),
              });
            }
          }
        }
        notify('success', `Added team member "${name}".`);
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
      await adminFetch(`/api/admin/team/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      notify('success', 'Team member removed.');
      await load();
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  // Build clean per-section groups so members can be added directly into ANY team section
  const sectionBuckets = teamSections.map((sec) => {
    const grp =
      (typeof sec.content?.memberGroup === 'string' && sec.content.memberGroup) ||
      sec.sectionKey;
    const explicitIds = Array.isArray(sec.content?.memberIds)
      ? (sec.content.memberIds as number[]).map(Number)
      : [];
    const matched =
      explicitIds.length > 0
        ? members.filter((m) => explicitIds.includes(m.id))
        : members.filter((m) => m.group === grp || m.group === sec.sectionKey);
    return {
      key: sec.sectionKey,
      title: sec.title || sec.sectionKey,
      subheading: sec.subheading || 'Team Section',
      groupValue: grp,
      members: matched,
    };
  });

  const assignedIdsSet = new Set(sectionBuckets.flatMap((b) => b.members.map((m) => m.id)));
  const unassignedMembers = members.filter((m) => !assignedIdsSet.has(m.id));

  const renderMemberCard = (m: CmsTeamMember) => (
    <div key={m.id} className="rounded-2xl bg-white border border-[#E2DCF3] overflow-hidden flex flex-col justify-between">
      <div>
        <div className="h-44 bg-[#F8F6FC] relative">
          {m.photo ? (
            <img src={m.photo} alt={m.name} className="w-full h-full object-cover object-top" />
          ) : (
            <div className="w-full h-full flex items-center justify-center font-display font-bold text-3xl text-white bg-gradient-to-br from-[#5A3B8C] to-[#8B7CC7]">
              {m.initials}
            </div>
          )}
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
            {m.isFeatured && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 inline-flex items-center gap-1">
                <Star className="w-3 h-3" /> Leadership
              </span>
            )}
            <StatusBadge status={m.status} />
          </div>
        </div>
        <div className="p-4">
          <div className="text-[11px] font-semibold text-[#433A63] mb-1">
            {m.group} · {m.department || 'MindLyft AI'}
          </div>
          <h3 className="font-display font-bold text-base text-[#171133]">{m.name}</h3>
          <div className="text-xs text-[#5A3B8C] mb-2">{m.role}</div>
          <p className="text-xs text-[#625985] line-clamp-2">{m.bio}</p>
        </div>
      </div>
      <div className="px-4 py-3 border-t border-[#E2DCF3] flex items-center justify-between">
        <span className="text-[11px] font-mono text-[#433A63]/55">Order #{m.displayOrder}</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openEdit(m)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#171133] bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white hover:text-white cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" /> Edit
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(m)}
            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-[#171133]">Team Members</h2>
          <p className="text-xs sm:text-sm text-[#625985]">
            Add or edit members directly inside any Team Page section below.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openNew('Team Members', 'team-engineering')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Team Member</span>
        </button>
      </div>

      {/* Grouped by Website Team Sections */}
      {sectionBuckets.map((bucket) => (
        <div
          key={bucket.key}
          className="rounded-2xl bg-white border border-[#DCD5F0] p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2DCF3]">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5A3B8C]">
                {bucket.subheading}
              </div>
              <h3 className="font-display font-bold text-lg text-[#171133]">
                {bucket.title} ({bucket.members.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => openNew(bucket.groupValue, bucket.key)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add to This Section</span>
            </button>
          </div>

          {bucket.members.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#625985] border border-dashed border-[#DCD5F0] rounded-xl">
              No members in this section yet. Click &ldquo;Add to This Section&rdquo; above.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {bucket.members.map(renderMemberCard)}
            </div>
          )}
        </div>
      ))}

      {unassignedMembers.length > 0 && (
        <div className="rounded-2xl bg-white border border-[#DCD5F0] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2DCF3]">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5A3B8C]">
                Other / Portfolio Leadership
              </div>
              <h3 className="font-display font-bold text-lg text-[#171133]">
                Additional Profiles ({unassignedMembers.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => openNew('Executive', '')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#433A63] bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white border border-[#DCD5F0] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Profile</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {unassignedMembers.map(renderMemberCard)}
          </div>
        </div>
      )}

      <EditWithPreview
        open={modalOpen}
        title={editing ? `Edit team member: ${editing.name}` : 'Add a team member'}
        subtitle="Fill in the details. The preview on the right updates as you type."
        onClose={() => setModalOpen(false)}
        previewPath="/team"
        collection="teamMembers"
        previewItem={
          modalOpen
            ? {
                ...buildPayload(),
                id: editing?.id ?? PREVIEW_NEW_ITEM_ID,
                initials: name
                  .split(/\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((w) => w[0]?.toUpperCase())
                  .join(''),
              }
            : null
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Full Name *</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Designation / Role *</label>
              <input type="text" required value={role} onChange={(e) => setRole(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Team Section / Group</label>
              <select
                value={group}
                onChange={(e) => {
                  const val = e.target.value;
                  setGroup(val);
                  const matched = teamSections.find(
                    (s) =>
                      s.content?.memberGroup === val ||
                      s.sectionKey === val
                  );
                  setSelectedSectionKey(matched ? matched.sectionKey : '');
                }}
                className={inputCls}
              >
                {teamSections.map((sec) => {
                  const grpVal =
                    (typeof sec.content?.memberGroup === 'string' && sec.content.memberGroup) ||
                    sec.sectionKey;
                  return (
                    <option key={sec.sectionKey} value={grpVal}>
                      {sec.title} ({grpVal})
                    </option>
                  );
                })}
                {!teamSections.some((s) => s.content?.memberGroup === 'Director') && (
                  <option value="Director">Director</option>
                )}
                {!teamSections.some((s) => s.content?.memberGroup === 'Team Members') && (
                  <option value="Team Members">Team Members</option>
                )}
                <option value="Executive">Executive</option>
                <option value="Honorary Chairman">Honorary Chairman</option>
                <option value="Advisor">Advisor</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Department</label>
              <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Location</label>
              <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Affiliation / Subtitle</label>
            <input type="text" value={affiliation} onChange={(e) => setAffiliation(e.target.value)} className={inputCls} />
          </div>
          <MediaUrlField label="Profile Photograph" value={photo} onChange={setPhoto} />
          <div>
            <label className={labelCls}>Professional Biography</label>
            <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className={inputCls} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Skills (separate with commas)</label>
              <input type="text" value={expertiseText} onChange={(e) => setExpertiseText(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Main responsibilities (one per line – press Enter between each)</label>
              <textarea rows={3} value={highlightsText} onChange={(e) => setHighlightsText(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>LinkedIn URL</label>
              <input type="text" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>GitHub URL</label>
              <input type="text" value={github} onChange={(e) => setGithub(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Website URL</label>
              <input type="text" value={website} onChange={(e) => setWebsite(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex items-center gap-2 text-xs text-[#433A63] cursor-pointer">
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
              <span>Feature as Leadership Member</span>
            </label>
            <div className="flex items-center gap-3">
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-3 py-1.5 rounded-lg bg-[#F8F6FC] border border-[#DCD5F0] text-xs text-[#171133]">
                <option value="published">Live – visitors can see it</option>
                <option value="draft">Draft – hidden from visitors</option>
                <option value="archived">Archived</option>
              </select>
              <input type="number" value={displayOrder} onChange={(e) => setDisplayOrder(Number(e.target.value))} className="w-20 px-2 py-1.5 rounded-lg bg-[#F8F6FC] border border-[#DCD5F0] text-xs text-[#171133]" />
            </div>
          </div>
          <div className="sticky bottom-0 -mx-5 sm:-mx-6 px-5 sm:px-6 py-3 bg-white border-t border-[#E2DCF3] flex justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-xs text-[#433A63] border border-[#DCD5F0] cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] cursor-pointer">Save Member</button>
          </div>
        </form>
      </EditWithPreview>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Team Member?"
        message={`Delete "${deleteTarget?.name}" from the team directory?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
