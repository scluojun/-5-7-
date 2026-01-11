
import { Injectable, signal, computed } from '@angular/core';
import { GoogleGenAI } from "@google/genai";

export interface ChildProfile {
  name: string;
  dob: string; // YYYY-MM-DD
  timeOfBirth: string;
  gender: 'male' | 'female';
  location: string;
}

export interface Question {
  id: string;
  dimension: string;
  text: string;
  emoji: string; // Replaced image with emoji
  instruction: string; // For parents
}

export interface Score {
  questionId: string;
  value: number; // 1-10
}

@Injectable({
  providedIn: 'root'
})
export class WiscService {
  // State
  currentStep = signal<'landing' | 'register' | 'test' | 'finish'>('landing');
  profile = signal<ChildProfile | null>(null);
  scores = signal<Score[]>([]);
  
  // Questions Data
  // Dimensions: Verbal Comprehension (VCI), Visual Spatial (VSI), Fluid Reasoning (FRI), Working Memory (WMI), Processing Speed (PSI)
  // Total 50 Questions (10 per dimension)
  readonly questions: Question[] = [
    // --- 1. 言语理解 (VCI) Verbal Comprehension ---
    { id: 'vci_1', dimension: '言语理解 (VCI)', text: '这是什么动物？它喜欢吃什么？', emoji: '🐶', instruction: '考察基础命名和生活常识。' },
    { id: 'vci_2', dimension: '言语理解 (VCI)', text: '耳朵是用来做什么的？', emoji: '👂', instruction: '考察身体部位功能的认知。' },
    { id: 'vci_3', dimension: '言语理解 (VCI)', text: '为什么下雨要打伞？', emoji: '☔', instruction: '考察因果关系理解。' },
    { id: 'vci_4', dimension: '言语理解 (VCI)', text: '苹果和香蕉有什么一样的地方？', emoji: '🍎🍌', instruction: '考察归类和抽象思维（都是水果）。' },
    { id: 'vci_5', dimension: '言语理解 (VCI)', text: '狮子和老虎谁看起来更凶？为什么？', emoji: '🦁🐯', instruction: '考察表达能力和比较思维。' },
    { id: 'vci_6', dimension: '言语理解 (VCI)', text: '冰化了会变成什么？', emoji: '❄️', instruction: '考察物理常识推理。' },
    { id: 'vci_7', dimension: '言语理解 (VCI)', text: '“昨天”和“明天”有什么不一样？', emoji: '🗓️', instruction: '考察时间概念理解。' },
    { id: 'vci_8', dimension: '言语理解 (VCI)', text: '为什么过马路要看红绿灯？', emoji: '🚦', instruction: '考察社会规则理解。' },
    { id: 'vci_9', dimension: '言语理解 (VCI)', text: '“勇敢”是什么意思？', emoji: '🦸', instruction: '考察抽象词汇定义。' },
    { id: 'vci_10', dimension: '言语理解 (VCI)', text: '书本是用来做什么的？', emoji: '📖', instruction: '考察物品功能定义。' },

    // --- 2. 视觉空间 (VSI) Visual Spatial ---
    { id: 'vsi_1', dimension: '视觉空间 (VSI)', text: '这两块红色的积木能拼成什么形状？', emoji: '🟥🟥', instruction: '考察形状组合想象。' },
    { id: 'vsi_2', dimension: '视觉空间 (VSI)', text: '这块拼图应该放在哪里？', emoji: '🧩', instruction: '考察局部与整体的关系。' },
    { id: 'vsi_3', dimension: '视觉空间 (VSI)', text: '盖房子通常是从哪里开始盖？', emoji: '🏠', instruction: '考察空间构建顺序。' },
    { id: 'vsi_4', dimension: '视觉空间 (VSI)', text: '请举起你的左手。', emoji: '✋', instruction: '考察左右方位辨析。' },
    { id: 'vsi_5', dimension: '视觉空间 (VSI)', text: '如果把盒子打开平铺，它是什么样子的？', emoji: '📦', instruction: '考察三维展开想象。' },
    { id: 'vsi_6', dimension: '视觉空间 (VSI)', text: '这两把尺子哪一把更长？', emoji: '📏📐', instruction: '考察视觉长度比较。' },
    { id: 'vsi_7', dimension: '视觉空间 (VSI)', text: '大圆圈里能装下小圆圈吗？', emoji: '⭕🔴', instruction: '考察空间容纳关系。' },
    { id: 'vsi_8', dimension: '视觉空间 (VSI)', text: '从家里去公园怎么走最近？', emoji: '🗺️', instruction: '考察路径规划意识。' },
    { id: 'vsi_9', dimension: '视觉空间 (VSI)', text: '把正方形剪一刀变成什么形状？', emoji: '✂️🔳', instruction: '考察形状分割想象。' },
    { id: 'vsi_10', dimension: '视觉空间 (VSI)', text: '这幅画挂歪了吗？', emoji: '🖼️', instruction: '考察视觉平衡感。' },

    // --- 3. 流体推理 (FRI) Fluid Reasoning ---
    { id: 'fri_1', dimension: '流体推理 (FRI)', text: '红、蓝、红、蓝，下一个颜色应该是？', emoji: '🔴🔵🔴🔵', instruction: '考察简单规律推理。' },
    { id: 'fri_2', dimension: '流体推理 (FRI)', text: '两个苹果换一个西瓜，四个苹果换几个西瓜？', emoji: '🍎🍎🍉', instruction: '考察数量关系推理。' },
    { id: 'fri_3', dimension: '流体推理 (FRI)', text: '白天是太阳，晚上是？', emoji: '☀️🌙', instruction: '考察类比推理。' },
    { id: 'fri_4', dimension: '流体推理 (FRI)', text: '猫、狗、小鸟、汽车，这里面谁不一样？', emoji: '🐱🐶🐦🚗', instruction: '考察分类推理。' },
    { id: 'fri_5', dimension: '流体推理 (FRI)', text: '鞋子是穿在脚上的，帽子是穿在哪里的？', emoji: '👟🎩', instruction: '考察功能类比。' },
    { id: 'fri_6', dimension: '流体推理 (FRI)', text: '冰变成水，水变成气，气变成什么？', emoji: '🧊💧💨', instruction: '考察状态变化推理。' },
    { id: 'fri_7', dimension: '流体推理 (FRI)', text: '爸爸是男的，妈妈是女的，那爷爷是？', emoji: '👨👩👴', instruction: '考察家庭关系逻辑。' },
    { id: 'fri_8', dimension: '流体推理 (FRI)', text: '大象和蚂蚁坐在天平上，谁会沉下去？', emoji: '⚖️🐘🐜', instruction: '考察物理重量逻辑。' },
    { id: 'fri_9', dimension: '流体推理 (FRI)', text: '1, 2, 3, (?), 5。缺了谁？', emoji: '🔢', instruction: '考察序列推理。' },
    { id: 'fri_10', dimension: '流体推理 (FRI)', text: '所有的花都是香的，这朵是花，它香吗？', emoji: '🌸🌹', instruction: '考察三段论逻辑。' },

    // --- 4. 工作记忆 (WMI) Working Memory ---
    { id: 'wmi_1', dimension: '工作记忆 (WMI)', text: '跟我读：2, 8。现在请你倒过来读。', emoji: '2️⃣8️⃣', instruction: '考察数字广度与操作。' },
    { id: 'wmi_2', dimension: '工作记忆 (WMI)', text: '请重复这几个数字：5, 1, 4。', emoji: '5️⃣1️⃣4️⃣', instruction: '考察顺背数字广度。' },
    { id: 'wmi_3', dimension: '工作记忆 (WMI)', text: '我刚才说了哪三种水果？（苹果、橘子、葡萄）', emoji: '🍎🍊🍇', instruction: '考察词汇记忆。' },
    { id: 'wmi_4', dimension: '工作记忆 (WMI)', text: '拍两下手，再摸摸头。（请模仿）', emoji: '👏🙆', instruction: '考察动作序列记忆。' },
    { id: 'wmi_5', dimension: '工作记忆 (WMI)', text: '先是小狗，后是小猫。请按顺序说出来。', emoji: '🐶🐱', instruction: '考察听觉顺序记忆。' },
    { id: 'wmi_6', dimension: '工作记忆 (WMI)', text: '3, 9, 1, 6。请复述。', emoji: '🔢', instruction: '考察更长数字串记忆。' },
    { id: 'wmi_7', dimension: '工作记忆 (WMI)', text: '红，蓝，黄。请把黄色的念在第一个。', emoji: '🎨', instruction: '考察颜色序列重组。' },
    { id: 'wmi_8', dimension: '工作记忆 (WMI)', text: '1加1等于几？算出来的数再加1呢？', emoji: '➕', instruction: '考察心算工作记忆。' },
    { id: 'wmi_9', dimension: '工作记忆 (WMI)', text: '晚上有月亮星星，白天有什么？（回忆关联）', emoji: '🌙⭐', instruction: '考察联想提取。' },
    { id: 'wmi_10', dimension: '工作记忆 (WMI)', text: '请按从小到大排：3, 1, 5。', emoji: '📊', instruction: '考察数字排序工作记忆。' },

    // --- 5. 加工速度 (PSI) Processing Speed ---
    { id: 'psi_1', dimension: '加工速度 (PSI)', text: '在这堆表情里快速找到五角星 ⭐。', emoji: '🟦🔺⭐🟢', instruction: '考察视觉扫描速度。' },
    { id: 'psi_2', dimension: '加工速度 (PSI)', text: '这里有几只鸭子？快数数。', emoji: '🦆🦆🦆', instruction: '考察快速计数。' },
    { id: 'psi_3', dimension: '加工速度 (PSI)', text: '看到圆圈画⭕，看到方块画❌。（模拟）', emoji: '⭕❌', instruction: '考察编码转换速度。' },
    { id: 'psi_4', dimension: '加工速度 (PSI)', text: '快速指出房间里所有红色的东西。', emoji: '🕵️', instruction: '考察视觉搜索。' },
    { id: 'psi_5', dimension: '加工速度 (PSI)', text: '赛车和自行车谁跑得快？', emoji: '🏎️🚲', instruction: '考察快速判断。' },
    { id: 'psi_6', dimension: '加工速度 (PSI)', text: '用手指最快指出屏幕上的出口。', emoji: '🚪', instruction: '考察手眼协调速度。' },
    { id: 'psi_7', dimension: '加工速度 (PSI)', text: '这两张图哪里不一样？（大家来找茬）', emoji: '🧐', instruction: '考察细节辨识速度。' },
    { id: 'psi_8', dimension: '加工速度 (PSI)', text: '把这些积木按颜色快速分开。', emoji: '🧱', instruction: '考察分类速度。' },
    { id: 'psi_9', dimension: '加工速度 (PSI)', text: '在纸上画三个圈，越快越好。', emoji: '✍️', instruction: '考察书写运动速度。' },
    { id: 'psi_10', dimension: '加工速度 (PSI)', text: '蚂蚁搬家，谁走得最快？', emoji: '🐜🏃', instruction: '考察速度比较。' }
  ];

