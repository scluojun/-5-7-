
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { WiscService, ChildProfile } from '../services/wisc.service';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, NgClass],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div class="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
        <h2 class="text-3xl font-bold text-slate-900 brand-font mb-6 text-center">受测儿童信息登记</h2>
        
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-5">
          
          <!-- Name -->
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">姓名</label>
            <input type="text" formControlName="name" class="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-colors outline-none" placeholder="输入儿童姓名">
          </div>

          <!-- DOB & Time -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">出生日期</label>
              <input type="date" formControlName="dob" class="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-colors outline-none">
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">出生时间 (大概)</label>
              <input type="time" formControlName="timeOfBirth" class="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-colors outline-none">
            </div>
          </div>

          <!-- Gender -->
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">性别</label>
            <div class="flex gap-4">
              <label class="flex-1 cursor-pointer">
                <input type="radio" formControlName="gender" value="male" class="peer sr-only">
                <div class="text-center py-3 rounded-lg border border-slate-200 peer-checked:bg-blue-50 peer-checked:border-blue-500 peer-checked:text-blue-700 transition-all hover:bg-slate-50">
                  男童
                </div>
              </label>
              <label class="flex-1 cursor-pointer">
                <input type="radio" formControlName="gender" value="female" class="peer sr-only">
                <div class="text-center py-3 rounded-lg border border-slate-200 peer-checked:bg-pink-50 peer-checked:border-pink-500 peer-checked:text-pink-700 transition-all hover:bg-slate-50">
                  女童
                </div>
              </label>
            </div>
          </div>

          <!-- Location -->
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">所在地点</label>
            <input type="text" formControlName="location" class="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-colors outline-none" placeholder="例如：北京">
          </div>

          <div class="pt-4">
            <button 
              type="submit" 
              [disabled]="form.invalid"
              class="w-full py-4 bg-slate-900 text-white rounded-xl font-bold text-lg hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg">
              进入测评
            </button>
          </div>
          
          <p class="text-center text-xs text-slate-400 mt-4">
            * 您的信息仅用于生成本次本地报告，不会上传至任何服务器。
          </p>
        </form>
      </div>
    </div>
  `
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private wiscService = inject(WiscService);

  form = this.fb.group({
    name: ['', Validators.required],
    dob: ['', Validators.required],
    timeOfBirth: [''],
    gender: ['male', Validators.required], // Default safe
    location: ['', Validators.required]
  });

  onSubmit() {
    if (this.form.valid) {
      const formVal = this.form.value;
      const profile: ChildProfile = {
        name: formVal.name!,
        dob: formVal.dob!,
        timeOfBirth: formVal.timeOfBirth || '00:00',
        gender: formVal.gender as 'male' | 'female',
        location: formVal.location!
      };
      this.wiscService.startTest(profile);
    }
  }
}
