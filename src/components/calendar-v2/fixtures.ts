import type { CalendarSnapshot } from "./model.ts";
import { DAY, monday } from "./time.ts";
export const DEMO_NOW = "2026-11-13T04:00:00.000Z";
const people = [
  { name: "Demo A", teach: ["Figma"], learn: ["Python"], languages: ["O‘zbekcha", "English"] },
  { name: "Demo B", teach: ["Python"], learn: ["Figma"], languages: ["English"] },
  { name: "Demo C", teach: ["React"], learn: ["Python"], languages: ["O‘zbekcha"] },
].map((person, index) => ({ ...person, id: `fixture-person-${index}` }));
const viewer = people[0]!;
const start = monday(DEMO_NOW);
const at = (day: number, hour: number, minute = 0) =>
  new Date(start + day * DAY + (hour - 5) * 3_600_000 + minute * 60_000).toISOString();
const slots: CalendarSnapshot["slots"] = [
  {
    id: "fixture-slot-python",
    teacherId: people[1]!.id,
    skill: "Python",
    startsAt: at(4, 11),
    endsAt: at(4, 11, 45),
    status: "open",
    capacity: 1,
    version: 1,
  },
  {
    id: "fixture-slot-react",
    teacherId: people[2]!.id,
    skill: "React",
    startsAt: at(5, 14),
    endsAt: at(5, 14, 30),
    status: "open",
    capacity: 1,
    version: 1,
  },
  {
    id: "fixture-slot-figma",
    currentBookingId: "fixture-booking-1",
    teacherId: viewer.id,
    skill: "Figma",
    startsAt: at(4, 16),
    endsAt: at(4, 16, 45),
    status: "booked",
    capacity: 1,
    version: 1,
  },
];
export const snapshot: CalendarSnapshot = {
  viewer,
  people,
  slots,
  bookings: [
    {
      id: "fixture-booking-1",
      startsAt: slots[2]!.startsAt,
      endsAt: slots[2]!.endsAt,
      createdAt: DEMO_NOW,
      slotId: slots[2]!.id,
      generation: 1,
      teacherId: viewer.id,
      learnerId: people[1]!.id,
      status: "booked",
    },
  ],
};
