export interface BookingDto {
  id: number;
  eventId: number;
  bookingCode?: string;
  reservationCode?: string;
  numberOfTickets?: number;
  quantity?: number;
  buyerName: string;
  buyerEmail: string;
  status: string; // "PendientePago", etc.
  createdAt?: string;
}

export interface CreateBookingDto {
  eventId: number;
  numberOfTickets: number;
  buyerName: string;
  buyerEmail: string;
}

