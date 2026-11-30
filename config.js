// 只需要改这个文件：Supabase 连接信息 + 问卷题目。
window.SURVEY = {
  // Supabase 控制台 → Project Settings → API 里复制
  supabaseUrl: "https://advicviqohlkibqulzgn.supabase.co",
  supabaseKey: "sb_publishable_-6RB_2NXeDyea3qygCERqw_5-XuQbIZ",

  // 换一个 surveyId 就等于开一份全新的问卷（旧答案仍保留在数据库里，但不再显示）
  surveyId: "workshop-1",

  title: "Workshop Live Survey",
  description: "Take a minute to answer a few questions. Results appear live on the big screen.",

  // type: "single" 单选 | "multiple" 多选 | "text" 开放题
  // id 必须唯一；收集开始后不要再改 id 和选项文字，否则统计会对不上
  questions: [
    {
      id: "q1",
      type: "single",
      title: "How often do you use AI tools at work?",
      options: ["Every day", "Occasionally", "Tried once or twice", "Never"],
      required: true,
    },
    {
      id: "q2",
      type: "multiple",
      title: "What do you most want to get out of today's workshop? (Select all that apply)",
      options: ["Core concepts", "Real-world examples", "Hands-on practice", "Best practices", "Lessons learned"],
      required: true,
    },
    {
      id: "q3",
      type: "text",
      title: "What is the biggest challenge in your work right now?",
      required: false,
    },
  ],
};
