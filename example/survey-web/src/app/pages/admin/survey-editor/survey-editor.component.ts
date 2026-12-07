import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, formatDate } from '@angular/common';
import { AbstractControl, FormBuilder, FormGroup, FormArray, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { SurveyService } from '../../../services/survey.service';
import { Survey } from '../../../models/survey.model';

@Component({
  selector: 'app-survey-editor',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatButtonToggleModule, MatCheckboxModule,
    MatDatepickerModule, MatSnackBarModule],
  templateUrl: './survey-editor.component.html',
  styleUrl: './survey-editor.component.scss'
})
export class SurveyEditorComponent implements OnInit {
  private fb = inject(FormBuilder);
  private surveyService = inject(SurveyService);
  private snackBar = inject(MatSnackBar);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  surveyId = signal<number | null>(null);
  activeStep = signal(0); // 0:基本資料 1:題目設定 2:預覽確認
  preview = signal<Survey | null>(null);
  surveyForm: FormGroup;
  readonly minDate = this.toStartOfDay(new Date());
  endMinDate = signal<Date>(this.minDate);

  questionTypes = [
    { label: '單選', value: 'SINGLE' },
    { label: '多選', value: 'MULTI' },
    { label: '文字', value: 'TEXT' }
  ];

  constructor() {
    this.surveyForm = this.fb.group({
      id: [null],
      title: ['', [Validators.required, Validators.maxLength(50)]],
      description: ['', [Validators.maxLength(300)]],
      startDate: [null, [Validators.required, this.minTodayValidator]],
      endDate: [null, [Validators.required, this.minTodayValidator, this.endDateAfterStartValidator]],
      questions: this.fb.array([])
    });

    this.surveyForm.get('startDate')?.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(val => this.updateEndMinDate(val));
  }

  private toStartOfDay(date: Date): Date {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  private minTodayValidator = (control: AbstractControl): ValidationErrors | null => {
    const val = control.value;
    if (val instanceof Date && !isNaN(val.getTime()) && this.toStartOfDay(val) < this.minDate) {
      return { beforeToday: true };
    }
    return null;
  };

  private endDateAfterStartValidator = (control: AbstractControl): ValidationErrors | null => {
    const end = control.value;
    const start = this.surveyForm?.get('startDate')?.value;
    if (start instanceof Date && !isNaN(start.getTime()) && end instanceof Date && !isNaN(end.getTime())) {
      if (this.toStartOfDay(end) < this.toStartOfDay(start)) {
        return { endBeforeStart: true };
      }
    }
    return null;
  };

  private updateEndMinDate(startVal: unknown) {
    if (startVal instanceof Date && !isNaN(startVal.getTime())) {
      const startDay = this.toStartOfDay(startVal);
      this.endMinDate.set(startDay > this.minDate ? startDay : this.minDate);
    } else {
      this.endMinDate.set(this.minDate);
    }
    this.surveyForm.get('endDate')?.updateValueAndValidity({ emitEvent: false });
  }

  private getValidationErrorMessage(): string {
    const endCtrl = this.surveyForm.get('endDate');
    const startCtrl = this.surveyForm.get('startDate');
    if (endCtrl?.hasError('endBeforeStart') || endCtrl?.hasError('matDatepickerMin')) {
      return '結束日期不能早於開始日期';
    }
    if (startCtrl?.hasError('beforeToday') || startCtrl?.hasError('matDatepickerMin') || endCtrl?.hasError('beforeToday')) {
      return '日期不能小於當日';
    }
    return '請填寫完整資訊';
  }

  goToQuestions() {
    const step0Controls = ['title', 'description', 'startDate', 'endDate'];
    const hasStep0Error = step0Controls.some(name => this.surveyForm.get(name)?.invalid);
    if (hasStep0Error) {
      step0Controls.forEach(name => this.surveyForm.get(name)?.markAsTouched());
      this.snackBar.open(this.getValidationErrorMessage(), '關閉', { duration: 3000 });
      return;
    }
    this.activeStep.set(1);
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) { this.surveyId.set(Number(id)); this.loadSurvey(Number(id)); }
    else this.addQuestion();
  }