  currentQuestionIndex = signal(0);
  
  currentQuestion = computed(() => this.questions[this.currentQuestionIndex()]);
  progress = computed(() => ((this.currentQuestionIndex() + 1) / this.questions.length) * 100);

  startTest(profile: ChildProfile) {
    this.profile.set(profile);
    this.currentStep.set('test');
    this.currentQuestionIndex.set(0);
    this.scores.set([]);
  }

  submitAnswer(value: number) {
    const q = this.currentQuestion();
    this.scores.update(prev => [...prev, { questionId: q.id, value }]);
    
    if (this.currentQuestionIndex() < this.questions.length - 1) {
      this.currentQuestionIndex.update(i => i + 1);
    } else {
      this.currentStep.set('finish');
    }
  }

  // Gemini Integration for Deep Analysis
  async generateExpertReport(): Promise<string> {
    const p = this.profile();
    const s = this.scores();
    
    // Prepare prompt
    let promptData = `
    Child Name: ${p?.name}
    Age Info: Born ${p?.dob}, Gender ${p?.gender}
    Location: ${p?.location}
    
    Scores (Scale 1-10 per item):
    `;
    
    s.forEach(score => {
      const q = this.questions.find(quest => quest.id === score.questionId);
      promptData += `- [${q?.dimension}] ${q?.text}: ${score.value}/10\n`;
    });

    const prompt = `
    作为儿童心理测量专家罗素博士（Dr. LUO Su），请根据以下WISC-V（韦氏儿童智力量表第五版）的深度测试数据，生成一份详尽的专业分析报告。
    
    要求：
    1. 语气专业、学术、客观，富有同理心，符合高端教育咨询风格。
    2. 使用中文。
    3. 请分别对五个核心维度（言语理解 VCI、视觉空间 VSI、流体推理 FRI、工作记忆 WMI、加工速度 PSI）进行详细评估。
    4. 结合5-7岁中国儿童的认知发展特点，指出该儿童的认知强项和潜在提升空间。
    5. 给出具体的、可操作的家庭教育建议和训练游戏。
    6. 报告结尾包含“罗素博士 (Dr. LUO Su) 独家深度分析”字样。

    测试数据：
    ${promptData}
    `;

    try {
      const ai = new GoogleGenAI({ apiKey: process.env['API_KEY'] });
      const model = ai.getGenerativeModel({ model: 'gemini-2.5-flash' });
      
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }]
      });
      
      return result.response.text();
    } catch (error) {
      console.error('Gemini API Error:', error);
      return `无法连接智能分析服务。请手动分析以下原始数据：\n\n${promptData}`;
    }
  }

  downloadReport(content: string) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DrLuo_WISC-V_Report_${this.profile()?.name || 'Child'}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}
