
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WiscService } from '../services/wisc.service';

@Component({
  selector: 'app-test-session',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-slate-50 flex flex-col">
      <!-- Header -->
      <header class="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-20 shadow-sm">
        <div>
           <span class="text-xs font-bold text-amber-600 tracking-wider uppercase">Dr. LUO Su WISC-V</span>
           <h1 class="text-lg font-bold text-slate-800">{{ wiscService.currentQuestion().dimension }}</h1>
        </div>
        <div class="text-right">
          <div class="text-xs text-slate-500">进度</div>
          <div class="font-mono font-bold text-slate-900">{{ wiscService.currentQuestionIndex() + 1 }} / {{ wiscService.questions.length }}</div>
        </div>
      </header>

      <!-- Progress Bar -->
      <div class="h-1 w-full bg-slate-200">
        <div class="h-full bg-amber-500 transition-all duration-500 ease-out" [style.width.%]="wiscService.progress()"></div>
      </div>

      <!-- Content Area -->
      <main class="flex-1 max-w-4xl w-full mx-auto p-6 pb-32">
        
        <!-- Question Card -->
        <div class="bg-white rounded-2xl shadow-lg overflow-hidden border border-slate-100">
          
          <!-- Emoji Display Area -->
          <div class="w-full h-56 bg-gradient-to-br from-slate-100 to-slate-50 relative flex items-center justify-center overflow-hidden">
             <div class="text-9xl transform hover:scale-110 transition-transform duration-300 cursor-default select-none filter drop-shadow-sm">
                {{ wiscService.currentQuestion().emoji }}
             </div>
          </div>

          <div class="p-8">
            <h2 class="text-3xl font-bold text-slate-900 mb-6 leading-relaxed tracking-tight">
              {{ wiscService.currentQuestion().text }}
            </h2>
            
            <div class="bg-amber-50 border-l-4 border-amber-400 p-5 rounded-r-lg">
              <p class="text-base text-amber-900">
                <span class="font-bold block text-xs uppercase text-amber-600 mb-1">家长/专家 指导语</span>
                {{ wiscService.currentQuestion().instruction }}
              </p>
            </div>
          </div>

        </div>

      </main>

      <!-- Bottom Action Bar -->
      <footer class="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-30">
        <div class="max-w-4xl mx-auto">
          <p class="text-center text-sm font-medium text-slate-600 mb-4">
            根据儿童表现进行评分 (1 = 完全不会/错误, 10 = 完美/迅速/正确)
          </p>
          
          <div class="flex justify-between gap-2">
            @for (score of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; track score) {
              <button 
                (click)="rate(score)"
                class="flex-1 h-12 rounded-lg font-bold text-lg transition-all transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2"
                [ngClass]="{
                  'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100': score <= 3,
                  'bg-yellow-50 text-yellow-600 border border-yellow-200 hover:bg-yellow-100': score > 3 && score <= 7,
                  'bg-green-50 text-green-600 border border-green-200 hover:bg-green-100': score > 7
                }"
              >
                {{ score }}
              </button>
            }
          </div>
          <div class="flex justify-between text-xs text-slate-400 mt-2 px-1">
            <span>需大量辅助</span>
            <span>表现一般</span>
            <span>表现优异</span>
          </div>
        </div>
      </footer>
    </div>
  `
})
export class TestSessionComponent {
  wiscService = inject(WiscService);

  rate(value: number) {
    this.wiscService.submitAnswer(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
