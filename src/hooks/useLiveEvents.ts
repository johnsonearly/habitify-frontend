import { useEffect, useReducer, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { changeParticipation, dressAvatar, getLeaderboard, getLiveEvents, getPublicEvents, joinEvent, leaveEvent } from "../api/services/events.service";
import { queryError, toApiError } from "../api/errors";
import { themeOf } from "../components/event/themes";
import { rememberedEvents } from "../utils/eventNews";
import { statusOn } from "../utils/events";
import { queryKeys } from "./queryKeys";
import type { EventChoice, Lane, LiveEvent } from "../types";

/** Every event this version of the website can show. A backend from before there was a date to join can't play this game yet, so its events stay out. Events are an extra, so a failure is for the event's own page to mention. */
const shown = (events: LiveEvent[] | null | undefined) =>
  (events ?? []).filter(({ theme, opensOn }) => themeOf(theme) && opensOn).map((event) => ({ ...event, status: statusOn(event) }));

/** After a countdown. The status follows the clock, so it's read again even if the answer is the same as before. */
const useAgain = (refetch: () => unknown) => {
  const [, reread] = useReducer((n: number) => n + 1, 0);
  return () => {
    reread();
    void refetch();
  };
};

export const useLiveEvents = () => {
  const query = useQuery({ queryKey: queryKeys.events, queryFn: getLiveEvents });
  return {
    events: shown(query.data),
    isLoading: query.isPending,
    error: queryError(query),
    refetch: useAgain(query.refetch),
  };
};

/** What every visitor can see. It starts from what this browser heard last time. */
export const usePublicEvents = () => {
  const [remembered] = useState(rememberedEvents);
  const { data, isPending, refetch } = useQuery({ queryKey: queryKeys.publicEvents, queryFn: getPublicEvents, retry: false });
  return { events: shown(data ?? remembered), isLoading: isPending, refetch: useAgain(refetch) };
};

const ORDER = ["ACTIVE", "REGISTRATION", "UPCOMING", "ENDED", "EXPIRED"];

const WAIT_MS = 800;

/** The event the homepage mentions, if there is one. A first visit waits a moment for it, so its banner doesn't push the page down. */
export const useHomepageEvent = () => {
  const { events, isLoading, refetch } = usePublicEvents();
  const [isFirst] = useState(() => rememberedEvents() === null);
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setWaited(true), WAIT_MS);
    return () => window.clearTimeout(timer);
  }, []);
  return { isWaiting: isLoading && isFirst && !waited, event: [...events].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status))[0] ?? null, refetch };
};

export const useTakePart = (eventId: string) => {
  const queryClient = useQueryClient();
  const show = (event: LiveEvent) =>
    queryClient.setQueryData<LiveEvent[]>(queryKeys.events, (events) => events?.map((old) => (old.id === event.id ? event : old)));
  // Also after a refusal: it usually means another tab was first. Joining can bring XP for what was done today.
  const onSettled = () =>
    Promise.all([queryKeys.events, queryKeys.user].map((queryKey) => queryClient.invalidateQueries({ queryKey })));
  const join = useMutation({ mutationFn: (choice: EventChoice) => joinEvent(eventId, choice), onSuccess: show, onSettled });
  const change = useMutation({ mutationFn: (choice: EventChoice) => changeParticipation(eventId, choice), onSuccess: show, onSettled });
  const leave = useMutation({ mutationFn: () => leaveEvent(eventId), onSettled });
  const error = join.error ?? change.error ?? leave.error;
  return {
    join: join.mutateAsync,
    change: change.mutateAsync,
    leave: leave.mutateAsync,
    isSaving: join.isPending || change.isPending || leave.isPending,
    error: error ? toApiError(error) : null,
  };
};

/** Puts something on. It shows right away and goes back if it isn't saved. */
export const useDress = (eventId: string) => {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (choices: Parameters<typeof dressAvatar>[1]) => dressAvatar(eventId, choices),
    scope: { id: `dress-${eventId}` }, // one after the other, so the last tap wins
    onSuccess: (event) =>
      queryClient.setQueryData<LiveEvent[]>(queryKeys.events, (events) => events?.map((old) => (old.id === event.id ? event : old))),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.events }),
  });
  return { dress: mutation.mutate, wearing: mutation.isPending ? mutation.variables : null, error: mutation.error ? toApiError(mutation.error) : null };
};

export const useLeaderboard = (eventId: string, lane: Lane, page = 0, enabled = true) => {
  const query = useQuery({
    queryKey: queryKeys.leaderboard(eventId, lane, page),
    queryFn: () => getLeaderboard(eventId, lane, page),
    enabled,
    placeholderData: (previous) => (previous?.lane === lane ? previous : undefined), // while turning a page
  });
  return { board: query.data, isLoading: query.isPending && enabled, error: queryError(query), refetch: query.refetch };
};
