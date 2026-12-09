import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  History,
  Image as ImageIcon,
  Layers,
  Monitor,
  MousePointerClick,
  X,
  MoreHorizontal,
  Loader2,
  CheckCircle2,
  Palette,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Search,
  Send,
  Sliders,
  Smartphone,
  Tablet,
  Trash2,
  Type,
  Undo2,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { adminFetch } from '../adminApi';
import {
  AddSectionWizardModal,
  buildDefaultContentForTemplate,
} from '../components/AddSectionWizardModal';
import { AdminModal, ConfirmDialog } from '../components/AdminUi';
import { GlobalDesignPanel } from '../components/GlobalDesignPanel';
import { VisualDesignPanel } from '../components/VisualDesignPanel';
import { VisualTypographyPanel } from '../components/VisualTypographyPanel';
import type { CmsPage, CmsSection, SectionType } from '../../types/cms';
import { getAllDetailRoutes } from '../../utils/siteRoutes';
import {
  DEFAULT_GLOBAL_DESIGN,
  type GlobalDesignSettings,
  type VisualElementPayload,
  type VisualElementRecord,
  type VisualNavigatorNode,
} from '../../types/visual';

interface SelectedCanvasElement {
  elementId: string;
  pageSlug: string;
  elementType: VisualNavigatorNode['elementType'];
  label: string;
  currentText: string;
  currentHtml: string;
  isRichHtml: boolean;
  currentSrc: string;
  currentAlt: string;
  currentHref: string;
  openInNewTab: boolean;
  data: VisualElementPayload;
  computed?: Record<string, string>;
}

interface VisualRevisionItem {
  id: number;
  pageSlug: string;
  versionNumber: number;
  action: string;
  createdByName: string;
  createdAt: string;
}

