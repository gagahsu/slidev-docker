import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';
import { SurveyService } from '../../../services/survey.service';
import { ThemeService } from '../../../services/theme.service';
import { SurveyStats } from '../../../models/survey-stats.model';

@Component({
  selector: 'app-survey-stats',
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, RouterLink, BaseChartDirective],
  templateUrl: './survey-stats.component.html',
  styleUrl: './survey-stats.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SurveyStatsComponent implements OnInit {
  private surveyService = inject(SurveyService);
  private themeService = inject(ThemeService);
  private route = inject(ActivatedRoute);
  stats = signal<SurveyStats | null>(null);

  private readonly APPLE_CHART_COLORS = [
    '#0071e3', '#34c759', '#ff9500', '#af52de',
    '#ff3b30', '#5ac8fa', '#5856d6', '#ff2d55'
  ];

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.surveyService.getSurveyStats(Number(id)).subscribe({
      next: (data) => this.stats.set(data),
      error: (err) => console.error('無法載入統計數據', err)
    });
  }

  private readonly EMPTY_CHART_DATA: ChartData<'pie'> = { labels: [], datasets: [] };

  chartDataMap = computed<Map<number, ChartData<'pie'>>>(() => {
    const currentStats = this.stats();
    if (!currentStats) return new Map();

    const borderColor = this.themeService.isDark() ? '#1c1c1e' : '#ffffff';
    const map = new Map<number, ChartData<'pie'>>();

    for (const q of currentStats.questionStats) {
      if (!q.optionStats) {
        map.set(q.questionId, this.EMPTY_CHART_DATA);
        continue;
      }
      const options = Object.values(q.optionStats);
      map.set(q.questionId, {
        labels: options.map(o => o.optionText),
        datasets: [{
          data: options.map(o => o.count),
          backgroundColor: this.APPLE_CHART_COLORS,
          borderColor,
          borderWidth: 2
        }]
      });
    }
    return map;
  });

  getChartData(questionId: number): ChartData<'pie'> {
    return this.chartDataMap().get(questionId) ?? this.EMPTY_CHART_DATA;
  }

  public pieChartOptions = computed<ChartConfiguration['options']>(() => ({
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 14,
          usePointStyle: true,
          pointStyle: 'circle',
          color: this.themeService.isDark() ? '#f5f5f7' : '#1d1d1f',
          font: { size: 12 }
        }
      }
    }
  }));
}
