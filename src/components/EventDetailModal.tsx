import React, { useCallback, useEffect, useState } from 'react';
import {
  Ban,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  KeyRound,
  Lock,
  MapPin,
  ShieldCheck,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  getEventCategoryMeta,
  type EventResponse,
  type ParticipantResponse,
} from '../types/api';
import { formatDateTime, getInitials } from '../utils/format';

interface EventDetailModalProps {
  eventId: string | null;
  onClose: () => void;
  onEdit: (event: EventResponse) => void;
}

export const EventDetailModal: React.FC<EventDetailModalProps> = ({
  eventId,
  onClose,
  onEdit,
}) => {
  const { user, service, toast, triggerRefresh, refreshVersion } = useApp();
  const [event, setEvent] = useState<EventResponse | null>(null);
  const [participants, setParticipants] = useState<ParticipantResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [inviteCode, setInviteCode] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!eventId) return;
    setLoading(true);
    try {
      const [ev, parts] = await Promise.all([
        service.getEventDetails(eventId),
        service.getEventParticipants(eventId).catch(() => []),
      ]);
      setEvent(ev);
      setParticipants(parts);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to load event', 'error');
      onClose();
    } finally {
      setLoading(false);
    }
  }, [eventId, service, toast, onClose]);

  useEffect(() => {
    setInviteCode(null);
    if (eventId) {
      loadData();
    }
  }, [eventId, refreshVersion, loadData]);

  if (!eventId) return null;

  const isOrganizer = Boolean(event && user && event.creatorId === user.userId);
  const myParticipation = participants.find((p) => p.userId === user?.userId);
  const approvedList = participants.filter((p) => p.status === 'APPROVED');
  const pendingList = participants.filter((p) => p.status === 'PENDING');
  const rejectedList = participants.filter((p) => p.status === 'REJECTED');

  const isFull =
    event?.maxParticipants != null && approvedList.length >= event.maxParticipants;

  const handleJoin = async () => {
    if (!event) return;
    setBusyAction('join');
    try {
      await service.joinEvent(event.id);
      toast(
        event.eventType === 'OPEN'
          ? 'Joined event!'
          : 'Join request sent — awaiting organizer approval.',
        'success'
      );
      triggerRefresh();
      await loadData();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not join event', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleLeave = async () => {
    if (!event) return;
    setBusyAction('leave');
    try {
      await service.leaveEvent(event.id);
      toast('You left the event.', 'info');
      triggerRefresh();
      await loadData();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not leave event', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleModerate = async (targetUserId: string, status: 'APPROVED' | 'REJECTED') => {
    if (!event) return;
    setBusyAction(`mod-${targetUserId}`);
    try {
      await service.updateParticipant(event.id, targetUserId, status);
      toast(`Participant ${status.toLowerCase()}.`, 'success');
      triggerRefresh();
      await loadData();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to update participant', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleComplete = async () => {
    if (!event) return;
    setBusyAction('complete');
    try {
      await service.completeEvent(event.id);
      toast('Event marked as COMPLETED.', 'success');
      triggerRefresh();
      await loadData();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to complete event', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleCancel = async () => {
    if (!event) return;
    setBusyAction('cancel');
    try {
      await service.cancelEvent(event.id);
      toast('Event cancelled.', 'info');
      triggerRefresh();
      await loadData();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to cancel event', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleGenerateInvite = async () => {
    if (!event) return;
    setBusyAction('token');
    try {
      const res = await service.generateToken('JOIN_EVENT', event.id);
      setInviteCode(res.token);
      toast('Invite token generated!', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not generate invite token', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const catMeta = event ? getEventCategoryMeta(event.category) : null;

  return (
    <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--outline)] bg-[var(--surface)] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--outline)] px-6 py-4">
          <div className="min-w-0">
            {event && catMeta && (
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${catMeta.badge}`}
                >
                  {catMeta.label}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--outline)] bg-[var(--bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                  {event.eventType === 'OPEN' ? (
                    <>
                      <ShieldCheck className="h-3 w-3 text-emerald-500" /> Open
                    </>
                  ) : (
                    <>
                      <Lock className="h-3 w-3 text-amber-500" /> Closed
                    </>
                  )}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    event.eventStatus === 'UPCOMING'
                      ? 'bg-emerald-500/15 text-emerald-500'
                      : event.eventStatus === 'COMPLETED'
                      ? 'bg-indigo-500/15 text-indigo-400'
                      : 'bg-rose-500/15 text-rose-500'
                  }`}
                >
                  {event.eventStatus}
                </span>
                {isOrganizer && (
                  <span className="rounded-full bg-indigo-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    Organizer
                  </span>
                )}
              </div>
            )}
            <h2 className="text-xl font-bold leading-snug">
              {loading && !event ? 'Loading event...' : event?.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--elevated)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        {event && (
          <div className="flex-1 space-y-5 overflow-y-auto p-6">
            {event.description && (
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {event.description}
              </p>
            )}

            <div className="grid gap-3 rounded-2xl border border-[var(--outline)] bg-[var(--bg)]/60 p-4 sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 text-indigo-500 shrink-0" />
                <div>
                  <div className="text-[11px] font-semibold uppercase text-[var(--text-secondary)]">
                    Start Time
                  </div>
                  <div className="text-sm font-medium">{formatDateTime(event.startTime)}</div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 text-indigo-500 shrink-0" />
                <div>
                  <div className="text-[11px] font-semibold uppercase text-[var(--text-secondary)]">
                    Location
                  </div>
                  <div className="text-sm font-medium">{event.locationName}</div>
                  <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                    {event.latitude.toFixed(4)}, {event.longitude.toFixed(4)}
                  </div>
                </div>
              </div>
            </div>

            {/* Capacity bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                  <Users className="h-4 w-4 text-indigo-500" />
                  Capacity ({approvedList.length}
                  {event.maxParticipants != null ? ` / ${event.maxParticipants}` : ''} approved)
                </span>
                {pendingList.length > 0 && (
                  <span className="text-amber-500">{pendingList.length} pending approval</span>
                )}
              </div>
              {event.maxParticipants != null && (
                <div className="h-2 overflow-hidden rounded-full bg-[var(--elevated)]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-blue-500 transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round((approvedList.length / event.maxParticipants) * 100)
                      )}%`,
                    }}
                  />
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              {!isOrganizer && event.eventStatus === 'UPCOMING' && (
                <>
                  {!myParticipation || myParticipation.status === 'REJECTED' ? (
                    <button
                      disabled={isFull || busyAction === 'join'}
                      onClick={handleJoin}
                      className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 hover:brightness-110 disabled:opacity-50 cursor-pointer"
                    >
                      <UserPlus className="h-4 w-4" />
                      {isFull
                        ? 'Event Full'
                        : event.eventType === 'OPEN'
                        ? 'Join Event'
                        : 'Request to Join'}
                    </button>
                  ) : (
                    <>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
                          myParticipation.status === 'APPROVED'
                            ? 'bg-emerald-500/15 text-emerald-500'
                            : 'bg-amber-500/15 text-amber-500'
                        }`}
                      >
                        <UserCheck className="h-4 w-4" />
                        {myParticipation.status === 'APPROVED'
                          ? "You're Attending"
                          : 'Approval Pending'}
                      </span>
                      <button
                        disabled={busyAction === 'leave'}
                        onClick={handleLeave}
                        className="flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/20 cursor-pointer"
                      >
                        <UserMinus className="h-4 w-4" />
                        Leave Event
                      </button>
                    </>
                  )}
                </>
              )}

              {isOrganizer && event.eventStatus === 'UPCOMING' && (
                <>
                  <button
                    onClick={() => onEdit(event)}
                    className="flex items-center gap-1.5 rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2 text-xs font-semibold hover:border-indigo-500 cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5 text-indigo-500" />
                    Edit Event
                  </button>
                  <button
                    disabled={busyAction === 'complete'}
                    onClick={handleComplete}
                    className="flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-500 hover:bg-emerald-500/20 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mark Completed
                  </button>
                  <button
                    disabled={busyAction === 'cancel'}
                    onClick={handleCancel}
                    className="flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/20 cursor-pointer"
                  >
                    <Ban className="h-3.5 w-3.5" />
                    Cancel Event
                  </button>
                </>
              )}

              {event.eventStatus === 'UPCOMING' && (
                <button
                  disabled={busyAction === 'token'}
                  onClick={handleGenerateInvite}
                  className="ml-auto flex items-center gap-1.5 rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <KeyRound className="h-3.5 w-3.5 text-indigo-500" />
                  Share Invite Code
                </button>
              )}
            </div>

            {inviteCode && (
              <div className="flex items-center justify-between rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2.5 text-xs">
                <div>
                  <span className="font-semibold text-indigo-400">Shareable Event Token: </span>
                  <code className="font-mono font-bold text-[var(--text-primary)]">{inviteCode}</code>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(inviteCode);
                    toast('Invite token copied!', 'success');
                  }}
                  className="flex items-center gap-1 rounded-lg bg-indigo-500 px-2.5 py-1 font-semibold text-white cursor-pointer"
                >
                  <Copy className="h-3 w-3" /> Copy
                </button>
              </div>
            )}

            {/* Pending Approvals (Organizer Moderation) */}
            {isOrganizer && pendingList.length > 0 && (
              <div className="space-y-2 rounded-2xl border border-amber-500/30 bg-amber-500/8 p-4">
                <div className="text-xs font-bold uppercase tracking-wide text-amber-500">
                  Pending Join Requests ({pendingList.length})
                </div>
                <div className="space-y-2">
                  {pendingList.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/20 text-xs font-bold text-amber-500">
                          {getInitials(p.username)}
                        </div>
                        <div>
                          <div className="text-sm font-semibold">@{p.username}</div>
                          <div className="text-[11px] text-[var(--text-secondary)]">
                            Requested {formatDateTime(p.joinedAt)}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          disabled={busyAction === `mod-${p.userId}`}
                          onClick={() => handleModerate(p.userId, 'APPROVED')}
                          className="flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-xs font-semibold text-white hover:brightness-110 cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button
                          disabled={busyAction === `mod-${p.userId}`}
                          onClick={() => handleModerate(p.userId, 'REJECTED')}
                          className="flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-xs font-semibold text-rose-500 hover:bg-rose-500/25 cursor-pointer"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Approved Participants Roster */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                Participants ({approvedList.length})
              </div>
              {approvedList.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--outline)] p-4 text-center text-xs text-[var(--text-secondary)]">
                  No approved participants yet.
                </div>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {approvedList.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-xl border border-[var(--outline)] bg-[var(--bg)]/60 px-3 py-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-bold text-indigo-400">
                          {getInitials(p.username)}
                        </div>
                        <div>
                          <div className="text-xs font-semibold">@{p.username}</div>
                          <div className="text-[10px] text-[var(--text-secondary)]">
                            {p.userId === event.creatorId ? 'Organizer · Auto-approved' : 'Approved'}
                          </div>
                        </div>
                      </div>
                      {isOrganizer && p.userId !== event.creatorId && event.eventStatus === 'UPCOMING' && (
                        <button
                          onClick={() => handleModerate(p.userId, 'REJECTED')}
                          title="Remove participant"
                          className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-rose-500/15 hover:text-rose-500 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {isOrganizer && rejectedList.length > 0 && (
                <div className="pt-2 text-[11px] text-[var(--text-secondary)]">
                  Declined: {rejectedList.map((r) => `@${r.username}`).join(', ')}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
