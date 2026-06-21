import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EventRepository } from '../../infrastructure/repositories/event.repository';
import { EventDto } from '../../core/domain/models/event.model';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, DatePipe, CurrencyPipe, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  host: {
    class: 'flex w-full h-full overflow-hidden'
  }
})
export class Dashboard implements OnInit {
  private eventRepository = inject(EventRepository);
  private toastr = inject(ToastrService);

  public events = signal<EventDto[]>([]);
  public isLoading = signal<boolean>(true);

  ngOnInit() {
    this.loadEvents();
  }

  loadEvents() {
    this.isLoading.set(true);
    this.eventRepository.getEvents(undefined, true).subscribe({
      next: (items) => {
        this.events.set(items);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }
}

// test