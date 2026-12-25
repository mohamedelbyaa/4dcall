// Public entry of the Tickets module (MOD-04). Pages import from "@/features/tickets".
export { TicketDetail } from "./components/ticket-detail";
export { TicketPageHeader } from "./components/ticket-page-header";
export { ticketSlots } from "./components/ticket-slots";
export { PriorityBadge, SlaBadge } from "./components/ticket-badges";
export { TicketsPage } from "./components/tickets-page";
export { TicketDetailSkeleton, TicketsSkeleton } from "./components/tickets-skeleton";
export { getRequesters, getTicket, getTickets } from "./services/get-tickets";
export { isDone, slaOf } from "./lib/sla";
export { priorities, ticketStatuses } from "./lib/types";
export type * from "./lib/types";
