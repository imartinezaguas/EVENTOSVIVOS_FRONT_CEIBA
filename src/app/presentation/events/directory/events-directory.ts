import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EventRepository } from '../../../infrastructure/repositories/event.repository';
import { EventDto } from '../../../core/domain/models/event.model';
import { ToastrService } from 'ngx-toastr';
import { CreateEventComponent } from '../create-event';
import { VenueRepository } from '../../../infrastructure/repositories/venue.repository';
import { VenueDto } from '../../../core/domain/models/venue.model';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-events-directory',
  standalone: true,
  imports: [CommonModule, FormsModule, CreateEventComponent],
  templateUrl: './events-directory.html',
  host: {
    class: 'flex w-full h-full overflow-hidden'
  }
})
export class EventsDirectoryComponent implements OnInit {
  private eventRepository = inject(EventRepository);
  private venueRepository = inject(VenueRepository);
  private toastr = inject(ToastrService);

  public events = signal<EventDto[]>([]);
  public venues = signal<VenueDto[]>([]);
  public isLoading = signal<boolean>(true);
  public isModalOpen = signal<boolean>(false);

  // Filter States
  public filterTitle = signal<string>('');
  public filterType = signal<string>('');
  public filterStartDate = signal<string>('');
  public filterEndDate = signal<string>(''); // Not supported by API but kept in UI
  public filterVenueId = signal<string>('');
  public filterStatus = signal<string>('');

  private filterSubject = new Subject<void>();

  ngOnInit() {
    this.loadVenues();
    this.loadEvents();

    // Setup debounced filter updates
    this.filterSubject.pipe(
      debounceTime(400)
    ).subscribe(() => {
      this.loadEvents(true);
    });
  }

  onFilterChange() {
    const start = this.filterStartDate();
    const end = this.filterEndDate();
    if (start && end && new Date(start) > new Date(end)) {
      this.toastr.warning('La fecha de inicio no puede ser posterior a la fecha de finalización', 'Rangos de fechas no validos');
      return;
    }
    this.filterSubject.next();
  }

  exportToPDF() {
    import('jspdf').then(jsPDF => {
      // @ts-ignore
      import('jspdf-autotable').then(autoTable => {
        const doc = new jsPDF.default();
        const tableColumn = ["ID", "Title", "Date", "Type", "Price", "Status"];
        const tableRows: any[] = [];

        this.events().forEach(event => {
          const eventData = [
            event.id,
            event.title,
            new Date(event.startDate).toLocaleDateString(),
            event.type,
            `$${event.price}`,
            event.status
          ];
          tableRows.push(eventData);
        });

        autoTable.default(doc, {
          head: [tableColumn],
          body: tableRows,
          startY: 20
        });

        doc.text("Events Directory Report", 14, 15);
        doc.save('events_report.pdf');
      });
    });
  }

  loadVenues() {
    this.venueRepository.getVenues().subscribe({
      next: (items) => this.venues.set(items),
      error: () => this.toastr.error('Error loading venues', 'Error')
    });
  }

  loadEvents(resetPagination: boolean = false) {
    this.isLoading.set(true);

    const filters = {
      titleSearch: this.filterTitle() || undefined,
      type: this.filterType() || undefined,
      startDate: this.filterStartDate() || undefined,
      endDate: this.filterEndDate() || undefined,
      venueId: this.filterVenueId() || undefined,
      status: this.filterStatus() || undefined,
    };

    this.eventRepository.getEvents(filters, resetPagination).subscribe({
      next: (items) => {
        this.events.set(items);
        this.isLoading.set(false);
      },
      error: () => {
        this.toastr.error('Error loading events directory', 'Error');
        this.isLoading.set(false);
      }
    });
  }

  openCreateModal() {
    this.isModalOpen.set(true);
  }

  closeModal(success: boolean) {
    this.isModalOpen.set(false);
    if (success) {
      this.loadEvents(true); // Reload from scratch
    }
  }
}
