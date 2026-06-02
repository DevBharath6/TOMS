import { useMemo, useState } from "react";

const normalize = (v) => String(v || "").trim().toLowerCase();

export function useRunbookItemsFilters(items) {
  const [search, setSearch] = useState("");
  const [track, setTrack] = useState("");
  const [module, setModule] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [assignee, setAssignee] = useState("");

  const filterOptions = useMemo(() => {
    const tracks = new Set();
    const modules = new Set();
    const statuses = new Set();
    const priorities = new Set();
    const assignees = new Set();

    items.forEach((item) => {
      if (item.track) tracks.add(item.track);
      if (item.module) modules.add(item.module);
      if (item.status) statuses.add(item.status);
      if (item.priority) priorities.add(item.priority);
      if (item.assignee) assignees.add(item.assignee);
    });

    return {
      tracks: [...tracks].sort(),
      modules: [...modules].sort(),
      statuses: [...statuses].sort(),
      priorities: [...priorities].sort(),
      assignees: [...assignees].sort(),
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = normalize(search);
    return items.filter((item) => {
      if (track && item.track !== track) return false;
      if (module && item.module !== module) return false;
      if (status && item.status !== status) return false;
      if (priority && item.priority !== priority) return false;
      if (assignee && item.assignee !== assignee) return false;

      if (!q) return true;

      const haystack = [
        item.topicUid,
        item.topic,
        item.module,
        item.section,
        item.assignee,
        item.detailedSubTopics,
      ]
        .map(normalize)
        .join(" ");

      return haystack.includes(q);
    });
  }, [items, search, track, module, status, priority, assignee]);

  const clearFilters = () => {
    setSearch("");
    setTrack("");
    setModule("");
    setStatus("");
    setPriority("");
    setAssignee("");
  };

  const hasActiveFilters = Boolean(
    search || track || module || status || priority || assignee
  );

  return {
    search,
    setSearch,
    track,
    setTrack,
    module,
    setModule,
    status,
    setStatus,
    priority,
    setPriority,
    assignee,
    setAssignee,
    filterOptions,
    filteredItems,
    clearFilters,
    hasActiveFilters,
  };
}
