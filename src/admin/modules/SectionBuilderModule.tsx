import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  GripVertical,
  MoreHorizontal,
  Plus,
  Send,
  Sparkles,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { adminFetch } from '../adminApi';
import {
  AddSectionWizardModal,
  FRIENDLY_SECTION_TEMPLATES,
  buildDefaultContentForTemplate,
} from '../components/AddSectionWizardModal';
import {
  AdminModal,
  ConfirmDialog,
  MediaUrlField,
  StatusBadge,
  inputCls,
  labelCls,
} from '../components/AdminUi';
import type { CmsPage, CmsSection, CmsTeamMember, SectionType } from '../../types/cms';

export const SECTION_TEMPLATES = FRIENDLY_SECTION_TEMPLATES;

/** Built-in blocks whose visible text is managed somewhere else in the admin. */
const SOURCE_NOTES: Record<string, string> = {
  'rd-hero':
    'This banner is a slideshow of your research labs. The big title and text on each slide come from "Research" in the menu – edit a lab there to change its slide. The fields below are not shown on this banner.',
  'home-trusted-partners':
    'The client names and logos that scroll in this strip come from "Our Work" in the menu. The heading, small label and description below are shown above the strip.',
  'home-future-capabilities':
    'Each capability card on the website uses the title and short summary you enter here, in the same order. This block is part of the animated opening of the homepage, so it always stays at the top together with the main banner and the About block.',
  'home-hero':
    'The main banner, the capability cards and the About block form one animated opening, so they always stay at the top of the homepage. The rest of the homepage follows the order you set.',
  'home-about-purpose':
    'This block is part of the animated opening of the homepage, so it always stays at the top together with the main banner and the capability cards.',
};

