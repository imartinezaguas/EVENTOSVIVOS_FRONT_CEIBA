export interface EventVenueDto {
  name: string;
  city: string;
}

export interface EventDto {
  id: number;
  title: string;
  description: string;
  venueId: number;
  venue?: EventVenueDto;
  maxCapacity: number;
  startDate: string;
  endDate: string;
  price: number;
  type: string;
  status: string;
}

export interface CreateEventDto {
  title: string;
  description: string;
  venueId: number;
  maxCapacity: number;
  startDate: string;
  endDate: string;
  price: number;
  type: number;
}

export interface OccupancyReportDto {
  eventId: number;
  totalConfirmedTickets: number;
  remainingTickets: number;
  occupancyPercentage: number;
  totalRevenue: number;
  eventStatus: string;
}
