import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { EventRepository } from '../../infrastructure/repositories/event.repository';
import { BookingDto, CreateBookingDto } from '../../core/domain/models/booking.model';
import { EventDto } from '../../core/domain/models/event.model';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bookings.html',
  host: {
    class: 'flex w-full h-full overflow-y-auto'
  }
})
export class BookingsComponent implements OnInit {
  private bookingRepository = inject(BookingRepository);
  private eventRepository = inject(EventRepository);
  private toastr = inject(ToastrService);

  public bookings = signal<BookingDto[]>([]);
  public events = signal<EventDto[]>([]);
  public isLoading = signal<boolean>(false);
  public isActionLoading = signal<boolean>(false);

  // Modal State
  public isModalOpen = signal<boolean>(false);
  public isEventModalOpen = signal<boolean>(false); // Secondary modal for event selection
  public searchEventTerm = signal<string>('');
  
  // Confirmation Modal State
  public isConfirmModalOpen = signal<boolean>(false);
  public confirmModalTitle = signal<string>('');
  public confirmModalMessage = signal<string>('');
  public confirmModalAction = signal<() => void>(() => {});
  
  // Search state for bookings table
  public searchEmailTerm = signal<string>('');
  private searchSubject = new Subject<void>();
  
  public filteredEvents = computed(() => {
    const term = this.searchEventTerm().toLowerCase().trim();
    if (!term) return this.events();
    return this.events().filter(e => e.title.toLowerCase().includes(term));
  });

  // New Booking State
  public newBooking = signal<Partial<CreateBookingDto>>({
    eventId: undefined,
    numberOfTickets: 1,
    buyerName: '',
    buyerEmail: ''
  });

  public selectedEventTitle = computed(() => {
    const eventId = this.newBooking().eventId;
    return this.events().find(e => e.id === eventId)?.title || null;
  });

  ngOnInit() {
    this.searchSubject.pipe(
      debounceTime(400)
    ).subscribe(() => {
      this.loadBookings(true);
    });

    this.loadData();
  }

  loadData() {
    this.isLoading.set(true);
    // Load events first to map titles
    this.eventRepository.getEvents().subscribe({
      next: (events) => {
        this.events.set(events);
        this.loadBookings(true);
      },
      error: () => {
        this.toastr.error('Error al cargar eventos', 'Error');
        this.loadBookings(true); // Try loading bookings anyway
      }
    });
  }

  loadBookings(reset: boolean = false) {
    if (reset) {
      this.isLoading.set(true);
    }
    this.bookingRepository.getBookings(this.searchEmailTerm(), reset).subscribe({
      next: (items) => {
        this.bookings.set(items);
        this.isLoading.set(false);
      },
      error: () => {
        this.toastr.error('Error al cargar las reservaciones', 'Error');
        this.isLoading.set(false);
      }
    });
  }

  onSearchEmail() {
    this.searchSubject.next();
  }

  loadMoreBookings() {
    this.loadBookings(false);
  }

  getEventTitle(eventId: number): string {
    return this.events().find(e => e.id === eventId)?.title || `Evento #${eventId}`;
  }

  openCreateModal() {
    this.newBooking.set({
      eventId: undefined,
      numberOfTickets: 1,
      buyerName: '',
      buyerEmail: ''
    });
    this.isModalOpen.set(true);
  }

  closeCreateModal() {
    this.isModalOpen.set(false);
  }

  openEventSelector() {
    this.searchEventTerm.set('');
    this.isEventModalOpen.set(true);
  }

  closeEventSelector() {
    this.isEventModalOpen.set(false);
  }

  openConfirmModal(title: string, message: string, action: () => void) {
    this.confirmModalTitle.set(title);
    this.confirmModalMessage.set(message);
    this.confirmModalAction.set(action);
    this.isConfirmModalOpen.set(true);
  }

  closeConfirmModal() {
    this.isConfirmModalOpen.set(false);
  }

  executeConfirmAction() {
    this.confirmModalAction()();
    this.closeConfirmModal();
  }

  selectEvent(eventId: number) {
    this.newBooking.update(prev => ({ ...prev, eventId }));
    this.closeEventSelector();
  }

  createBooking() {
    const booking = this.newBooking() as CreateBookingDto;
    
    // Validations
    if (!booking.eventId) { this.toastr.warning('Debe seleccionar un evento'); return; }
    if (!booking.buyerName || booking.buyerName.trim() === '') { this.toastr.warning('El nombre es requerido'); return; }
    if (!booking.buyerEmail || !this.isValidEmail(booking.buyerEmail)) { this.toastr.warning('El email no es válido'); return; }
    if (!booking.numberOfTickets || booking.numberOfTickets < 1) { this.toastr.warning('La cantidad debe ser mayor a 0'); return; }

    // RN-04, RN-05, and ShortNotice validations
    const event = this.events().find(e => e.id === booking.eventId);
    if (event && event.startDate) {
      const eventDate = new Date(event.startDate);
      const now = new Date();
      const diffMs = eventDate.getTime() - now.getTime();
      const diffHours = diffMs / (1000 * 60 * 60);
      
      // RN-04: Restricción de reserva tardía
      if (diffHours < 1) {
        this.toastr.error('No se permiten reservas para eventos que inicien en menos de 1 hora.', 'Error');
        return;
      }

      // Short notice restriction
      if (diffHours < 24 && booking.numberOfTickets > 5) {
        this.toastr.error('Faltan menos de 24h para el evento. Máximo 5 entradas permitidas.', 'Error');
        return;
      }

      // RN-05: Limitación de entradas por transacción
      if (event.price > 100 && booking.numberOfTickets > 10) {
        this.toastr.error('Eventos con precio mayor a $100 permiten un máximo de 10 entradas por transacción.', 'Error');
        return;
      }
    }

    this.isActionLoading.set(true);
    this.bookingRepository.createBooking(booking).subscribe({
      next: (result) => {
        this.toastr.success('Reserva creada con éxito', 'Éxito');
        this.closeCreateModal();
        this.loadBookings(true);
        this.isActionLoading.set(false);
      },
      error: (err) => {
        this.toastr.error(err?.error?.message || 'Error al crear la reserva', 'Error');
        this.isActionLoading.set(false);
      }
    });
  }

  confirmBooking(id: number) {
    this.openConfirmModal(
      'Confirmar Pago',
      '¿Estás seguro de confirmar el pago de esta reserva? El código de reserva será generado y enviado al comprador.',
      () => {
        this.isActionLoading.set(true);
        this.bookingRepository.confirmBooking(id).subscribe({
          next: () => {
            this.toastr.success('Pago confirmado. Código generado.', 'Éxito');
            this.loadBookings(true);
            this.isActionLoading.set(false);
          },
          error: (err) => {
            this.toastr.error(err?.error?.message || 'Error al confirmar el pago', 'Error');
            this.isActionLoading.set(false);
          }
        });
      }
    );
  }

  cancelBooking(id: number) {
    this.openConfirmModal(
      'Cancelar Reserva',
      '¿Estás seguro de cancelar esta reserva? Las entradas serán liberadas inmediatamente.',
      () => {
        this.isActionLoading.set(true);
        this.bookingRepository.cancelBooking(id).subscribe({
          next: () => {
            this.toastr.success('Reserva cancelada correctamente', 'Éxito');
            this.loadBookings(true);
            this.isActionLoading.set(false);
          },
          error: (err) => {
            this.toastr.error(err?.error?.message || 'Error al cancelar la reserva', 'Error');
            this.isActionLoading.set(false);
          }
        });
      }
    );
  }

  private isValidEmail(email: string): boolean {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }
}