  get questionsArray(): FormArray { return this.surveyForm.get('questions') as FormArray; }
  getOptionsArray(i: number): FormArray { return this.questionsArray.at(i).get('options') as FormArray; }
  addQuestion() {
    const qGroup = this.fb.group({
      id: [null],
      title: ['', [Validators.required, Validators.maxLength(75)]],
      type: ['SINGLE', Validators.required],
      required: [true],
      options: this.fb.array([])
    });
    this.addOption(qGroup.get('options') as FormArray);
    this.addOption(qGroup.get('options') as FormArray);
    this.questionsArray.push(qGroup);
  }
  removeQuestion(i: number) { this.questionsArray.removeAt(i); }
  addOption(optionsArray: FormArray) {
    optionsArray.push(this.fb.group({ id: [null], optionText: ['', Validators.required] }));
  }
  removeOption(qi: number, oi: number) { this.getOptionsArray(qi).removeAt(oi); }

  onTypeChange(qi: number) {
    const options = this.getOptionsArray(qi);
    if (this.questionsArray.at(qi).get('type')?.value === 'TEXT') options.clear();
    else if (options.length === 0) { this.addOption(options); this.addOption(options); }
  }
  goToConfirm() {
    if (this.surveyForm.invalid) {
      this.surveyForm.markAllAsTouched();
      this.snackBar.open(this.getValidationErrorMessage(), '關閉', { duration: 3000 });
      return;
    }
    const fv = this.surveyForm.value;
    const surveyData: Survey = {
      ...fv, status: 'DRAFT',
      startDate: formatDate(fv.startDate, 'yyyy-MM-dd', 'en-US'),
      endDate: formatDate(fv.endDate, 'yyyy-MM-dd', 'en-US'),
      questions: fv.questions.map((q: any, i: number) => ({
        ...q, orderIndex: i,
        options: q.options.map((o: any, j: number) => ({ ...o, orderIndex: j }))
      }))
    };
    this.surveyService.saveAdminSurveyToSession(surveyData).subscribe({
      next: () => {
        this.surveyService.getAdminSurveyFromSession().subscribe(s => {
          this.preview.set(s);
          this.activeStep.set(2); window.scrollTo(0, 0);
        });
      },
      error: (err) => this.snackBar.open(err.error?.message || '暫存失敗', '關閉', { duration: 3000 })
    });
  }
  onFinalSubmit(isPublish: boolean) {
    if (!confirm(`確定要${isPublish ? '儲存並發佈' : '僅儲存'}嗎？`)) return;
    this.surveyService.confirmAdminSubmit(isPublish).subscribe({
      next: () => {
        this.snackBar.open('問卷處理完成', '關閉', { duration: 2000 });
        setTimeout(() => this.router.navigate(['/admin']), 1000);
      },
      error: (err) => this.snackBar.open(err.error?.message || '問卷處理失敗', '關閉', { duration: 3000 })
    });
  }
  loadSurvey(id: number) {
    this.surveyService.getAdminSurveyById(id).subscribe(s => {
      this.surveyForm.patchValue({
        id: s.id, title: s.title, description: s.description,
        startDate: new Date(s.startDate), endDate: new Date(s.endDate)
      });
      this.surveyService.getAdminSurveyById(id).subscribe(s => {
        this.questionsArray.clear();
        s.questions.forEach(q => {
          this.questionsArray.push(this.fb.group({
            id: [q.id],
            title: [q.title, [Validators.required, Validators.maxLength(75)]],
            type: [q.type, Validators.required],
            required: [q.required],
            options: this.fb.array(q.options.map(o => this.fb.group({
              id: [o.id], optionText: [o.optionText, Validators.required]
            })))
          }));
        });
      });
    });
  }
}
