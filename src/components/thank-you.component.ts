
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { WiscService } from '../services/wisc.service';

@Component({
  selector: 'app-thank-you',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50 p-6 relative">
      <div class="max-w-lg w-full bg-white rounded-3xl shadow-2xl p-10 text-center border border-slate-100">
        
        <div class="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg class="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
          </svg>
        </div>

        <h2 class="text-3xl font-bold text-slate-900 brand-font mb-4">测试完成</h2>
        <p class="text-slate-600 mb-8 leading-relaxed">
          感谢您参与 Dr. LUO Su 的 WISC-V 认知能力测评。<br>
          您的配合对我们非常重要。请联系测试专家获取后续指导。
        </p>

        <div class="py-6 border-t border-slate-100">
          <p class="text-sm text-slate-400 mb-4">—— 专家区域 ——</p>
          
          @if (!isAuthenticated()) {
            <button 
              (click)="showPasswordInput.set(true)"
              class="text-amber-600 font-medium hover:text-amber-700 underline text-sm">
              下载专业分析报告 (需密码)
            </button>

            @if (showPasswordInput()) {
              <div class="mt-4 animate-fade-in-up">
                <input 
                  type="password" 
                  [(ngModel)]="password"
                  (keyup.enter)="verifyPassword()"
                  placeholder="请输入专家密码"
                  class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none mb-2 text-center"
                >
                <button 
                  (click)="verifyPassword()"
                  class="w-full py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition-colors">
                  确认
                </button>
                @if (errorMsg()) {
                  <p class="text-red-500 text-xs mt-2">{{ errorMsg() }}</p>
                }
              </div>
            }
          } @else {
             <div class="space-y-3">
                <div class="p-4 bg-amber-50 rounded-lg border border-amber-100">
                   <p class="text-amber-800 font-medium text-sm mb-2">正在生成深度分析报告...</p>
                   @if (isGenerating()) {
                      <div class="flex justify-center space-x-2 animate-pulse">
                        <div class="w-2 h-2 bg-amber-600 rounded-full"></div>
                        <div class="w-2 h-2 bg-amber-600 rounded-full"></div>
                        <div class="w-2 h-2 bg-amber-600 rounded-full"></div>
                      </div>
                   } @else {
                      <button 
                        (click)="generateAndDownload()"
                        class="w-full py-3 bg-amber-600 text-white rounded-lg font-bold hover:bg-amber-700 transition-all shadow-md flex items-center justify-center gap-2">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                        下载最终报告
                      </button>
                   }
                </div>
                <button (click)="reset()" class="text-slate-400 text-xs hover:text-slate-600">返回首页</button>
             </div>
          }
        </div>
      </div>
    </div>
  `
})
export class ThankYouComponent {
  wiscService = inject(WiscService);
  
  showPasswordInput = signal(false);
  isAuthenticated = signal(false);
  isGenerating = signal(false);
  password = '';
  errorMsg = signal('');

  verifyPassword() {
    if (this.password === '2026') {
      this.isAuthenticated.set(true);
      this.errorMsg.set('');
      // Auto trigger generation upon auth success
      this.generateAndDownload();
    } else {
      this.errorMsg.set('密码错误');
      this.password = '';
    }
  }

  async generateAndDownload() {
    if (this.isGenerating()) return;
    
    this.isGenerating.set(true);
    try {
      const report = await this.wiscService.generateExpertReport();
      this.wiscService.downloadReport(report);
    } catch(e) {
      console.error(e);
      alert('报告生成失败，请重试');
    } finally {
      this.isGenerating.set(false);
    }
  }
  
  reset() {
      window.location.reload();
  }
}
