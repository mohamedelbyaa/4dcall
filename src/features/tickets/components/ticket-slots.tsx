import type { TicketSlots } from "@/features/chat-center";
import type { TicketsData } from "../lib/types";
import { CreateTicketButton, CustomerTickets, OpenTicketStatus } from "./customer-tickets";

/** What the Tickets module puts into the Chat center and the contact profile. Called by their routes. */
export function ticketSlots(data: TicketsData): TicketSlots | undefined {
  if (data.access === "none") return undefined;
  return {
    status: <OpenTicketStatus data={data} />,
    create: <CreateTicketButton data={data} />,
    list: <CustomerTickets data={data} />,
  };
}