export function SectionBuilderModule({
  initialPageId,
  embeddedPageId,
  openAddTrigger = 0,
  isSuperAdmin,
  onOpenVisualEditor,
  onSectionsChanged,
  onCmsMutated,
  notify,
}: {
  initialPageId?: number | null;
  embeddedPageId?: number | null;
  openAddTrigger?: number;
  isSuperAdmin: boolean;
  onOpenVisualEditor?: (slug: string) => void;
  onSectionsChanged?: () => void;
  onCmsMutated: () => Promise<void>;
  notify: (type: 'success' | 'error' | 'info', text: string) => void;
}) {
  const isEmbedded = typeof embeddedPageId === 'number';
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [selectedPageId, setSelectedPageId] = useState<number | null>(
    embeddedPageId ?? initialPageId ?? null
  );
  const [sections, setSections] = useState<CmsSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  // Add Section Modal
  const [addOpen, setAddOpen] = useState(false);
  const [addingSection, setAddingSection] = useState(false);

  // Edit Section Modal
  const [editing, setEditing] = useState<CmsSection | null>(null);
  const [edTitle, setEdTitle] = useState('');
  const [edSubheading, setEdSubheading] = useState('');
  const [edDescription, setEdDescription] = useState('');
  const [edHighlight, setEdHighlight] = useState('');
  const [edPrimaryBtnText, setEdPrimaryBtnText] = useState('');
  const [edPrimaryBtnLink, setEdPrimaryBtnLink] = useState('');
  const [edSecondaryBtnText, setEdSecondaryBtnText] = useState('');
  const [edSecondaryBtnLink, setEdSecondaryBtnLink] = useState('');
  const [edImage, setEdImage] = useState('');
  const [edVideoUrl, setEdVideoUrl] = useState('');
  const [edAlignment, setEdAlignment] = useState('left');
  const [edBgType, setEdBgType] = useState('default');
  const [edBgColor, setEdBgColor] = useState('#080B1A');
  const [edBgGradient, setEdBgGradient] = useState('');
  const [edBgImage, setEdBgImage] = useState('');
  const [edVisible, setEdVisible] = useState(true);
  const [edDesktopVisible, setEdDesktopVisible] = useState(true);
  const [edMobileVisible, setEdMobileVisible] = useState(true);
  const [edMemberGroup, setEdMemberGroup] = useState('');
  const [edCustomHtml, setEdCustomHtml] = useState('');
  const [edExtraJson, setEdExtraJson] = useState('{}');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<CmsSection | null>(null);
  const [openMenuSecId, setOpenMenuSecId] = useState<number | null>(null);
  const [editorTab, setEditorTab] = useState<'content' | 'media' | 'style'>('content');
  const [showAdvancedData, setShowAdvancedData] = useState(false);
  const [teamMembers, setTeamMembers] = useState<CmsTeamMember[]>([]);

  // Direct "Add / Assign Team Member to Section" modal
  const [memberModalSec, setMemberModalSec] = useState<CmsSection | null>(null);
  const [assignedIds, setAssignedIds] = useState<number[]>([]);
  const [newMemName, setNewMemName] = useState('');
  const [newMemRole, setNewMemRole] = useState('');
  const [newMemDept, setNewMemDept] = useState('Engineering');
  const [newMemLocation, setNewMemLocation] = useState('Pune, India');
  const [newMemPhoto, setNewMemPhoto] = useState('');
  const [newMemBio, setNewMemBio] = useState('');
  const [newMemExpertise, setNewMemExpertise] = useState('');
  const [savingMember, setSavingMember] = useState(false);

  const loadTeamMembers = useCallback(async () => {
    try {
      const res = await adminFetch<{ teamMembers: CmsTeamMember[] }>('/api/admin/team');
      setTeamMembers(res.teamMembers);
    } catch {
      // Ignore if admin lacks team view permission
    }
  }, []);

  const loadPages = useCallback(async () => {
    const data = await adminFetch<{ pages: CmsPage[] }>('/api/admin/pages');
    setPages(data.pages);
    setSelectedPageId((prev) => {
      if (initialPageId && data.pages.some((p) => p.id === initialPageId)) return initialPageId;
      if (prev && data.pages.some((p) => p.id === prev)) return prev;
      return data.pages[0]?.id ?? null;
    });
  }, [initialPageId]);

  const loadSections = useCallback(async (pageId: number) => {
    setLoading(true);
    try {
      const data = await adminFetch<{ sections: CmsSection[] }>(
        `/api/admin/pages/${pageId}/sections`
      );
      setSections(data.sections);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load sections.');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadPages();
    loadTeamMembers();
  }, [loadPages, loadTeamMembers]);

  const openTeamMemberModal = (sec: CmsSection) => {
    const c = sec.content || {};
    const groupFilter = typeof c.memberGroup === 'string' ? c.memberGroup : '';
    const existingIds = Array.isArray(c.memberIds)
      ? (c.memberIds as number[]).map(Number)
      : teamMembers
          .filter((m) => (groupFilter ? m.group === groupFilter : m.group === sec.sectionKey))
          .map((m) => m.id);
    setMemberModalSec(sec);
    setAssignedIds(existingIds);
    setNewMemName('');
    setNewMemRole('');
    setNewMemDept('Engineering');
    setNewMemLocation('Pune, India');
    setNewMemPhoto('');
    setNewMemBio('');
    setNewMemExpertise('');
  };

  const handleSaveAssignedMembers = async (idsToSave: number[] = assignedIds) => {
    if (!memberModalSec || !selectedPageId) return;
    setSavingMember(true);
    try {
      await adminFetch(`/api/admin/sections/${memberModalSec.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: memberModalSec.title,
          subheading: memberModalSec.subheading,
          description: memberModalSec.description,
          content: {
            ...(memberModalSec.content || {}),
            memberIds: idsToSave,
          },
          isVisible: memberModalSec.isVisible,
          desktopVisible: memberModalSec.desktopVisible,
          mobileVisible: memberModalSec.mobileVisible,
          publishNow: true,
        }),
      });
      await loadSections(selectedPageId);
      await onCmsMutated();
      notify('success', `Updated members in "${memberModalSec.title}"!`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update section members.');
    } finally {
      setSavingMember(false);
    }
  };

  const handleCreateAndAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberModalSec || !selectedPageId) return;
    setSavingMember(true);
    try {
      const targetGroup =
        (typeof memberModalSec.content?.memberGroup === 'string' &&
          memberModalSec.content.memberGroup) ||
        memberModalSec.sectionKey;

      const created = await adminFetch<{ id: number; member?: CmsTeamMember }>('/api/admin/team', {
        method: 'POST',
        body: JSON.stringify({
          name: newMemName,
          role: newMemRole,
          group: targetGroup,
          department: newMemDept,
          affiliation: `${memberModalSec.title} · MindLyft AI`,
          location: newMemLocation,
          photo: newMemPhoto,
          bio: newMemBio,
          expertise: newMemExpertise
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          focusHighlights: [],
          socials: {},
          isFeatured: targetGroup === 'Director',
          status: 'published',
          displayOrder: teamMembers.length + 1,
        }),
      });

      const createdId = Number(created.id || created.member?.id || 0);
      const nextIds =
        createdId > 0 && !assignedIds.includes(createdId)
          ? [...assignedIds, createdId]
          : assignedIds;

      setAssignedIds(nextIds);
      // Link explicitly if section uses memberIds or is a custom section
      const usesExplicitIds =
        Array.isArray(memberModalSec.content?.memberIds) ||
        !['team-leadership', 'team-engineering'].includes(memberModalSec.sectionKey);
      if (usesExplicitIds && createdId > 0) {
        await handleSaveAssignedMembers(nextIds);
      } else {
        await loadSections(selectedPageId);
        await onCmsMutated();
      }

      await loadTeamMembers();
      setNewMemName('');
      setNewMemRole('');
      setNewMemPhoto('');
      setNewMemBio('');
      setNewMemExpertise('');
      notify('success', `Added "${newMemName}" to "${memberModalSec.title}"!`);
      setMemberModalSec(null);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to add member.');
    } finally {
      setSavingMember(false);
    }
  };

  useEffect(() => {
    if (typeof embeddedPageId === 'number') {
      setSelectedPageId(embeddedPageId);
    }
  }, [embeddedPageId]);

  useEffect(() => {
    if (selectedPageId) loadSections(selectedPageId);
  }, [selectedPageId, loadSections]);

  useEffect(() => {
    if (openAddTrigger > 0) {
      setAddOpen(true);
    }
  }, [openAddTrigger]);

  const selectedPage = pages.find((p) => p.id === selectedPageId) || null;

  const openEditor = (sec: CmsSection) => {
    setEditorTab('content');
    const c = sec.content || {};
    setEditing(sec);
    setEdTitle(sec.title);
    setEdSubheading(sec.subheading);
    setEdDescription(sec.description);
    setEdHighlight(typeof c.highlightText === 'string' ? c.highlightText : '');
    setEdPrimaryBtnText(typeof c.primaryButtonText === 'string' ? c.primaryButtonText : '');
    setEdPrimaryBtnLink(typeof c.primaryButtonLink === 'string' ? c.primaryButtonLink : '');
    setEdSecondaryBtnText(typeof c.secondaryButtonText === 'string' ? c.secondaryButtonText : '');
    setEdSecondaryBtnLink(typeof c.secondaryButtonLink === 'string' ? c.secondaryButtonLink : '');
    setEdImage(typeof c.image === 'string' ? c.image : '');
    setEdVideoUrl(typeof c.videoUrl === 'string' ? c.videoUrl : '');
    setEdAlignment(typeof c.alignment === 'string' ? c.alignment : 'left');
    setEdBgType(typeof c.bgType === 'string' ? c.bgType : 'default');
    setEdBgColor(typeof c.bgColor === 'string' ? c.bgColor : '#080B1A');
    setEdBgGradient(typeof c.bgGradient === 'string' ? c.bgGradient : '');
    setEdBgImage(typeof c.bgImage === 'string' ? c.bgImage : '');
    setEdVisible(sec.isVisible);
    setEdDesktopVisible(sec.desktopVisible);
    setEdMobileVisible(sec.mobileVisible);
    setEdMemberGroup(typeof c.memberGroup === 'string' ? c.memberGroup : '');
    setEdCustomHtml(typeof c.customHtml === 'string' ? c.customHtml : '');

    // Preserve structured keys (metrics, reviews, faqs, slides, capabilities, items, images, legalSections, etc.)
    const rest: Record<string, unknown> = { ...c };
    [
      'highlightText',
      'primaryButtonText',
      'primaryButtonLink',
      'secondaryButtonText',
      'secondaryButtonLink',
      'image',
      'videoUrl',
      'alignment',
      'bgType',
      'bgColor',
      'bgGradient',
      'bgImage',
      'memberGroup',
      'customHtml',
    ].forEach((k) => delete rest[k]);
    setEdExtraJson(JSON.stringify(rest, null, 2));
  };

  const handleSaveSection = async (publishNow: boolean) => {
    if (!editing || !selectedPageId) return;
    let parsedExtra: Record<string, unknown> = {};
    try {
      parsedExtra = edExtraJson.trim() ? JSON.parse(edExtraJson) : {};
    } catch {
      notify('error', 'Structured JSON data is invalid. Please check syntax.');
      return;
    }

    setSaving(true);
    try {
      const mergedContent: Record<string, unknown> = {
        ...parsedExtra,
        highlightText: edHighlight,
        primaryButtonText: edPrimaryBtnText,
        primaryButtonLink: edPrimaryBtnLink,
        secondaryButtonText: edSecondaryBtnText,
        secondaryButtonLink: edSecondaryBtnLink,
        image: edImage,
        videoUrl: edVideoUrl,
        alignment: edAlignment,
        bgType: edBgType,
        bgColor: edBgColor,
        bgGradient: edBgGradient,
        bgImage: edBgImage,
        ...(edMemberGroup ? { memberGroup: edMemberGroup } : {}),
        ...(editing.sectionType === 'custom_html' ? { customHtml: edCustomHtml } : {}),
      };

      await adminFetch(`/api/admin/sections/${editing.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: edTitle,
          subheading: edSubheading,
          description: edDescription,
          content: mergedContent,
          isVisible: edVisible,
          desktopVisible: edDesktopVisible,
          mobileVisible: edMobileVisible,
          publishNow,
        }),
      });

      notify(
        'success',
        publishNow
          ? 'Section updated and published live!'
          : 'Section saved as Draft. Click Publish Page or Preview.'
      );
      setEditing(null);
      await loadSections(selectedPageId);
      await onCmsMutated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save section.');
    } finally {
      setSaving(false);
    }
  };

  const handleWizardCreateSection = async (payload: {
    pageId: number;
    sectionType: SectionType;
    title: string;
    subheading: string;
    description: string;
    primaryButtonText: string;
    publishNow: boolean;
  }) => {
    setAddingSection(true);
    try {
      const content = buildDefaultContentForTemplate(payload.sectionType, payload.primaryButtonText);
      const res = await adminFetch<{ section: CmsSection }>(
        `/api/admin/pages/${payload.pageId}/sections`,
        {
          method: 'POST',
          body: JSON.stringify({
            sectionType: payload.sectionType,
            title: payload.title,
            subheading: payload.subheading,
            description: payload.description,
            content,
            isVisible: true,
            desktopVisible: true,
            mobileVisible: true,
            publishNow: payload.publishNow,
          }),
        }
      );
      setAddOpen(false);
      await loadSections(payload.pageId);
      onSectionsChanged?.();
      await onCmsMutated();
      openEditor(res.section);
      notify(
        'success',
        payload.publishNow
          ? 'New section added and published live!'
          : 'New section saved as Draft. Preview or Publish when ready.'
      );
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to add section.');
    } finally {
      setAddingSection(false);
    }
  };

  const toggleVisibility = async (sec: CmsSection) => {
    if (!selectedPageId) return;
    try {
      await adminFetch(`/api/admin/sections/${sec.id}`, {
        method: 'PUT',
        body: JSON.stringify({ isVisible: !sec.isVisible }),
      });
      await loadSections(selectedPageId);
      notify('info', sec.isVisible ? 'Section hidden (Draft).' : 'Section visible (Draft).');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to toggle visibility.');
    }
  };

  const handleDuplicate = async (sec: CmsSection) => {
    if (!selectedPageId) return;
    try {
      await adminFetch(`/api/admin/sections/${sec.id}/duplicate`, { method: 'POST' });
      await loadSections(selectedPageId);
      onSectionsChanged?.();
      notify('success', `Duplicated "${sec.title || sec.sectionKey}".`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to duplicate.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || !selectedPageId) return;
    try {
      await adminFetch(`/api/admin/sections/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      await loadSections(selectedPageId);
      onSectionsChanged?.();
      notify('success', 'Section deleted.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete section.');
    }
  };

  const commitOrder = async (nextList: CmsSection[]) => {
    if (!selectedPageId) return;
    setSections(nextList);
    try {
      await adminFetch(`/api/admin/pages/${selectedPageId}/sections/reorder`, {
        method: 'PUT',
        body: JSON.stringify({ orderedIds: nextList.map((s) => s.id) }),
      });
      notify('info', 'Section order updated (Draft). Click Publish Page to push live.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Reorder failed.');
    }
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    commitOrder(copy);
  };

  const handleDrop = (dropIdx: number) => {
    if (dragIdx === null || dragIdx === dropIdx) return;
    const copy = [...sections];
    const [moved] = copy.splice(dragIdx, 1);
    copy.splice(dropIdx, 0, moved);
    setDragIdx(null);
    commitOrder(copy);
  };

  const publishCurrentPage = async () => {
    if (!selectedPageId) return;
    try {
      await adminFetch(`/api/admin/pages/${selectedPageId}/publish`, { method: 'POST' });
      await loadSections(selectedPageId);
      await onCmsMutated();
      notify('success', `Published "${selectedPage?.title}" and all its sections live!`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Publish failed.');
    }
  };

  const previewCurrentPage = () => {
    if (!selectedPage) return;
    const target = `${selectedPage.slug}${selectedPage.slug.includes('?') ? '&' : '?'}cmsPreview=1`;
    window.open(target, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-4">
      {isEmbedded ? (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div>
            <h3 className="font-display font-bold text-base text-[#171133]">
              Page Sections ({sections.length})
            </h3>
            <p className="text-xs text-[#625985]">
              Shown top to bottom on this page. Click Edit Content on any block or add a new section.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Section</span>
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-extrabold text-2xl text-[#171133]">Page Blocks</h2>
              <p className="text-xs sm:text-sm text-[#625985]">
                Choose a page below to view, edit, hide, reorder, or add new sections — then Preview or Publish.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {selectedPage && (
                <>
                  {onOpenVisualEditor && (
                    <button
                      type="button"
                      onClick={() => onOpenVisualEditor(selectedPage.slug)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#433A63] bg-[#F2EEF9] border border-[#C7B8EA] hover:bg-[#5A3B8C] hover:text-white transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Edit Visually</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={previewCurrentPage}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#433A63] bg-white border border-[#DCD5F0] hover:border-[#7C63BA] cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>
                  <button
                    type="button"
                    onClick={publishCurrentPage}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Publish Changes</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 shadow-md shadow-[#5A3B8C]/15 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Section</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#DCD5F0] p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-1 min-w-[240px]">
                <label className="text-xs font-bold text-[#171133] whitespace-nowrap">
                  1. Choose Page:
                </label>
                <select
                  value={selectedPageId ?? ''}
                  onChange={(e) => setSelectedPageId(Number(e.target.value))}
                  className="flex-1 max-w-md px-3.5 py-2 rounded-xl bg-[#F8F6FC] border border-[#DCD5F0] text-sm font-semibold text-[#171133] focus:outline-none focus:border-[#7C63BA]"
                >
                  {pages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.slug})
                    </option>
                  ))}
                </select>
              </div>
              <div className="text-xs text-[#625985]">
                <strong>2.</strong> Click <strong>Edit Content</strong> on any block &nbsp;·&nbsp; <strong>3.</strong> Click <strong>Publish Changes</strong>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Section List */}
      {loading ? (
        <div className="py-12 text-center text-xs text-[#625985]">Loading sections...</div>
      ) : (
        <div className="space-y-3">
          {sections.map((sec, idx) => {
            const friendlyType =
              SECTION_TEMPLATES.find((t) => t.type === sec.sectionType)?.label ||
              sec.sectionType.replace(/_/g, ' ');
            const displayStatus =
              sec.status === 'published' && !sec.hasUnpublishedChanges
                ? 'Live'
                : sec.hasUnpublishedChanges
                  ? 'Draft'
                  : sec.status;
            return (
              <div
                key={sec.id}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(idx)}
                className={`rounded-2xl bg-white border p-4 flex flex-wrap items-center justify-between gap-4 transition-all ${
                  openMenuSecId === sec.id ? 'relative z-30' : ''
                } ${
                  dragIdx === idx
                    ? 'border-[#7C63BA] opacity-60'
                    : 'border-[#DCD5F0] hover:border-[#C7B8EA]'
                } ${!sec.isVisible ? 'opacity-70' : ''}`}
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <span
                    title="Drag to change order on page"
                    className="p-1.5 rounded-lg bg-[#F2EEF9] text-[#433A63] cursor-grab active:cursor-grabbing shrink-0"
                  >
                    <GripVertical className="w-4 h-4" />
                  </span>
                  <div className="w-8 h-8 rounded-xl bg-[#EAE3F9] border border-[#C7B8EA] flex items-center justify-center font-mono text-xs font-bold text-[#5A3B8C] shrink-0">
                    {idx + 1}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-display font-bold text-sm sm:text-base text-[#171133] truncate">
                        {sec.title || sec.sectionKey}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-[#F2EEF9] text-[#433A63] border border-[#DCD5F0]">
                        {friendlyType}
                      </span>
                      <StatusBadge status={displayStatus} />
                      {!sec.isVisible && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#F2EEF9] text-[#625985]">
                          Hidden from visitors
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#625985] truncate mt-0.5">
                      {sec.subheading ? `${sec.subheading} — ` : ''}
                      {sec.description || 'Click Edit Content to update this section.'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <div className="inline-flex items-center rounded-lg border border-[#DCD5F0] bg-[#F8F6FC] p-0.5">
                    <button
                      type="button"
                      onClick={() => moveSection(idx, -1)}
                      disabled={idx === 0}
                      title="Move Section Up"
                      className="p-1.5 rounded text-[#433A63] hover:text-[#171133] hover:bg-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, 1)}
                      disabled={idx === sections.length - 1}
                      title="Move Section Down"
                      className="p-1.5 rounded text-[#433A63] hover:text-[#171133] hover:bg-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleVisibility(sec)}
                    title={sec.isVisible ? 'Click to hide this section' : 'Click to show this section'}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                      sec.isVisible
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-[#F2EEF9] text-[#625985] border-[#DCD5F0] hover:text-[#171133]'
                    }`}
                  >
                    {sec.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>{sec.isVisible ? 'Visible' : 'Hidden'}</span>
                  </button>

                  {sec.sectionType === 'team_grid' && (
                    <button
                      type="button"
                      onClick={() => openTeamMemberModal(sec)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#433A63] bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white border border-[#C7B8EA] cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Add Member</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openEditor(sec)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 shadow-sm cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Content</span>
                  </button>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuSecId((cur) => (cur === sec.id ? null : sec.id))
                      }
                      title="More Section Options"
                      className="p-1.5 rounded-lg text-[#433A63] hover:text-[#171133] bg-[#F8F6FC] border border-[#DCD5F0] hover:border-[#7C63BA] cursor-pointer"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>

                    {openMenuSecId === sec.id && (
                      <div className="absolute right-0 top-full mt-1.5 z-40 w-44 rounded-xl bg-white border border-[#DCD5F0] shadow-xl p-1.5 text-left">
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuSecId(null);
                            handleDuplicate(sec);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-[#433A63] hover:bg-[#F2EEF9] hover:text-[#171133] cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5 text-[#5A3B8C]" />
                          <span>Duplicate Section</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuSecId(null);
                            setDeleteTarget(sec);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete Section</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {sections.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#DCD5F0] p-10 text-center text-xs text-[#625985]">
              This page has no sections yet. Click &ldquo;Add New Section&rdquo; to build it.
            </div>
          )}
        </div>
      )}

      {/* 2-Step Visual Add Section Wizard */}
      <AddSectionWizardModal
        open={addOpen}
        pages={pages}
        initialPageId={selectedPageId}
        isSuperAdmin={isSuperAdmin}
        submitting={addingSection}
        onClose={() => setAddOpen(false)}
        onCreate={handleWizardCreateSection}
      />

      {/* Edit Section Tabbed Modal */}
      <AdminModal
        open={Boolean(editing)}
        title={`Edit Section: ${editing?.title || editing?.sectionKey || ''}`}
        subtitle={`Type: ${editing?.sectionType || ''} · Choose a tab below, Save Draft to preview, or Publish Live.`}
        onClose={() => setEditing(null)}
        maxWidth="max-w-3xl"
      >
        {editing && (
          <div className="space-y-5">
            {/* Simple 3-tab bar */}
            <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#F8F6FC] border border-[#DCD5F0]">
              {(
                [
                  { id: 'content', label: '1. Text & Headlines' },
                  { id: 'media', label: '2. Buttons & Images' },
                  { id: 'style', label: '3. Design & Visibility' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setEditorTab(tab.id)}
                  className={`flex-1 min-w-[120px] px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    editorTab === tab.id
                      ? 'bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] text-white shadow-sm'
                      : 'text-[#625985] hover:text-[#171133] hover:bg-[#F2EEF9]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {SOURCE_NOTES[editing.sectionKey.replace(/-copy-\d+$/, '')] ? (
              <div className="rounded-xl border border-[#E8C77A] bg-[#FFF8E6] px-4 py-3 text-sm text-[#5C4410] leading-relaxed">
                <strong>Good to know:</strong> {SOURCE_NOTES[editing.sectionKey.replace(/-copy-\d+$/, '')]}
              </div>
            ) : null}

            {editorTab === 'content' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Section Heading</label>
                    <input
                      type="text"
                      value={edTitle}
                      onChange={(e) => setEdTitle(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Highlighted Title Accent (Optional)</label>
                    <input
                      type="text"
                      value={edHighlight}
                      onChange={(e) => setEdHighlight(e.target.value)}
                      placeholder="Gradient highlight phrase"
                      className={inputCls}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Small text above the headline</label>
                  <input
                    type="text"
                    value={edSubheading}
                    onChange={(e) => setEdSubheading(e.target.value)}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Description</label>
                  <textarea
                    rows={4}
                    value={edDescription}
                    onChange={(e) => setEdDescription(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
            )}

            {editorTab === 'media' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#F8F6FC] border border-[#DCD5F0]">
                  <div>
                    <label className={labelCls}>Primary Button Text</label>
                    <input
                      type="text"
                      value={edPrimaryBtnText}
                      onChange={(e) => setEdPrimaryBtnText(e.target.value)}
                      placeholder="e.g. Meet Leadership & Team"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Main button goes to</label>
                    <input
                      type="text"
                      value={edPrimaryBtnLink}
                      onChange={(e) => setEdPrimaryBtnLink(e.target.value)}
                      placeholder="/portfolio or collab:Start a Project"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Secondary Button Text</label>
                    <input
                      type="text"
                      value={edSecondaryBtnText}
                      onChange={(e) => setEdSecondaryBtnText(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Secondary Button Link</label>
                    <input
                      type="text"
                      value={edSecondaryBtnLink}
                      onChange={(e) => setEdSecondaryBtnLink(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <MediaUrlField label="Section Image" value={edImage} onChange={setEdImage} filterType="image" />
                  <MediaUrlField
                    label="Section Video URL"
                    value={edVideoUrl}
                    onChange={setEdVideoUrl}
                    filterType="video"
                  />
                </div>
              </div>
            )}

            {editorTab === 'style' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Text Alignment</label>
                    <select
                      value={edAlignment}
                      onChange={(e) => setEdAlignment(e.target.value)}
                      className={inputCls}
                    >
                      <option value="left">Left</option>
                      <option value="center">Center</option>
                      <option value="right">Right</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Background Mode</label>
                    <select
                      value={edBgType}
                      onChange={(e) => setEdBgType(e.target.value)}
                      className={inputCls}
                    >
                      <option value="default">Preserve Theme Default</option>
                      <option value="color">Solid Color</option>
                      <option value="gradient">Custom CSS Gradient</option>
                      <option value="image">Background Image</option>
                    </select>
                  </div>
                </div>

                {edBgType === 'color' && (
                  <div>
                    <label className={labelCls}>Background Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={edBgColor}
                        onChange={(e) => setEdBgColor(e.target.value)}
                        className="h-9 w-12 rounded bg-transparent border border-[#DCD5F0] cursor-pointer"
                      />
                      <input
                        type="text"
                        value={edBgColor}
                        onChange={(e) => setEdBgColor(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                  </div>
                )}
                {edBgType === 'gradient' && (
                  <div>
                    <label className={labelCls}>CSS Gradient</label>
                    <input
                      type="text"
                      value={edBgGradient}
                      onChange={(e) => setEdBgGradient(e.target.value)}
                      placeholder="linear-gradient(155deg, #2A1E4D 0%, #0E0B1D 100%)"
                      className={inputCls}
                    />
                  </div>
                )}
                {edBgType === 'image' && (
                  <MediaUrlField
                    label="Background Image"
                    value={edBgImage}
                    onChange={setEdBgImage}
                    filterType="image"
                  />
                )}

                <div className="p-4 rounded-xl bg-[#F8F6FC] border border-[#DCD5F0] flex flex-wrap gap-6">
                  <label className="inline-flex items-center gap-2 text-xs text-[#433A63] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={edVisible}
                      onChange={(e) => setEdVisible(e.target.checked)}
                    />
                    <span>Show Section on Website</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs text-[#433A63] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={edDesktopVisible}
                      onChange={(e) => setEdDesktopVisible(e.target.checked)}
                    />
                    <span>Show on Desktop</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs text-[#433A63] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={edMobileVisible}
                      onChange={(e) => setEdMobileVisible(e.target.checked)}
                    />
                    <span>Show on Mobile</span>
                  </label>
                </div>

                {editing.sectionType === 'team_grid' && (
                  <div>
                    <label className={labelCls}>Team Group Filter (e.g. Director, Team Members, Executive)</label>
                    <input
                      type="text"
                      value={edMemberGroup}
                      onChange={(e) => setEdMemberGroup(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                )}

                {editing.sectionType === 'custom_html' && isSuperAdmin && (
                  <div>
                    <label className={labelCls}>Custom HTML / Embed Code (Super Admin Only)</label>
                    <textarea
                      rows={5}
                      value={edCustomHtml}
                      onChange={(e) => setEdCustomHtml(e.target.value)}
                      className={`${inputCls} font-mono`}
                    />
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAdvancedData((v) => !v)}
                    className="text-xs font-semibold text-[#5A3B8C] hover:underline cursor-pointer"
                  >
                    {showAdvancedData ? 'Hide Advanced Developer JSON' : 'Show Advanced Developer JSON (Optional)'}
                  </button>
                  {showAdvancedData && (
                    <div className="mt-2">
                      <label className={labelCls}>
                        Structured Section Data (Items, Metrics, FAQs, Testimonials, Slides JSON)
                      </label>
                      <textarea
                        rows={7}
                        value={edExtraJson}
                        onChange={(e) => setEdExtraJson(e.target.value)}
                        className={`${inputCls} font-mono text-[11px]`}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-[#E2DCF3] flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl text-xs text-[#433A63] border border-[#DCD5F0] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveSection(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[#433A63] bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white hover:text-white border border-[#DCD5F0] cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Draft'}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveSection(true)}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Save &amp; Publish</span>
              </button>
            </div>
          </div>
        )}
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Section?"
        message={`Are you sure you want to delete "${deleteTarget?.title || deleteTarget?.sectionKey}"? You can still restore an earlier page revision if needed.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Add / Assign Team Member directly inside any team_grid section */}
      <AdminModal
        open={Boolean(memberModalSec)}
        title={`Section Members: ${memberModalSec?.title || ''}`}
        subtitle="Add a new team member straight into this section, or pick existing team members."
        onClose={() => setMemberModalSec(null)}
        maxWidth="max-w-2xl"
      >
        {memberModalSec && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreateAndAddMember}
              className="p-4 rounded-xl bg-[#F8F6FC] border border-[#DCD5F0] space-y-3"
            >
              <div className="text-xs font-bold text-[#171133] flex items-center gap-1.5">
                <UserPlus className="w-4 h-4 text-[#5A3B8C]" />
                <span>Add New Member to &ldquo;{memberModalSec.title}&rdquo;</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Full Name *</label>
                  <input
                    type="text"
                    required
                    value={newMemName}
                    onChange={(e) => setNewMemName(e.target.value)}
                    placeholder="e.g. Dr. Ananya Sharma"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Role / Designation *</label>
                  <input
                    type="text"
                    required
                    value={newMemRole}
                    onChange={(e) => setNewMemRole(e.target.value)}
                    placeholder="e.g. Principal AI Architect"
                    className={inputCls}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Department</label>
                  <input
                    type="text"
                    value={newMemDept}
                    onChange={(e) => setNewMemDept(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Location</label>
                  <input
                    type="text"
                    value={newMemLocation}
                    onChange={(e) => setNewMemLocation(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
              <MediaUrlField
                label="Profile Photograph"
                value={newMemPhoto}
                onChange={setNewMemPhoto}
              />
              <div>
                <label className={labelCls}>Skills (separate with commas)</label>
                <input
                  type="text"
                  value={newMemExpertise}
                  onChange={(e) => setNewMemExpertise(e.target.value)}
                  placeholder="LLMs, Robotics, Computer Vision"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Biography</label>
                <textarea
                  rows={2}
                  value={newMemBio}
                  onChange={(e) => setNewMemBio(e.target.value)}
                  placeholder="Short bio..."
                  className={inputCls}
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingMember}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{savingMember ? 'Adding...' : 'Add & Publish Member'}</span>
                </button>
              </div>
            </form>

            {teamMembers.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-[#433A63]">
                    Or Select Existing Members for This Section
                  </div>
                  <button
                    type="button"
                    disabled={savingMember}
                    onClick={() => handleSaveAssignedMembers(assignedIds)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#171133] bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white border border-[#C7B8EA] cursor-pointer"
                  >
                    Save Selection ({assignedIds.length})
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                  {teamMembers.map((m) => {
                    const checked = assignedIds.includes(m.id);
                    return (
                      <label
                        key={m.id}
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                          checked
                            ? 'bg-[#EAE3F9] border-[#7C63BA] text-[#171133]'
                            : 'bg-[#F8F6FC] border-[#DCD5F0] text-[#433A63]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            setAssignedIds((prev) =>
                              e.target.checked
                                ? [...prev, m.id]
                                : prev.filter((id) => id !== m.id)
                            );
                          }}
                        />
                        <div className="min-w-0">
                          <div className="font-semibold truncate">{m.name}</div>
                          <div className="text-[10px] text-[#625985] truncate">
                            {m.role} · {m.group}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </AdminModal>
    </div>
  );
}
