import { Component, inject, signal, computed, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

import { EventRepository } from '../../infrastructure/repositories/event.repository';
import { EventDto, OccupancyReportDto } from '../../core/domain/models/event.model';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, BaseChartDirective],
  templateUrl: './reports.html',
  host: {
    class: 'flex w-full h-full overflow-y-auto'
  }
})
export class ReportsComponent implements OnInit {
  private eventRepository = inject(EventRepository);
  private toastr = inject(ToastrService);

  @ViewChild('reportContent') reportContent!: ElementRef;

  public events = signal<EventDto[]>([]);
  public selectedEventId = signal<number | null>(null);
  public selectedEvent = computed(() => this.events().find(e => e.id === this.selectedEventId()) || null);
  
  public isModalOpen = signal<boolean>(false);
  public searchTerm = signal<string>('');
  public filteredEvents = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    if (!term) return this.events();
    return this.events().filter(e => e.title.toLowerCase().includes(term));
  });

  public report = signal<OccupancyReportDto | null>(null);
  public isLoading = signal<boolean>(false);
  public isGeneratingPdf = signal<boolean>(false);

  // Chart settings
  public doughnutChartType: ChartType = 'doughnut';
  public doughnutChartData = signal<ChartData<'doughnut'>>({
    labels: ['Entradas Vendidas', 'Entradas Restantes'],
    datasets: [{
      data: [0, 100],
      backgroundColor: ['#0058BE', '#E2E2E9'], // Primary and Surface-variant
      borderWidth: 0,
      hoverBackgroundColor: ['#004b9e', '#cfcfd6']
    }]
  });
  
  public doughnutChartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '75%',
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: '#1B1B1F',
        titleFont: { family: 'Inter', size: 13 },
        bodyFont: { family: 'Inter', size: 14, weight: 'bold' },
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
      }
    }
  };

  ngOnInit() {
    this.loadEvents();
  }

  loadEvents() {
    this.isLoading.set(true);
    // Because we simplified the repository, getEvents() fetches the next page.
    // To populate the dropdown, we'll fetch one page.
    // In a real app, a dropdown needs an endpoint that returns all active events without pagination,
    // or we fetch multiple pages. Here we just fetch what the repository provides.
    this.eventRepository.getEvents().subscribe({
      next: (items) => {
        this.events.set(items);
        if (items.length > 0) {
          this.selectedEventId.set(items[0].id);
          this.loadReport(items[0].id);
        } else {
          this.isLoading.set(false);
        }
      },
      error: () => {
        this.toastr.error('Error al cargar la lista de eventos', 'Error');
        this.isLoading.set(false);
      }
    });
  }

  openModal() {
    this.searchTerm.set('');
    this.isModalOpen.set(true);
  }

  closeModal() {
    this.isModalOpen.set(false);
  }

  selectEvent(eventId: number) {
    this.selectedEventId.set(eventId);
    this.isModalOpen.set(false);
    this.loadReport(eventId);
  }

  loadReport(eventId: number) {
    this.isLoading.set(true);
    this.eventRepository.getOccupancyReport(eventId).subscribe({
      next: (data) => {
        this.report.set(data);
        
        // Update Chart Data
        this.doughnutChartData.set({
          labels: ['Entradas Vendidas', 'Entradas Restantes'],
          datasets: [{
            data: [data.totalConfirmedTickets, data.remainingTickets],
            backgroundColor: ['#0058BE', '#E2E2E9'],
            borderWidth: 0,
            hoverBackgroundColor: ['#004b9e', '#cfcfd6']
          }]
        });

        this.isLoading.set(false);
      },
      error: () => {
        this.toastr.error('Error al generar el reporte de ocupación', 'Error');
        this.isLoading.set(false);
      }
    });
  }

  async downloadPDF() {
    if (!this.reportContent || this.isGeneratingPdf()) return;
    
    this.isGeneratingPdf.set(true);
    const element = this.reportContent.nativeElement;

    try {
      const canvas = await html2canvas(element, {
        scale: 2, // High quality
        useCORS: true,
        logging: false
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      
      const fileName = `Reporte_Ocupacion_${this.selectedEvent()?.title?.replace(/[^a-z0-9]/gi, '_').toLowerCase() || this.report()?.eventId || 'Evento'}.pdf`;
      pdf.save(fileName);
      
      this.toastr.success('El reporte PDF se ha descargado correctamente', 'Éxito');
    } catch (error) {
      console.error('Error generating PDF:', error);
      this.toastr.error('Hubo un error al generar el PDF', 'Error');
    } finally {
      this.isGeneratingPdf.set(false);
    }
  }
}
