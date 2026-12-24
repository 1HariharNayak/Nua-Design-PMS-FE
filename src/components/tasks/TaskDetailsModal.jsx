import { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, CalendarDays, Clipboard, Download, FileText, MessageCircle, MoreHorizontal, Paperclip, Search, Send, Trash2, Upload } from 'lucide-react';
import { Modal } from '../common/Modal';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { Button } from '../common/Button';
import { Textarea } from '../common/Input';
import { StatusBadge, PriorityBadge } from '../common/Badge';
import { Dropdown } from '../common/Dropdown';
import { taskService } from '../../services/taskService';
import { extractApiError } from '../../services/apiClient';
import { useToast } from '../../context/ToastContext';

const idOf = (value) => String(value?.id || value?._id || value || '');
const nameOf = (value) => value?.fullName || value?.name || 'Team member';
const initialsOf = (value) => nameOf(value).split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || '?';
const dateTime = (value) => value ? new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '';
const dateOnly = (value) => value ? new Date(value).toLocaleDateString() : 'Not set';
const activityTitle = (entry) => ({
  'task.created': 'Task created', 'task.updated': 'Task details updated', 'task.assigned': 'Task assigned',
  'task.reassigned': 'Assignees changed', 'task.status_changed': 'Status changed', 'task.handoff_requested': 'Reassignment requested',
  'task.review_approved': 'Task approved', 'task.review_rejected': 'Task returned for rework',
}[entry.action] || entry.action.replace(/^task\./, '').replaceAll('_', ' '));

