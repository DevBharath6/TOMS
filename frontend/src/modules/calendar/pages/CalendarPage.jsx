import { useMemo, useRef, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import luxon3Plugin from "@fullcalendar/luxon3";
import { Loader2 } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { ROLES } from "@/constants/roles";
import { useAuth } from "@/context/AuthContext";
import PageContainer from "@/components/common/PageContainer";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import SessionEventSheet from "@/modules/calendar/components/SessionEventSheet";
import { useCalendarEvents } from "@/modules/calendar/hooks/useCalendar";
import { useRescheduleSession } from "@/modules/sessions/hooks/useSessions";
import { usePrograms } from "@/modules/programs/hooks/usePrograms";
import { useTrainers } from "@/modules/trainers/hooks/useTrainers";
import { useRooms } from "@/modules/rooms/hooks/useRooms";
import { sessionStatuses, sessionStatusLabels } from "@/modules/sessions/constants/sessionLabels";
import "@/modules/calendar/calendar.css";

const toIstDateKey = (value) => {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
};

export default function CalendarPage() {
  const { user } = useAuth();
  const calendarRef = useRef(null);
  const rescheduleMutation = useRescheduleSession();

  const [view, setView] = useState("timeGridWeek");
  const [range, setRange] = useState({ from: "", to: "" });
  const [programId, setProgramId] = useState("");
  const [trainerId, setTrainerId] = useState("");
  const [roomId, setRoomId] = useState("");
  const [status, setStatus] = useState("");
  const [layer, setLayer] = useState("sessions");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [eventSheetOpen, setEventSheetOpen] = useState(false);

  const filters = useMemo(
    () => ({ from: range.from, to: range.to, programId, trainerId, roomId, status, layer }),
    [range, programId, trainerId, roomId, status, layer]
  );

  const { data: events = [], isLoading, refetch } = useCalendarEvents(filters);
  const { data: programsData } = usePrograms({ page: 1, limit: 200 });
  const { data: trainersData } = useTrainers({ page: 1, limit: 200 });
  const { data: roomsData } = useRooms({ page: 1, limit: 200 });

  const canDrag =
    layer !== "leaves" &&
    (user?.role === ROLES.SUPER_ADMIN || user?.role === ROLES.OPERATIONS);

  const handleDatesSet = (info) => {
    setRange({
      from: toIstDateKey(info.start),
      to: toIstDateKey(info.end),
    });
  };

  const handleEventClick = (info) => {
    if (info.event.extendedProps?.eventType === "leave") return;
    setSelectedEvent(info.event);
    setEventSheetOpen(true);
  };

  const handleEventDrop = (info) => {
    if (!canDrag) {
      info.revert();
      return;
    }

    const start = info.event.start;
    const end = info.event.end;
    if (!start || !end) {
      info.revert();
      return;
    }

    const sessionDate = start.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    const startTime = start.toLocaleTimeString("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const endTime = end.toLocaleTimeString("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    const reason =
      window.prompt("Reschedule reason (required):", "Calendar reschedule") || "";

    if (!reason.trim()) {
      info.revert();
      return;
    }

    const props = info.event.extendedProps;

    rescheduleMutation.mutate(
      {
        id: info.event.id,
        payload: {
          programId: props.programId,
          trainerId: props.trainerId,
          roomId: props.roomId || "",
          deliveryMode: props.deliveryMode,
          sessionDate,
          startTime,
          endTime,
          rescheduleReason: reason.trim(),
        },
      },
      {
        onSuccess: () => refetch(),
        onError: () => info.revert(),
      }
    );
  };

  return (
    <PageContainer
      title="Calendar"
      description="Training schedule — Day, week, and month views (IST)"
    >
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
        <div className="flex flex-wrap gap-2">
          <Button
            variant={view === "timeGridDay" ? "default" : "outline"}
            size="sm"
            onClick={() => calendarRef.current?.getApi().changeView("timeGridDay")}
          >
            Day
          </Button>
          <Button
            variant={view === "timeGridWeek" ? "default" : "outline"}
            size="sm"
            onClick={() => calendarRef.current?.getApi().changeView("timeGridWeek")}
          >
            Week
          </Button>
          <Button
            variant={view === "dayGridMonth" ? "default" : "outline"}
            size="sm"
            onClick={() => calendarRef.current?.getApi().changeView("dayGridMonth")}
          >
            Month
          </Button>
        </div>

        <Select value={layer} onValueChange={setLayer}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Show" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="sessions">Sessions</SelectItem>
            <SelectItem value="leaves">Leaves</SelectItem>
            <SelectItem value="both">Sessions + Leaves</SelectItem>
          </SelectContent>
        </Select>

        <Select value={programId || "all"} onValueChange={(v) => setProgramId(v === "all" ? "" : v)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Program" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All programs</SelectItem>
            {(programsData?.programs ?? []).map((p) => (
              <SelectItem key={p._id} value={p._id}>
                {p.programName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {user?.role !== ROLES.TRAINER && (
          <Select value={trainerId || "all"} onValueChange={(v) => setTrainerId(v === "all" ? "" : v)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Trainer" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All trainers</SelectItem>
              {(trainersData?.trainers ?? []).map((t) => (
                <SelectItem key={t._id} value={t._id}>
                  {t.fullName || t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        <Select value={roomId || "all"} onValueChange={(v) => setRoomId(v === "all" ? "" : v)}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Room" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All rooms</SelectItem>
            {(roomsData?.rooms ?? []).map((r) => (
              <SelectItem key={r._id} value={r._id}>
                {r.roomName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={status || "all"} onValueChange={(v) => setStatus(v === "all" ? "" : v)}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {sessionStatuses.map((s) => (
              <SelectItem key={s} value={s}>
                {sessionStatusLabels[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="relative rounded-lg border bg-card p-2">
        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/60">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        )}
        <FullCalendar
          ref={calendarRef}
          plugins={[luxon3Plugin, dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "",
          }}
          height="auto"
          timeZone="Asia/Kolkata"
          editable={canDrag}
          eventDrop={handleEventDrop}
          events={events}
          eventClick={handleEventClick}
          datesSet={(info) => {
            setView(info.view.type);
            handleDatesSet(info);
          }}
          slotMinTime="06:00:00"
          slotMaxTime="22:00:00"
          allDaySlot={false}
          nowIndicator
        />
      </div>

      {!canDrag && (
        <p className="mt-2 text-xs text-muted-foreground">
          Trainers can view the calendar but cannot drag to reschedule sessions.
        </p>
      )}

      <SessionEventSheet
        event={selectedEvent}
        open={eventSheetOpen}
        onOpenChange={(open) => {
          setEventSheetOpen(open);
          if (!open) setSelectedEvent(null);
        }}
      />
    </PageContainer>
  );
}