export function VisualEditorModule({
  initialSlug = '/',
  isSuperAdmin = false,
  onBackToAdmin,
  onCmsMutated,
  notify,
}: {
  initialSlug?: string;
  isSuperAdmin?: boolean;
  onBackToAdmin?: () => void;
  onCmsMutated: () => Promise<void>;
  notify: (type: 'success' | 'error' | 'info', text: string) => void;
}) {
  const { cms } = useCms();
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [pageSlug, setPageSlug] = useState<string>(initialSlug || '/');
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [showNavigator, setShowNavigator] = useState(false);
  const [rightTab, setRightTab] = useState<'typography' | 'design' | 'media' | 'global'>(
    'typography'
  );

  // Saved + live draft elements
  const [elements, setElements] = useState<VisualElementRecord[]>([]);
  const [dirtyMap, setDirtyMap] = useState<Record<string, VisualElementRecord>>({});
  const [globalDesign, setGlobalDesign] = useState<GlobalDesignSettings>(DEFAULT_GLOBAL_DESIGN);
  const [globalDesignDirty, setGlobalDesignDirty] = useState(false);

  // Undo / Redo history of elements arrays
  const [history, setHistory] = useState<VisualElementRecord[][]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);

  // Navigator & Selection state
  const [navTree, setNavTree] = useState<VisualNavigatorNode[]>([]);
  const [navSearch, setNavSearch] = useState('');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const [dragNavId, setDragNavId] = useState<string | null>(null);

  const [selected, setSelected] = useState<SelectedCanvasElement | null>(null);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    elementId: string;
    pageSlug: string;
    label: string;
  } | null>(null);

  const [revModalOpen, setRevModalOpen] = useState(false);
  const [revisions, setRevisions] = useState<VisualRevisionItem[]>([]);

  // Add New Section directly from Visual Editor
  const [addSectionOpen, setAddSectionOpen] = useState(false);
  const [addTargetPageId, setAddTargetPageId] = useState<number | null>(null);
  const [addingSection, setAddingSection] = useState(false);
  const [pendingDraftSectionPages, setPendingDraftSectionPages] = useState<number[]>([]);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  // Simple mode: drafts save automatically, extra tools live in one "More" menu.
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const globalDesignRef = useRef(globalDesign);
  globalDesignRef.current = globalDesign;

  useEffect(() => {
    if (initialSlug) setPageSlug(initialSlug);
  }, [initialSlug]);

  const loadPagesAndElements = useCallback(
    async (slug: string) => {
      try {
        const [pagesRes, visRes] = await Promise.all([
          adminFetch<{ pages: CmsPage[] }>('/api/admin/pages'),
          adminFetch<{
            elements: VisualElementRecord[];
            globalDesign: { draft: GlobalDesignSettings };
          }>(`/api/admin/visual/elements?pageSlug=${encodeURIComponent(slug)}`),
        ]);
        setPages(pagesRes.pages);
        setElements(visRes.elements);
        setDirtyMap({});
        setHistory([visRes.elements]);
        setHistoryIdx(0);
        if (visRes.globalDesign?.draft) {
          setGlobalDesign(visRes.globalDesign.draft);
          setGlobalDesignDirty(false);
        }
      } catch (err) {
        notify('error', err instanceof Error ? err.message : 'Failed to load visual editor state.');
      }
    },
    [notify]
  );

  useEffect(() => {
    loadPagesAndElements(pageSlug);
  }, [pageSlug, loadPagesAndElements]);

  // Sync live state down into iframe whenever elements/globalDesign/viewport updates
  const syncToIframe = useCallback(
    (
      nextElements: VisualElementRecord[] = elements,
      nextGd: GlobalDesignSettings = globalDesign,
      nextVp: 'desktop' | 'tablet' | 'mobile' = viewport
    ) => {
      const win = iframeRef.current?.contentWindow;
      if (!win) return;
      win.postMessage(
        {
          type: 'CMS_SYNC_STATE',
          elements: nextElements,
          globalDesign: nextGd,
          viewport: nextVp,
        },
        window.location.origin
      );
    },
    [elements, globalDesign, viewport]
  );

  useEffect(() => {
    syncToIframe(elements, globalDesign, viewport);
  }, [elements, globalDesign, viewport, syncToIframe]);

  const pushHistory = useCallback((nextElements: VisualElementRecord[]) => {
    setHistory((prev) => {
      const sliced = prev.slice(0, historyIdx + 1);
      const updated = [...sliced, nextElements].slice(-40);
      setHistoryIdx(updated.length - 1);
      return updated;
    });
  }, [historyIdx]);

  const patchElement = useCallback(
    (
      elementId: string,
      elPageSlug: string,
      elType: string,
      label: string,
      patch: Partial<VisualElementPayload>
    ) => {
      setElements((prev) => {
        const idx = prev.findIndex(
          (item) => item.elementId === elementId && item.pageSlug === elPageSlug
        );
        const existing = idx >= 0 ? prev[idx] : null;
        const mergedData: VisualElementPayload = {
          ...(existing?.data || {}),
          ...patch,
          typography: {
            ...(existing?.data?.typography || {}),
            ...(patch.typography || {}),
            ...(patch.typography?.fontSize
              ? {
                  fontSize: {
                    ...(existing?.data?.typography?.fontSize || {}),
                    ...patch.typography.fontSize,
                  },
                }
              : {}),
          },
          design: {
            ...(existing?.data?.design || {}),
            ...(patch.design || {}),
          },
        };

        const updatedRecord: VisualElementRecord = {
          ...(existing || {}),
          pageSlug: elPageSlug,
          elementId,
          elementType: elType,
          label: existing?.label || label,
          data: mergedData,
          status: 'draft',
          hasUnpublishedChanges: true,
        };

        const next =
          idx >= 0
            ? prev.map((item, i) => (i === idx ? updatedRecord : item))
            : [...prev, updatedRecord];

        setDirtyMap((dm) => ({ ...dm, [`${elPageSlug}::${elementId}`]: updatedRecord }));
        pushHistory(next);
        return next;
      });

      setSelected((cur) => {
        if (!cur || cur.elementId !== elementId) return cur;
        return {
          ...cur,
          currentText: typeof patch.text === 'string' ? patch.text : cur.currentText,
          currentSrc: typeof patch.src === 'string' ? patch.src : cur.currentSrc,
          currentAlt: typeof patch.alt === 'string' ? patch.alt : cur.currentAlt,
          currentHref: typeof patch.href === 'string' ? patch.href : cur.currentHref,
          openInNewTab:
            typeof patch.openInNewTab === 'boolean' ? patch.openInNewTab : cur.openInNewTab,
          data: {
            ...cur.data,
            ...patch,
            typography: {
              ...(cur.data.typography || {}),
              ...(patch.typography || {}),
              ...(patch.typography?.fontSize
                ? {
                    fontSize: {
                      ...(cur.data.typography?.fontSize || {}),
                      ...patch.typography.fontSize,
                    },
                  }
                : {}),
            },
            design: {
              ...(cur.data.design || {}),
              ...(patch.design || {}),
            },
          },
        };
      });
    },
    [pushHistory]
  );

  // Listen to messages from live website iframe
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const msg = event.data as Record<string, unknown>;
      if (!msg || typeof msg.type !== 'string') return;

      if (msg.type === 'CMS_NAV_TREE' && Array.isArray(msg.tree)) {
        setNavTree(msg.tree as VisualNavigatorNode[]);
      } else if (msg.type === 'CMS_SELECT_ELEMENT' && msg.element) {
        const el = msg.element as SelectedCanvasElement;
        setSelected(el);
        if (el.elementType === 'image' || el.elementType === 'video') {
          setRightTab('media');
        } else if (el.elementType === 'section' || el.elementType === 'container' || el.elementType === 'button') {
          setRightTab('design');
        } else {
          setRightTab('typography');
        }
      } else if (msg.type === 'CMS_PATCH_ELEMENT' && typeof msg.elementId === 'string') {
        patchElement(
          msg.elementId,
          String(msg.pageSlug || pageSlug),
          String(msg.elementType || 'text'),
          String(msg.label || msg.elementId),
          (msg.patch || {}) as Partial<VisualElementPayload>
        );
      } else if (msg.type === 'CMS_OPEN_TAB' && typeof msg.tab === 'string') {
        const t = msg.tab as 'typography' | 'design' | 'media' | 'global';
        setRightTab(t);
      } else if (msg.type === 'CMS_ACTION_DUPLICATE' && typeof msg.elementId === 'string') {
        handleDuplicateElement(msg.elementId);
      } else if (msg.type === 'CMS_ACTION_HIDE' && typeof msg.elementId === 'string') {
        handleToggleHide(msg.elementId);
      } else if (msg.type === 'CMS_ACTION_DELETE' && typeof msg.elementId === 'string') {
        const node = navTree.find((n) => n.elementId === msg.elementId);
        if (node) {
          setDeleteTarget({
            elementId: node.elementId,
            pageSlug: node.pageSlug,
            label: node.label,
          });
        }
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  });

  /**
   * Moves the editor to an undo/redo snapshot. Elements edited after that snapshot
   * have no entry in it, so they are saved back as "no changes" (empty data);
   * otherwise their edited text would stay in the saved draft.
   */
  const applySnapshot = (snapshotIdx: number) => {
    const target = history[snapshotIdx];
    const keyOf = (el: VisualElementRecord) => `${el.pageSlug}::${el.elementId}`;
    const targetKeys = new Set(target.map(keyOf));
    const rebuilt: Record<string, VisualElementRecord> = {};
    target.forEach((el) => {
      rebuilt[keyOf(el)] = el;
    });
    elements.forEach((el) => {
      if (!targetKeys.has(keyOf(el))) {
        rebuilt[keyOf(el)] = { ...el, data: {}, status: 'draft', hasUnpublishedChanges: true };
      }
    });
    setHistoryIdx(snapshotIdx);
    setElements(target);
    setDirtyMap(rebuilt);
    syncToIframe(target, globalDesign, viewport);
  };

  const handleUndo = () => {
    if (historyIdx <= 0) return;
    applySnapshot(historyIdx - 1);
  };

  const handleRedo = () => {
    if (historyIdx >= history.length - 1) return;
    applySnapshot(historyIdx + 1);
  };

  const saveDraftBatch = async (silent = false): Promise<boolean> => {
    const dirtyItems = Object.values(dirtyMap);
    if (dirtyItems.length === 0 && !globalDesignDirty) {
      if (!silent) notify('info', 'Everything is already saved.');
      return true;
    }
    setSaving(true);
    try {
      if (dirtyItems.length > 0) {
        const savedRecords = new Map(
          dirtyItems.map((d) => [`${d.pageSlug}::${d.elementId}`, d] as const)
        );
        await adminFetch('/api/admin/visual/elements/batch', {
          method: 'PUT',
          body: JSON.stringify({
            pageSlug,
            elements: dirtyItems.map((d) => ({
              pageSlug: d.pageSlug,
              elementId: d.elementId,
              elementType: d.elementType,
              label: d.label,
              data: d.data,
            })),
          }),
        });
        // Only clear what was saved: edits typed while saving stay queued for the next save.
        setDirtyMap((dm) => {
          const next = { ...dm };
          savedRecords.forEach((rec, key) => {
            if (next[key] === rec) delete next[key];
          });
          return next;
        });
      }
      if (globalDesignDirty) {
        const savedDesign = globalDesign;
        await adminFetch('/api/admin/visual/global-design', {
          method: 'PUT',
          body: JSON.stringify({ design: savedDesign, publishNow: false }),
        });
        if (globalDesignRef.current === savedDesign) setGlobalDesignDirty(false);
      }
      await onCmsMutated();
      setLastSavedAt(Date.now());
      if (!silent) notify('success', 'Saved as a draft. Visitors will see it after you press Publish.');
      return true;
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save visual draft.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const ok = await saveDraftBatch(true);
      if (!ok) return;
      await adminFetch('/api/admin/visual/publish', {
        method: 'POST',
        body: JSON.stringify({
          pageSlug,
          includeGlobal: true,
          includeGlobalDesign: true,
        }),
      });
      const currentPage = pages.find((p) => p.slug === pageSlug);
      if (currentPage && pendingDraftSectionPages.includes(currentPage.id)) {
        await adminFetch(`/api/admin/pages/${currentPage.id}/publish`, { method: 'POST' });
        setPendingDraftSectionPages((prev) => prev.filter((id) => id !== currentPage.id));
      }
      await onCmsMutated();
      await loadPagesAndElements(pageSlug);
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'CMS_REFRESH_DATA' },
        window.location.origin
      );
      notify('success', `Published live changes for ${pageSlug}!`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Publish failed.');
    } finally {
      setPublishing(false);
    }
  };

  const handleSaveGlobalDesign = async (publishNow: boolean) => {
    setSaving(true);
    try {
      await adminFetch('/api/admin/visual/global-design', {
        method: 'PUT',
        body: JSON.stringify({ design: globalDesign, publishNow }),
      });
      setGlobalDesignDirty(false);
      await onCmsMutated();
      notify(
        'success',
        publishNow
          ? 'Global Typography & Design published live!'
          : 'Global Design saved as Draft.'
      );
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save Global Design.');
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicateElement = (elementId: string) => {
    const node = navTree.find((n) => n.elementId === elementId);
    if (!node) return;
    const existing = elements.find(
      (e) => e.elementId === elementId && e.pageSlug === node.pageSlug
    );
    const cloneId = `${elementId}__clone_${Date.now()}`;
    patchElement(
      cloneId,
      node.pageSlug,
      node.elementType,
      `${node.label} (Copy)`,
      {
        ...(existing?.data || {}),
        cloneOf: elementId,
        afterElementId: elementId,
      }
    );
    notify('info', `Duplicated "${node.label}".`);
  };

  const handleToggleHide = (elementId: string) => {
    const node = navTree.find((n) => n.elementId === elementId);
    if (!node) return;
    const existing = elements.find(
      (e) => e.elementId === elementId && e.pageSlug === node.pageSlug
    );
    const nextHidden = !existing?.data?.design?.hidden;
    patchElement(elementId, node.pageSlug, node.elementType, node.label, {
      design: {
        ...(existing?.data?.design || {}),
        hidden: nextHidden,
      },
    });
  };

  const confirmDeleteElement = async () => {
    if (!deleteTarget) return;
    patchElement(deleteTarget.elementId, deleteTarget.pageSlug, 'text', deleteTarget.label, {
      deleted: true,
    });
    if (selected?.elementId === deleteTarget.elementId) {
      setSelected(null);
    }
    setDeleteTarget(null);
    notify('success', 'Element removed in draft. Save Draft or Publish to persist.');
  };

  const openRevisionsModal = async () => {
    try {
      const res = await adminFetch<{ revisions: VisualRevisionItem[] }>(
        `/api/admin/visual/revisions?pageSlug=${encodeURIComponent(pageSlug)}`
      );
      setRevisions(res.revisions);
      setRevModalOpen(true);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load visual history.');
    }
  };

  const handleRestoreRevision = async (revId: number) => {
    try {
      await adminFetch(`/api/admin/visual/revisions/${revId}/restore`, { method: 'POST' });
      setRevModalOpen(false);
      await loadPagesAndElements(pageSlug);
      if (iframeRef.current) {
        iframeRef.current.contentWindow?.location.reload();
      }
      notify('success', 'Revision restored as Draft. Review & Publish when ready.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to restore revision.');
    }
  };

  // Reload the editor after the server changed the saved edits (discard / reset).
  const reloadAfterRevert = async () => {
    setDirtyMap({});
    setSelected(null);
    await loadPagesAndElements(pageSlug);
    iframeRef.current?.contentWindow?.location.reload();
  };

  const handleDiscardUnpublished = async () => {
    if (!window.confirm('Throw away every change on this page that has not been published yet? The page will go back to what visitors see now.')) return;
    try {
      const res = await adminFetch<{ discarded: number }>('/api/admin/visual/discard', {
        method: 'POST',
        body: JSON.stringify({ pageSlug }),
      });
      await reloadAfterRevert();
      notify('success', res.discarded ? 'Unpublished changes thrown away.' : 'There were no unpublished changes.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not throw away the changes.');
    }
  };

  const handleResetToOriginal = async (elementId?: string, label?: string) => {
    const question = elementId
      ? `Put "${label || 'this item'}" back to how it was originally? All its changes are removed.`
      : 'Put this whole page back to the original website? Every change on this page is removed.';
    if (!window.confirm(question + ' Press Publish afterwards to show it to visitors. You can undo this from "Earlier versions of this page".')) return;
    try {
      await adminFetch('/api/admin/visual/reset', {
        method: 'POST',
        body: JSON.stringify({ pageSlug, elementId }),
      });
      await reloadAfterRevert();
      notify('success', 'Back to the original. Press Publish to show it to visitors.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not reset to the original.');
    }
  };

  const openAddSectionModal = () => {
    const matched = pages.find((p) => p.slug === pageSlug);
    setAddTargetPageId(matched ? matched.id : pages[0]?.id ?? null);
    setAddSectionOpen(true);
  };

  const handleCreateVisualSection = async (payload: {
    pageId: number;
    sectionType: SectionType;
    title: string;
    subheading: string;
    description: string;
    primaryButtonText: string;
    publishNow: boolean;
  }) => {
    const targetPage = pages.find((p) => p.id === payload.pageId);
    if (!targetPage) {
      notify('error', 'Please select a target page first.');
      return;
    }
    setAddingSection(true);
    try {
      const content = buildDefaultContentForTemplate(payload.sectionType, payload.primaryButtonText);

      const res = await adminFetch<{ section: CmsSection }>(
        `/api/admin/pages/${targetPage.id}/sections`,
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

      if (!payload.publishNow) {
        setPendingDraftSectionPages((prev) =>
          prev.includes(targetPage.id) ? prev : [...prev, targetPage.id]
        );
      }

      setAddSectionOpen(false);
      await onCmsMutated();

      if (targetPage.slug !== pageSlug) {
        handlePageSwitch(targetPage.slug);
      } else {
        iframeRef.current?.contentWindow?.postMessage(
          { type: 'CMS_REFRESH_DATA', focusSectionKey: res.section.sectionKey },
          window.location.origin
        );
      }

      notify(
        'success',
        payload.publishNow
          ? `Added & published "${payload.title}" on ${targetPage.title}! Click any text inside it to edit.`
          : `Added "${payload.title}" as Draft on ${targetPage.title}. Click any text inside it to edit.`
      );
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to add section.');
    } finally {
      setAddingSection(false);
    }
  };

  const handlePageSwitch = (nextSlug: string) => {
    setPageSlug(nextSlug);
    setSelected(null);
    iframeRef.current?.contentWindow?.postMessage(
      { type: 'CMS_NAVIGATE_TO', path: nextSlug },
      window.location.origin
    );
  };

  const commitRename = (node: VisualNavigatorNode) => {
    if (renameText.trim()) {
      const existing = elements.find(
        (e) => e.elementId === node.elementId && e.pageSlug === node.pageSlug
      );
      const updatedRecord: VisualElementRecord = {
        ...(existing || { data: {}, status: 'draft' }),
        pageSlug: node.pageSlug,
        elementId: node.elementId,
        elementType: node.elementType,
        label: renameText.trim(),
        hasUnpublishedChanges: true,
      };
      setElements((prev) => {
        const idx = prev.findIndex(
          (i) => i.elementId === node.elementId && i.pageSlug === node.pageSlug
        );
        return idx >= 0
          ? prev.map((i, k) => (k === idx ? updatedRecord : i))
          : [...prev, updatedRecord];
      });
      setDirtyMap((dm) => ({ ...dm, [`${node.pageSlug}::${node.elementId}`]: updatedRecord }));
    }
    setRenamingId(null);
  };

  const handleNavDrop = (targetId: string) => {
    if (!dragNavId || dragNavId === targetId) return;
    const dragged = navTree.find((n) => n.elementId === dragNavId);
    const target = navTree.find((n) => n.elementId === targetId);
    if (!dragged || !target) return;

    const sameLevel = navTree.filter((n) => n.parentId === target.parentId);
    const fromIdx = sameLevel.findIndex((n) => n.elementId === dragged.elementId);
    const toIdx = sameLevel.findIndex((n) => n.elementId === target.elementId);
    if (fromIdx < 0 || toIdx < 0) {
      setDragNavId(null);
      return;
    }

    const reordered = [...sameLevel];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);

    reordered.forEach((node, idx) => {
      const existing = elements.find(
        (e) => e.elementId === node.elementId && e.pageSlug === node.pageSlug
      );
      patchElement(node.elementId, node.pageSlug, node.elementType, node.label, {
        design: { ...(existing?.data?.design || {}), orderIndex: idx },
      });
    });
    setDragNavId(null);
    notify('info', 'Updated element order in draft.');
  };

  const unsavedCount = Object.keys(dirtyMap).length + (globalDesignDirty ? 1 : 0);

  // Auto-save the draft a moment after the admin stops making changes.
  const saveDraftRef = useRef(saveDraftBatch);
  saveDraftRef.current = saveDraftBatch;
  useEffect(() => {
    if (unsavedCount === 0 || saving || publishing) return;
    const t = window.setTimeout(() => {
      saveDraftRef.current(true);
    }, 1500);
    return () => window.clearTimeout(t);
  }, [dirtyMap, globalDesign, unsavedCount, saving, publishing]);

  // Tabs shown in the side panel depend on what was clicked, so only relevant controls appear.
  const inspectorTabs: Array<{ id: 'typography' | 'design' | 'media'; label: string; icon: typeof Type }> =
    !selected
      ? []
      : selected.elementType === 'image' || selected.elementType === 'video'
        ? [
            { id: 'media', label: selected.elementType === 'video' ? 'Video' : 'Image', icon: ImageIcon },
            { id: 'design', label: 'Style', icon: Palette },
          ]
        : selected.elementType === 'button'
          ? [
              { id: 'design', label: 'Button', icon: Palette },
              { id: 'typography', label: 'Text style', icon: Type },
            ]
          : selected.elementType === 'section' || selected.elementType === 'container'
            ? [{ id: 'design', label: 'Style', icon: Palette }]
            : [
                { id: 'typography', label: 'Text', icon: Type },
                { id: 'design', label: 'Style', icon: Palette },
              ];

  const activeInspectorTab = inspectorTabs.some((t) => t.id === rightTab)
    ? rightTab
    : inspectorTabs[0]?.id;

  const FRIENDLY_TYPE: Record<string, string> = {
    heading: 'Headline',
    text: 'Text',
    button: 'Button',
    image: 'Image',
    video: 'Video',
    section: 'Page block',
    container: 'Group',
  };

  const saveStatus = saving
    ? { text: 'Saving…', tone: 'text-[#625985]' }
    : unsavedCount > 0
      ? { text: 'Unsaved changes', tone: 'text-amber-700' }
      : lastSavedAt
        ? { text: 'Draft saved', tone: 'text-emerald-700' }
        : { text: 'No changes yet', tone: 'text-[#958CB8]' };

  // Organize Navigator Tree hierarchically
  const topSections = navTree.filter((n) => !n.parentId);
  const filteredNav = navSearch.trim()
    ? navTree.filter(
        (n) =>
          n.label.toLowerCase().includes(navSearch.toLowerCase()) ||
          n.previewText.toLowerCase().includes(navSearch.toLowerCase())
      )
    : null;

  const detailRoutes = getAllDetailRoutes(cms);
  const groupedDetailRoutes = {
    'R&D Labs (/departments/*)': detailRoutes.filter((r) => r.category === 'R&D Lab'),
    'Product Pages (/products/*)': detailRoutes.filter((r) => r.category === 'Product Detail'),
    'Case Studies (/case-studies/*)': detailRoutes.filter((r) => r.category === 'Case Study'),
    'Legal Pages': detailRoutes.filter((r) => r.category === 'Legal'),
  };

  const selectedPayload: VisualElementPayload = (() => {
    if (!selected) return {};
    const live = elements.find(
      (e) => e.elementId === selected.elementId && e.pageSlug === selected.pageSlug
    );
    return {
      text: selected.currentText,
      src: selected.currentSrc,
      alt: selected.currentAlt,
      href: selected.currentHref,
      openInNewTab: selected.openInNewTab,
      ...(live?.data || selected.data || {}),
    };
  })();

  return (
    <div className="flex flex-col h-screen bg-[#F8F6FC] overflow-hidden">
      {/* Simple toolbar: back, page, device | undo/redo, save status, More, Publish */}
      <div className="h-14 px-3 sm:px-4 bg-white border-b border-[#E2DCF3] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          {onBackToAdmin && (
            <button
              type="button"
              onClick={onBackToAdmin}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium text-[#625985] hover:text-[#171133] hover:bg-[#F2EEF9] transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back</span>
            </button>
          )}

          <span className="w-px h-5 bg-[#E2DCF3]" />

          <label htmlFor="ve-page" className="hidden md:inline text-sm text-[#625985] shrink-0">
            Page:
          </label>
          <select
            id="ve-page"
            value={pageSlug}
            onChange={(e) => handlePageSwitch(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-white border border-[#DCD5F0] text-sm font-semibold text-[#171133] max-w-[200px] sm:max-w-[240px] focus:outline-none focus:border-[#7C63BA] cursor-pointer"
          >
            <optgroup label="Main pages">
              {pages.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.title}
                </option>
              ))}
            </optgroup>
            {Object.entries(groupedDetailRoutes).map(([groupLabel, items]) =>
              items.length > 0 ? (
                <optgroup key={groupLabel} label={groupLabel.replace(/\s*\(.*\)$/, '')}>
                  {items.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.title.replace(/\s*\((R&D Lab|Product|Case Study|Legal)\)$/, '')}
                    </option>
                  ))}
                </optgroup>
              ) : null
            )}
          </select>

          <div className="hidden md:inline-flex items-center rounded-lg bg-[#F5F3FB] border border-[#DCD5F0] p-0.5">
            {(
              [
                { id: 'desktop', icon: Monitor, label: 'Computer' },
                { id: 'tablet', icon: Tablet, label: 'Tablet' },
                { id: 'mobile', icon: Smartphone, label: 'Phone' },
              ] as const
            ).map((vp) => {
              const Icon = vp.icon;
              return (
                <button
                  key={vp.id}
                  type="button"
                  title={`See how it looks on a ${vp.label.toLowerCase()}`}
                  aria-label={vp.label}
                  onClick={() => setViewport(vp.id)}
                  className={`p-1.5 rounded-md cursor-pointer transition-colors ${
                    viewport === vp.id ? 'bg-[#5A3B8C] text-white' : 'text-[#625985] hover:text-[#171133]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:inline-flex items-center">
            <button
              type="button"
              onClick={handleUndo}
              disabled={historyIdx <= 0}
              title="Undo last change"
              aria-label="Undo"
              className="p-2 rounded-lg text-[#433A63] hover:bg-[#F2EEF9] disabled:opacity-30 disabled:cursor-default cursor-pointer"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={historyIdx >= history.length - 1}
              title="Redo"
              aria-label="Redo"
              className="p-2 rounded-lg text-[#433A63] hover:bg-[#F2EEF9] disabled:opacity-30 disabled:cursor-default cursor-pointer"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>

          <span
            className={`hidden lg:inline-flex items-center gap-1.5 text-xs font-medium ${saveStatus.tone}`}
            title="Your changes are saved automatically as a draft. Only admins can see drafts."
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : unsavedCount === 0 && lastSavedAt ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : null}
            {saveStatus.text}
          </span>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMoreMenuOpen((v) => !v)}
              aria-expanded={moreMenuOpen}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-[#433A63] bg-white border border-[#DCD5F0] hover:bg-[#F2EEF9] cursor-pointer"
            >
              <MoreHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">More</span>
            </button>
            {moreMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMoreMenuOpen(false)} />
                <div className="absolute right-0 top-full mt-1.5 z-50 w-64 rounded-xl bg-white border border-[#DCD5F0] shadow-xl shadow-[#5A3B8C]/10 p-1.5">
                  {(
                    [
                      { icon: Plus, label: 'Add a new block to this page', onClick: openAddSectionModal },
                      { icon: Layers, label: showNavigator ? 'Hide page outline' : 'Show page outline', onClick: () => setShowNavigator((v) => !v) },
                      { icon: Sliders, label: 'Site-wide fonts & colours', onClick: () => { setSelected(null); setRightTab('global'); } },
                      { icon: History, label: 'Earlier versions of this page', onClick: openRevisionsModal },
                      { icon: Undo2, label: 'Throw away unpublished changes', onClick: handleDiscardUnpublished },
                      { icon: RotateCcw, label: 'Reset whole page to original', onClick: () => handleResetToOriginal() },
                      { icon: ExternalLink, label: 'Open preview in a new tab', onClick: () => window.open(`${pageSlug}?cmsPreview=1`, '_blank', 'noopener,noreferrer') },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setMoreMenuOpen(false);
                        item.onClick();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#171133] hover:bg-[#F2EEF9] text-left cursor-pointer"
                    >
                      <item.icon className="w-4 h-4 text-[#5A3B8C] shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            disabled={publishing || saving}
            onClick={handlePublish}
            title="Make your changes visible to everyone on the live website"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-semibold text-white bg-[#5A3B8C] hover:bg-[#4A2F76] disabled:opacity-60 shadow-md shadow-[#5A3B8C]/15 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{publishing ? 'Publishing…' : 'Publish'}</span>
          </button>
        </div>
      </div>

      {/* Main Studio Workspace */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Left Drawer: Clean Collapsible Section-by-Section Navigator */}
        {showNavigator && (
          <aside className="w-60 shrink-0 bg-white border-r border-[#DCD5F0] flex flex-col overflow-hidden">
            <div className="p-3 border-b border-[#DCD5F0] space-y-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#5A3B8C] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={navSearch}
                  onChange={(e) => setNavSearch(e.target.value)}
                  placeholder="Find section or text..."
                  className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-[#F8F6FC] border border-[#DCD5F0] text-[11px] text-[#171133] focus:outline-none focus:border-[#7C63BA]"
                />
              </div>
              <button
                type="button"
                onClick={openAddSectionModal}
                className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-white bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] hover:brightness-110 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add New Section</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {(filteredNav || topSections).map((secNode) => {
                const children = filteredNav
                  ? []
                  : navTree.filter((c) => c.parentId === secNode.elementId);
                const isExpanded = Boolean(expandedSections[secNode.elementId]);

                const renderRow = (node: VisualNavigatorNode, indent = false) => {
                  const rowSelected = selected?.elementId === node.elementId;
                  return (
                    <div
                      key={node.elementId}
                      draggable
                      onDragStart={() => setDragNavId(node.elementId)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleNavDrop(node.elementId)}
                      onClick={() => {
                        iframeRef.current?.contentWindow?.postMessage(
                          { type: 'CMS_FOCUS_ELEMENT', elementId: node.elementId },
                          window.location.origin
                        );
                      }}
                      className={`group flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg text-[11px] cursor-pointer transition-colors ${
                        indent ? 'ml-4' : ''
                      } ${
                        rowSelected
                          ? 'bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7]/80 text-white font-semibold'
                          : 'text-[#433A63] hover:bg-[#F2EEF9] hover:text-[#171133]'
                      } ${node.hidden ? 'opacity-45' : ''}`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0 flex-1">
                        {!indent && children.length > 0 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedSections((p) => ({
                                ...p,
                                [node.elementId]: !p[node.elementId],
                              }));
                            }}
                            className="p-0.5 text-[#433A63] hover:text-[#171133] cursor-pointer"
                          >
                            {isExpanded ? (
                              <ChevronDown className="w-3 h-3" />
                            ) : (
                              <ChevronRight className="w-3 h-3" />
                            )}
                          </button>
                        )}
                        {renamingId === node.elementId ? (
                          <input
                            type="text"
                            autoFocus
                            value={renameText}
                            onChange={(e) => setRenameText(e.target.value)}
                            onBlur={() => commitRename(node)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitRename(node);
                              if (e.key === 'Escape') setRenamingId(null);
                            }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full px-1.5 py-0.5 rounded bg-[#F8F6FC] border border-[#7C63BA] text-[11px] text-[#171133]"
                          />
                        ) : (
                          <span className="truncate" title={node.label}>
                            {node.label}
                          </span>
                        )}
                      </div>

                      <div
                        className="hidden group-hover:flex items-center gap-0.5 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingId(node.elementId);
                            setRenameText(node.label);
                          }}
                          title="Rename"
                          className="p-0.5 rounded hover:bg-[#E7E0F6] cursor-pointer"
                        >
                          <Edit3 className="w-2.5 h-2.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleHide(node.elementId)}
                          title={node.hidden ? 'Show' : 'Hide'}
                          className="p-0.5 rounded hover:bg-[#E7E0F6] cursor-pointer"
                        >
                          {node.hidden ? <EyeOff className="w-2.5 h-2.5" /> : <Eye className="w-2.5 h-2.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateElement(node.elementId)}
                          title="Duplicate"
                          className="p-0.5 rounded hover:bg-[#E7E0F6] cursor-pointer"
                        >
                          <Copy className="w-2.5 h-2.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({
                              elementId: node.elementId,
                              pageSlug: node.pageSlug,
                              label: node.label,
                            })
                          }
                          title="Delete"
                          className="p-0.5 rounded text-rose-600 hover:bg-rose-100 cursor-pointer"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </div>
                  );
                };

                return (
                  <div key={secNode.elementId}>
                    {renderRow(secNode, false)}
                    {isExpanded && children.map((child) => renderRow(child, true))}
                  </div>
                );
              })}

              {navTree.length === 0 && (
                <div className="py-8 text-center text-[11px] text-[#625985]">
                  Loading page structure...
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Center: Spacious Interactive Live Website */}
        <div className="flex-1 min-w-0 bg-[#EDE9F7] flex items-center justify-center p-2 sm:p-3 overflow-auto">
          <div
            style={{
              width:
                viewport === 'mobile'
                  ? '390px'
                  : viewport === 'tablet'
                    ? '768px'
                    : '100%',
            }}
            className={`h-full bg-[#F8F6FC] rounded-xl overflow-hidden border transition-all duration-200 shadow-2xl ${
              viewport === 'desktop'
                ? 'border-[#E2DCF3]'
                : 'border-[#7C63BA] shadow-[#5A3B8C]/15'
            }`}
          >
            <iframe
              ref={iframeRef}
              title="MindLyft AI Live Website Visual Editor"
              src={`${pageSlug === '/' ? '/' : pageSlug}?cmsEdit=1&cmsPreview=1`}
              onLoad={() => syncToIframe(elements, globalDesign, viewport)}
              className="w-full h-full border-0 bg-[#F8F6FC]"
            />
          </div>
        </div>

        {/* Right: side panel showing only the controls that matter for what was clicked */}
        <aside className="w-72 xl:w-80 shrink-0 bg-white border-l border-[#DCD5F0] flex flex-col overflow-hidden">
          {rightTab === 'global' ? (
            <>
              <div className="px-4 py-3 border-b border-[#DCD5F0] flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-[#171133]">Site-wide fonts &amp; colours</div>
                  <div className="text-xs text-[#625985]">Changes here affect every page.</div>
                </div>
                <button
                  type="button"
                  onClick={() => setRightTab('typography')}
                  aria-label="Close"
                  className="p-1.5 rounded-lg text-[#625985] hover:text-[#171133] hover:bg-[#F2EEF9] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                <GlobalDesignPanel
                  compact
                  design={globalDesign}
                  onChange={(next) => {
                    setGlobalDesign(next);
                    setGlobalDesignDirty(true);
                  }}
                  onSave={handleSaveGlobalDesign}
                  saving={saving}
                />
              </div>
            </>
          ) : !selected ? (
            <div className="flex-1 overflow-y-auto px-5 py-10">
              <div className="w-12 h-12 rounded-2xl bg-[#F2EEF9] text-[#5A3B8C] flex items-center justify-center mb-4">
                <MousePointerClick className="w-6 h-6" />
              </div>
              <div className="font-display font-bold text-base text-[#171133]">
                Click anything on your page to change it
              </div>
              <ol className="mt-4 space-y-3">
                {[
                  'Click a headline, text, button or picture on the left.',
                  'Type straight onto the page, or use this panel to change colours and size.',
                  'Your changes save automatically as a draft.',
                  'Press Publish (top right) when you want visitors to see them.',
                ].map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-[#433A63] leading-snug">
                    <span className="w-5 h-5 rounded-full bg-[#5A3B8C] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-px">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <>
              <div className="px-4 pt-3 pb-2 border-b border-[#DCD5F0] space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-[#5A3B8C]">
                      Editing {(FRIENDLY_TYPE[selected.elementType] || 'item').toLowerCase()}
                    </div>
                    <div className="font-display font-bold text-sm text-[#171133] truncate" title={selected.label}>
                      {selected.label}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label="Stop editing this item"
                    title="Done"
                    className="p-1.5 rounded-lg text-[#625985] hover:text-[#171133] hover:bg-[#F2EEF9] cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleResetToOriginal(selected.elementId, selected.label)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg border border-[#DCD5F0] text-xs font-semibold text-[#5A3B8C] hover:bg-[#F2EEF9] cursor-pointer"
                  title="Remove every change made to this item"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset this item to original
                </button>
                {inspectorTabs.length > 1 && (
                  <div className="flex gap-1 p-0.5 rounded-lg bg-[#F5F3FB]">
                    {inspectorTabs.map((tab) => {
                      const Icon = tab.icon;
                      const active = rightTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setRightTab(tab.id)}
                          className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                            active ? 'bg-white text-[#171133] shadow-sm' : 'text-[#625985] hover:text-[#171133]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {activeInspectorTab === 'typography' && (
                  <VisualTypographyPanel
                    payload={selectedPayload}
                    computed={selected.computed}
                    customFontNames={(globalDesign.customFonts || []).map((f) => f.name)}
                    viewport={viewport}
                    onChangeViewport={setViewport}
                    onPatch={(patch) =>
                      patchElement(selected.elementId, selected.pageSlug, selected.elementType, selected.label, patch)
                    }
                  />
                )}

                {(activeInspectorTab === 'design' || activeInspectorTab === 'media') && (
                  <VisualDesignPanel
                    elementType={selected.elementType}
                    payload={selectedPayload}
                    mode={activeInspectorTab}
                    onPatch={(patch) =>
                      patchElement(selected.elementId, selected.pageSlug, selected.elementType, selected.label, patch)
                    }
                  />
                )}
              </div>
            </>
          )}
        </aside>
      </div>


      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Element from Page?"
        message={`Are you sure you want to remove "${deleteTarget?.label}"? You can restore previous states anytime from Revision History.`}
        confirmLabel="Remove Element"
        onConfirm={confirmDeleteElement}
        onCancel={() => setDeleteTarget(null)}
      />

      <AdminModal
        open={revModalOpen}
        title={`Visual Editor History: ${pageSlug}`}
        subtitle="Restore any previous visual draft or published snapshot."
        onClose={() => setRevModalOpen(false)}
        maxWidth="max-w-xl"
      >
        <div className="space-y-2.5">
          {revisions.map((r) => (
            <div
              key={r.id}
              className="rounded-xl bg-[#F8F6FC] border border-[#DCD5F0] p-3.5 flex items-center justify-between gap-3"
            >
              <div>
                <div className="text-xs font-semibold text-[#171133]">
                  Version #{r.versionNumber} ·{' '}
                  <span className="capitalize text-[#433A63]">{r.action.replace('_', ' ')}</span>
                </div>
                <div className="text-[11px] text-[#625985]">
                  {r.createdByName} · {r.createdAt}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleRestoreRevision(r.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#171133] bg-[#F2EEF9] hover:bg-[#5A3B8C] hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restore
              </button>
            </div>
          ))}
          {revisions.length === 0 && (
            <div className="py-8 text-center text-xs text-[#625985]">
              No visual revisions recorded yet for this page.
            </div>
          )}
        </div>
      </AdminModal>

      <AddSectionWizardModal
        open={addSectionOpen}
        pages={pages}
        initialPageId={addTargetPageId}
        isSuperAdmin={isSuperAdmin}
        submitting={addingSection}
        onClose={() => setAddSectionOpen(false)}
        onCreate={handleCreateVisualSection}
      />
    </div>
  );
}

export function GlobalDesignModule({
  onCmsMutated,
  notify,
}: {
  onCmsMutated: () => Promise<void>;
  notify: (type: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [design, setDesign] = useState<GlobalDesignSettings>(DEFAULT_GLOBAL_DESIGN);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminFetch<{ globalDesign: { draft: GlobalDesignSettings } }>('/api/admin/visual/global-design')
      .then((res) => {
        if (res.globalDesign?.draft) setDesign(res.globalDesign.draft);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (publishNow: boolean) => {
    setSaving(true);
    try {
      await adminFetch('/api/admin/visual/global-design', {
        method: 'PUT',
        body: JSON.stringify({ design, publishNow }),
      });
      await onCmsMutated();
      notify(
        'success',
        publishNow
          ? 'Global Typography & Design published across website!'
          : 'Global Design saved as Draft.'
      );
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-xs text-[#625985]">Loading Global Design System...</div>;
  }

  return (
    <div className="max-w-3xl rounded-2xl bg-white border border-[#DCD5F0] p-6">
      <GlobalDesignPanel design={design} onChange={setDesign} onSave={handleSave} saving={saving} />
    </div>
  );
}