export function TaskDetailsModal({ isOpen, onClose, task, project, canComment = true, canUpload = true, fullPage = false }) {
  const { showToast } = useToast();
  const [messages, setMessages] = useState([]);
  const [activity, setActivity] = useState([]);
  const [files, setFiles] = useState([]);
  const [discussionPage, setDiscussionPage] = useState(1);
  const [hasMoreDiscussion, setHasMoreDiscussion] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [rightTab, setRightTab] = useState('comments');
  const [mobileSection, setMobileSection] = useState('discussion');
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [mentions, setMentions] = useState([]);
  const [mentionQuery, setMentionQuery] = useState(null);
  const [mentionStart, setMentionStart] = useState(-1);
  const [loadingDiscussion, setLoadingDiscussion] = useState(false);
  const [loadingActivity, setLoadingActivity] = useState(false);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [sending, setSending] = useState(false);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [fileToDelete, setFileToDelete] = useState(null);
  const [deletingFile, setDeletingFile] = useState(false);
  const messageInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const taskId = idOf(task);
  const people = useMemo(() => [...new Map([...(project?.teamMembers || []), ...(task?.assignedTo || []), ...(project?.admins || []), project?.projectManager]
    .filter((person) => person && typeof person === 'object' && (person.fullName || person.name) && person.accountStatus !== 'Inactive')
    .map((person) => [idOf(person), person])).values()], [project, task]);
  const mentionMatches = useMemo(() => {
    if (mentionQuery === null) return [];
    const query = mentionQuery.trim().toLocaleLowerCase();
    return people.filter((person) => !query || nameOf(person).toLocaleLowerCase().includes(query) || String(person.employeeId || '').toLocaleLowerCase().includes(query)).slice(0, 8);
  }, [mentionQuery, people]);
  const visibleMessages = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return query ? messages.filter((item) => `${item.message} ${nameOf(item.author)}`.toLocaleLowerCase().includes(query)) : messages;
  }, [messages, search]);

  const loadDiscussion = async ({ page = 1, append = false } = {}) => {
    if (!taskId) return;
    setLoadingDiscussion(true);
    try {
      const response = await taskService.discussion(taskId, { page, limit: 25 });
      setMessages((current) => append ? [...(response?.data || []), ...current] : (response?.data || []));
      setDiscussionPage(page);
      setHasMoreDiscussion(page < (response?.meta?.totalPages || 0));
      if (!append) setUnreadCount(response?.meta?.unreadCount || 0);
    } catch (error) { showToast(extractApiError(error, 'Could not load task discussion.'), 'error'); }
    finally { setLoadingDiscussion(false); }
  };

  const markDiscussionRead = async () => {
    if (!unreadCount || !taskId) return;
    try { await taskService.markDiscussionRead(taskId); setUnreadCount(0); }
    catch (error) { showToast(extractApiError(error, 'Could not update discussion read status.'), 'error'); }
  };

  const loadActivity = async () => {
    if (!taskId) return;
    setLoadingActivity(true);
    try { setActivity((await taskService.activity(taskId))?.data?.activity || []); }
    catch (error) { showToast(extractApiError(error, 'Could not load task updates.'), 'error'); }
    finally { setLoadingActivity(false); }
  };

  const loadFiles = async () => {
    if (!taskId) return;
    setLoadingFiles(true);
    try { setFiles((await taskService.files(taskId))?.data?.files || []); }
    catch (error) { showToast(extractApiError(error, 'Could not load task attachments.'), 'error'); }
    finally { setLoadingFiles(false); }
  };

  useEffect(() => {
    if (!isOpen || !taskId) return;
    setRightTab('comments');
    setMobileSection('discussion');
    setSearch('');
    loadDiscussion();
    loadFiles();
  }, [isOpen, taskId]);

  useEffect(() => { if (isOpen && rightTab === 'updates') loadActivity(); }, [isOpen, rightTab, taskId]);
  useEffect(() => () => { if (preview?.url) URL.revokeObjectURL(preview.url); }, [preview?.url]);

  const post = async () => {
    if (!message.trim()) return;
    setSending(true);
    try {
      await taskService.postMessage(taskId, { message: message.trim(), parentId: replyTo?.id || null, mentions });
      setMessage(''); setReplyTo(null); setMentions([]); setMentionQuery(null);
      showToast('Message posted');
      await loadDiscussion();
    } catch (error) { showToast(extractApiError(error, 'Could not post the message.'), 'error'); }
    finally { setSending(false); }
  };

  const handleMessageChange = (event) => {
    const value = event.target.value;
    const cursor = event.target.selectionStart ?? value.length;
    setMessage(value);
    setMentions((current) => current.filter((personId) => {
      const person = people.find((item) => idOf(item) === personId);
      return person && value.includes(`@${nameOf(person)}`);
    }));
    const match = value.slice(0, cursor).match(/(^|[\s(])@([^\s@]*)$/);
    if (!match) { setMentionQuery(null); setMentionStart(-1); return; }
    setMentionQuery(match[2]);
    setMentionStart(cursor - match[0].length + match[1].length);
  };

  const selectMention = (person) => {
    if (mentionStart < 0) return;
    const cursor = messageInputRef.current?.selectionStart ?? message.length;
    const inserted = `@${nameOf(person)} `;
    setMessage(`${message.slice(0, mentionStart)}${inserted}${message.slice(cursor)}`);
    setMentions((current) => current.includes(idOf(person)) ? current : [...current, idOf(person)]);
    setMentionQuery(null); setMentionStart(-1);
    requestAnimationFrame(() => {
      const input = messageInputRef.current;
      if (!input) return;
      const nextCursor = mentionStart + inserted.length;
      input.focus(); input.setSelectionRange(nextCursor, nextCursor);
    });
  };

  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try { await taskService.uploadFile(taskId, file); showToast('Attachment uploaded'); await loadFiles(); }
    catch (error) { showToast(extractApiError(error, 'Could not upload this attachment.'), 'error'); }
    finally { setUploading(false); event.target.value = ''; }
  };

  const openPreview = async (file) => {
    try {
      const blob = await taskService.downloadFile(taskId, idOf(file));
      setPreview({ name: file.originalName, mimeType: file.mimeType, url: URL.createObjectURL(blob) });
    } catch (error) { showToast(extractApiError(error, 'Could not preview this attachment.'), 'error'); }
  };

  const download = async (file) => {
    try {
      const blob = await taskService.downloadFile(taskId, idOf(file));
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a'); anchor.href = url; anchor.download = file.originalName; anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) { showToast(extractApiError(error, 'Could not download this attachment.'), 'error'); }
  };

  const deleteFile = async () => {
    if (!fileToDelete) return;
    setDeletingFile(true);
    try {
      await taskService.deleteFile(taskId, idOf(fileToDelete));
      setFiles((current) => current.filter((file) => idOf(file) !== idOf(fileToDelete)));
      showToast('Attachment deleted');
      setFileToDelete(null);
    } catch (error) {
      showToast(extractApiError(error, 'Could not delete this attachment.'), 'error');
    } finally { setDeletingFile(false); }
  };

  const copyMessage = async (text) => {
    try { await navigator.clipboard.writeText(text); showToast('Message copied', 'info'); }
    catch { showToast('Could not copy the message.', 'error'); }
  };

  const status = task?.status || 'Initiated';
  const isImage = preview?.mimeType?.startsWith('image/');
  const isPdf = preview?.mimeType === 'application/pdf' || preview?.name?.toLowerCase().endsWith('.pdf');

  const workspace = !task ? null : <div className="grid h-[calc(100dvh-12rem)] min-h-[560px] grid-cols-1 overflow-hidden rounded-2xl border border-hairline bg-card shadow-md xl:grid-cols-[minmax(0,48fr)_minmax(0,52fr)]">
    <aside className={`${mobileSection === 'overview' ? 'flex' : 'hidden'} min-h-0 flex-col border-b border-hairline bg-subtle/50 xl:flex xl:border-b-0 xl:border-r`}>
      <div className="flex items-center justify-between border-b border-hairline px-4 py-2.5 xl:hidden"><span className="text-[10px] font-bold uppercase tracking-wider text-muted">Task overview</span><button type="button" onClick={() => setMobileSection('discussion')} className="rounded-lg border border-hairline bg-card px-2.5 py-1.5 text-[10px] font-semibold text-ink">Comments and updates</button></div>
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-5 lg:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-accent">Task overview</p><h1 className="mt-1 break-words text-xl font-bold tracking-tight text-ink sm:text-2xl">{task.title}</h1><p className="mt-1 break-all font-mono text-[10px] text-muted">Task ID · {taskId}</p></div>
          <StatusBadge status={status} />
        </div>

        <div className="flex flex-wrap items-center gap-2"><PriorityBadge priority={task.priority} size="sm" /><span className="inline-flex items-center gap-1.5 rounded-md border border-hairline bg-card px-2.5 py-1 text-xs text-muted"><CalendarDays className="h-3.5 w-3.5" />Due {dateOnly(task.dueDate)}</span></div>

        <section className="rounded-xl border border-hairline bg-card p-4">
          <h2 className="text-[10px] font-bold uppercase tracking-wider text-muted">Assigned to</h2>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {(task.assignedTo || []).length ? (task.assignedTo || []).map((person) => <div key={idOf(person)} className="flex items-center gap-2 rounded-full border border-hairline bg-subtle px-2 py-1" title={nameOf(person)}><Avatar person={person} size="sm" /><span className="max-w-32 truncate text-xs font-medium text-ink">{nameOf(person)}</span></div>) : <span className="text-xs text-muted">No assignees</span>}
          </div>
        </section>

        <section className="space-y-2"><h2 className="text-[10px] font-bold uppercase tracking-wider text-muted">Description</h2><p className="whitespace-pre-wrap text-sm leading-6 text-ink">{task.description || 'No description provided.'}</p></section>

        <section className="grid grid-cols-2 gap-2">
          <Info label="Project" value={task.project?.name || project?.name || '—'} />
          <Info label="Project code" value={task.project?.code || project?.code || '—'} />
          <Info label="Created by" value={nameOf(task.createdBy)} />
          <Info label="Last updated" value={dateTime(task.updatedAt) || '—'} />
        </section>

        <section className="space-y-3 border-t border-divider pt-4">
          <div className="flex items-center justify-between gap-2"><div><h2 className="text-sm font-bold text-ink">Attachments</h2><p className="mt-0.5 text-[10px] text-muted">Task files and drawings</p></div>{canUpload && <Button size="xs" variant="secondary" icon={Upload} disabled={uploading} isLoading={uploading} onClick={() => fileInputRef.current?.click()}>Add file</Button>}<input ref={fileInputRef} type="file" className="hidden" accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx,.dwg,.dxf" onChange={upload} /></div>
          {loadingFiles ? <Loading label="Loading attachments…" /> : files.length ? <div className="space-y-2">{files.map((file) => <div key={idOf(file)} className="flex min-w-0 items-center gap-2.5 rounded-xl border border-hairline bg-subtle/50 p-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent"><FileText className="h-5 w-5" /></span><button type="button" onClick={() => openPreview(file)} className="min-w-0 flex-1 text-left"><p className="truncate text-xs font-semibold text-ink" title={file.originalName}>{file.originalName}</p><p className="mt-0.5 text-[10px] text-muted">{formatSize(file.size)} · {nameOf(file.uploadedBy)}</p></button><div className="flex shrink-0 items-center gap-1"><button type="button" onClick={() => setFileToDelete(file)} disabled={!canUpload} className="rounded-full p-2 text-muted transition-colors hover:bg-danger-soft hover:text-danger-text disabled:cursor-not-allowed disabled:opacity-40" aria-label={`Delete ${file.originalName}`} title="Delete"><Trash2 className="h-4 w-4" /></button><button type="button" onClick={() => download(file)} className="rounded-full p-2 text-muted transition-colors hover:bg-card hover:text-ink" aria-label={`Download ${file.originalName}`} title="Download"><Download className="h-4 w-4" /></button></div></div>)}</div> : <div className="rounded-lg border border-dashed border-hairline p-4 text-center"><Paperclip className="mx-auto h-4 w-4 text-muted" /><p className="mt-1 text-xs text-muted">No attachments yet</p></div>}
          <p className="text-[10px] leading-relaxed text-muted">PDF, images, Office files, DWG and DXF · maximum 25 MB.</p>
        </section>
      </div>
    </aside>

    <section className={`${mobileSection === 'discussion' ? 'flex' : 'hidden'} min-h-0 flex-col bg-card xl:flex`}>
      <div className="flex items-center gap-2 border-b border-hairline bg-card px-4 py-3 sm:px-5">
        <div className="flex flex-1 items-center gap-1 rounded-lg bg-subtle p-1" role="tablist" aria-label="Task conversation sections">
          <button type="button" role="tab" aria-selected={rightTab === 'comments'} onClick={() => setRightTab('comments')} className={`flex items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${rightTab === 'comments' ? 'bg-card text-ink shadow-sm' : 'text-muted hover:text-ink'}`}><MessageCircle className="h-3.5 w-3.5" />Comments{unreadCount > 0 && <span className="rounded-full bg-accent px-1.5 py-0.5 text-[9px] text-white">{unreadCount}</span>}</button>
          <button type="button" role="tab" aria-selected={rightTab === 'updates'} onClick={() => setRightTab('updates')} className={`flex items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${rightTab === 'updates' ? 'bg-card text-ink shadow-sm' : 'text-muted hover:text-ink'}`}><Activity className="h-3.5 w-3.5" />Updates</button>
        </div>
        {rightTab === 'comments' && <label className="relative hidden min-w-40 flex-[0.6] sm:block"><Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-muted" /><input aria-label="Search comments" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search messages" className="w-full rounded-lg border border-input-border bg-input-bg py-1.5 pl-8 pr-2 text-xs text-ink placeholder:text-input-placeholder focus:border-accent focus:outline-none" /></label>}
        <button type="button" onClick={() => setMobileSection('overview')} className="rounded-lg border border-hairline px-2.5 py-2 text-[10px] font-semibold text-muted xl:hidden">Overview</button>
      </div>

      {rightTab === 'comments' ? <>
        <label className="relative border-b border-divider px-4 py-2 sm:hidden"><Search className="pointer-events-none absolute left-6 top-4 h-3.5 w-3.5 text-muted" /><input aria-label="Search comments" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search messages" className="w-full rounded-lg border border-input-border bg-input-bg py-2 pl-8 pr-3 text-xs text-ink placeholder:text-input-placeholder focus:border-accent focus:outline-none" /></label>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5" aria-busy={loadingDiscussion} onPointerDown={markDiscussionRead}>
          {hasMoreDiscussion && <button type="button" onClick={() => loadDiscussion({ page: discussionPage + 1, append: true })} disabled={loadingDiscussion} className="mx-auto block rounded-md px-3 py-1.5 text-[11px] font-semibold text-accent hover:bg-accent/10">Load older messages</button>}
          {loadingDiscussion && !messages.length ? <Loading label="Loading discussion…" /> : visibleMessages.length ? visibleMessages.map((item) => <MessageCard key={idOf(item)} item={item} onReply={() => { setReplyTo(item); messageInputRef.current?.focus(); }} onCopy={() => copyMessage(item.message)} />) : <div className="grid min-h-48 place-items-center text-center"><div><MessageCircle className="mx-auto h-6 w-6 text-muted" /><p className="mt-2 text-sm font-semibold text-ink">{search ? 'No messages match your search' : 'No comments yet'}</p><p className="mt-1 text-xs text-muted">{search ? 'Try a different search term.' : 'Start the task conversation below.'}</p></div></div>}
        </div>

        {canComment && <div className="relative shrink-0 border-t border-hairline bg-subtle/70 p-3 sm:p-4">
          {replyTo && <div className="mb-2 flex items-center justify-between rounded-lg border border-hairline bg-card px-3 py-2 text-[11px] text-muted"><span>Replying to <b className="text-ink">{nameOf(replyTo.author)}</b></span><button type="button" onClick={() => setReplyTo(null)} className="font-semibold text-accent">Cancel</button></div>}
          <div className="relative flex items-end gap-2 rounded-xl border border-input-border bg-input-bg p-2 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/15">
            <Textarea ref={messageInputRef} label={null} rows={2} maxLength={5000} value={message} onChange={handleMessageChange} onKeyDown={(event) => { if (event.key === 'Escape') setMentionQuery(null); if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); post(); } }} placeholder="Write a message… Type @ to mention" className="min-h-12 resize-none border-0 bg-transparent px-2 py-1.5 shadow-none focus:bg-transparent focus:ring-0" containerClassName="min-w-0 flex-1 space-y-0" />
            <button type="button" title="Attach task file" aria-label="Attach task file" onClick={() => fileInputRef.current?.click()} className="mb-1 rounded-lg p-2 text-muted hover:bg-subtle hover:text-ink"><Paperclip className="h-4 w-4" /></button>
            <Button size="xs" icon={Send} disabled={!message.trim() || sending} isLoading={sending} aria-label="Send message" onClick={post}>Send</Button>
            {mentionQuery !== null && <div className="absolute bottom-full left-2 right-2 z-40 mb-2 max-h-52 overflow-y-auto rounded-xl border border-hairline bg-card py-1 shadow-xl" role="listbox" aria-label="Project members to mention">{mentionMatches.length ? mentionMatches.map((person) => <button key={idOf(person)} type="button" role="option" aria-selected={mentions.includes(idOf(person))} onMouseDown={(event) => event.preventDefault()} onClick={() => selectMention(person)} className="flex w-full items-center gap-2.5 px-3 py-2 text-left hover:bg-row-hover"><Avatar person={person} size="sm" /><span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold text-ink">{nameOf(person)}</span><span className="block truncate text-[10px] text-muted">{person.designation || person.role || 'Project member'}</span></span><span className="text-[10px] text-muted">{person.employeeId || ''}</span></button>) : <p className="px-3 py-2 text-xs text-muted">No matching project members.</p>}</div>}
          </div>
          {mentions.length > 0 && <div className="mt-2 flex flex-wrap gap-1">{mentions.map((personId) => { const person = people.find((item) => idOf(item) === personId); return person ? <span key={personId} className="rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 text-[10px] text-accent">@{nameOf(person)}</span> : null; })}</div>}
          <p className="mt-1.5 text-right text-[9px] text-muted">Ctrl/⌘ + Enter to send</p>
        </div>}
      </> : <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:p-5" aria-busy={loadingActivity}>{loadingActivity ? <Loading label="Loading updates…" /> : activity.length ? activity.map((entry) => <div key={idOf(entry)} className="flex gap-3 rounded-xl border border-hairline bg-subtle/45 p-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent/10 text-accent"><Activity className="h-4 w-4" /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-1"><p className="text-xs font-semibold text-ink">{activityTitle(entry)}</p><time className="text-[10px] text-muted">{dateTime(entry.createdAt)}</time></div><p className="mt-1 text-[11px] text-muted">{nameOf(entry.actor)}</p>{entry.details?.before?.status && <p className="mt-2 text-xs text-ink">{entry.details.before.status} <span className="text-muted">→</span> {entry.details.after?.status}</p>}{entry.details?.remark && <p className="mt-2 rounded-lg border border-hairline bg-card px-3 py-2 text-xs leading-relaxed text-ink">{entry.details.remark}</p>}{entry.details?.before?.dueDate && <p className="mt-1 text-[11px] text-muted">Due date changed from {dateOnly(entry.details.before.dueDate)} to {dateOnly(entry.details.after?.dueDate)}</p>}</div></div>) : <div className="grid min-h-48 place-items-center text-center"><div><Activity className="mx-auto h-6 w-6 text-muted" /><p className="mt-2 text-sm font-semibold text-ink">No updates recorded yet</p></div></div>}</div>}
    </section>
  </div>;

  const previewDialog = <Modal isOpen={Boolean(preview)} onClose={() => setPreview(null)} title={preview?.name || 'Attachment preview'} maxWidth="max-w-5xl">
    {preview && (isImage ? <img src={preview.url} alt={preview.name} className="mx-auto max-h-[68dvh] max-w-full rounded-lg object-contain" /> : isPdf ? <iframe title={preview.name} src={preview.url} className="h-[68dvh] w-full rounded-lg border border-hairline" /> : <div className="py-10 text-center"><FileText className="mx-auto h-8 w-8 text-muted" /><p className="mt-3 text-sm font-semibold text-ink">Preview is not available for this file type.</p><p className="mt-1 text-xs text-muted">Download the file to open it.</p></div>)}
  </Modal>;
  if (fullPage) return <>{workspace}{previewDialog}<ConfirmDialog isOpen={Boolean(fileToDelete)} onClose={() => !deletingFile && setFileToDelete(null)} onConfirm={deleteFile} title="Delete attachment?" message={`This will permanently delete “${fileToDelete?.originalName || ''}” from this task.`} confirmText="Delete attachment" isLoading={deletingFile} /></>;
  return <><Modal isOpen={isOpen} onClose={onClose} title={task?.title || 'Task details'} subtitle={`${task?.project?.code || project?.code || ''} · Task workspace`} maxWidth="max-w-6xl">{workspace}</Modal>{previewDialog}<ConfirmDialog isOpen={Boolean(fileToDelete)} onClose={() => !deletingFile && setFileToDelete(null)} onConfirm={deleteFile} title="Delete attachment?" message={`This will permanently delete “${fileToDelete?.originalName || ''}” from this task.`} confirmText="Delete attachment" isLoading={deletingFile} /></>;
}

