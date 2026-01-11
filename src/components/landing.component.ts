
import { Component, inject } from '@angular/core';
import { WiscService } from '../services/wisc.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  template: `
    <div class="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-slate-200 p-6 relative overflow-hidden">
      <!-- Decorative Background Elements -->
      <div class="absolute top-0 left-0 w-64 h-64 bg-amber-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 -translate-x-1/2 -translate-y-1/2"></div>
      <div class="absolute bottom-0 right-0 w-96 h-96 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 translate-x-1/3 translate-y-1/3"></div>

      <div class="max-w-2xl w-full bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-10 border border-slate-100 relative z-10 text-center">
        <!-- Brand Header -->
        <div class="mb-10">
          <h2 class="text-sm font-bold tracking-widest text-amber-600 uppercase mb-2">Developed for</h2>
          <h1 class="text-5xl font-bold text-slate-900 brand-font mb-2">罗素博士</h1>
          <p class="text-slate-500 italic text-lg">Dr. LUO Su — Cognitive Development Specialist</p>
        </div>

        <!-- Content -->
        <div class="space-y-6 mb-12">
          <h3 class="text-2xl font-semibold text-slate-800">WISC-V 儿童智力测评系统</h3>
          <p class="text-slate-600 leading-relaxed">
            本测评基于韦氏儿童智力量表第五版 (WISC-V) 的核心理论模型，专为5-7岁儿童设计。
            通过言语理解、视觉空间、流体推理等维度的科学评估，发掘儿童的认知潜能。
          </p>
          <div class="flex justify-center gap-4 text-sm text-slate-500">
            <span class="px-3 py-1 bg-slate-100 rounded-full">学术严谨</span>
            <span class="px-3 py-1 bg-slate-100 rounded-full">深度分析</span>
            <span class="px-3 py-1 bg-slate-100 rounded-full">隐私保护</span>
          </div>
        </div>

        <!-- Action -->
        <button 
          (click)="start()"
          class="group relative inline-flex items-center justify-center px-8 py-4 font-semibold text-white transition-all duration-200 bg-slate-900 rounded-full hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 shadow-lg hover:shadow-xl hover:-translate-y-1">
          <span class="mr-2 text-lg">开始测评</span>
          <svg class="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path>
          </svg>
        </button>

        <div class="mt-8 text-xs text-slate-400">
          © 2024 Dr. LUO Su. All Rights Reserved. Restricted Access.
        </div>
      </div>
    </div>
  `
})
export class LandingComponent {
  private wiscService = inject(WiscService);

  start() {
    this.wiscService.currentStep.set('register');
  }
}