function MessageCard({ item, onReply, onCopy }) {
  return <article className="group flex gap-2.5 sm:gap-3">
    <Avatar person={item.author} size="md" />
    <div className="min-w-0 flex-1 rounded-xl border border-hairline bg-subtle/55 px-3 py-2.5 sm:px-4">
      <div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="truncate text-xs font-bold text-ink">{nameOf(item.author)}</p><time className="mt-0.5 block text-[10px] text-muted">{dateTime(item.createdAt)}</time></div><Dropdown portal align="right" widthClass="w-40" className="shrink-0" trigger={({ open, toggle }) => <button type="button" onClick={toggle} aria-label="Message actions" aria-expanded={open} className="rounded-md p-1 text-muted opacity-100 hover:bg-card hover:text-ink sm:opacity-0 sm:group-hover:opacity-100"><MoreHorizontal className="h-4 w-4" /></button>}>
        {({ close }) => <div className="p-1"><button type="button" onClick={() => { close(); onReply(); }} className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs text-ink hover:bg-row-hover"><MessageCircle className="h-3.5 w-3.5" />Reply</button><button type="button" onClick={() => { close(); onCopy(); }} className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs text-ink hover:bg-row-hover"><Clipboard className="h-3.5 w-3.5" />Copy message</button></div>}
      </Dropdown></div>
      {item.parent && <div className="mt-2 rounded-md border-l-2 border-accent/60 bg-card/70 px-2.5 py-1.5 text-[10px] text-muted">Replying to {nameOf(item.parent.author)}: <span className="text-ink">{item.parent.message}</span></div>}
      <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-5 text-ink">{item.message}</p>
      {item.mentions?.length > 0 && <p className="mt-2 text-[10px] text-accent">Mentioned {item.mentions.map(nameOf).join(', ')}</p>}
      <button type="button" onClick={onReply} className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-accent hover:underline"><MessageCircle className="h-3 w-3" />Reply</button>
    </div>
  </article>;
}

function Avatar({ person, size = 'md' }) {
  const sizeClass = size === 'sm' ? 'h-7 w-7 text-[9px]' : 'h-8 w-8 text-[10px]';
  return <span className={`grid ${sizeClass} shrink-0 place-items-center rounded-full border border-accent/25 bg-accent/10 font-bold text-accent`} title={nameOf(person)}>{initialsOf(person)}</span>;
}

function Info({ label, value }) { return <div className="min-w-0 rounded-lg border border-hairline bg-card p-2.5"><p className="text-[9px] font-bold uppercase tracking-wider text-muted">{label}</p><p className="mt-1 truncate text-xs font-medium text-ink" title={value}>{value || '—'}</p></div>; }
function Loading({ label = 'Loading…' }) { return <div className="grid min-h-32 place-items-center text-xs text-muted">{label}</div>; }
function formatSize(bytes = 0) { return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`; }

export default TaskDetailsModal;
