import { z } from "zod";

// Page 1: Basic Information Schema
export const basicInfoSchema = z.object({
  nickname: z.string().min(1, "请输入昵称"),
  fullName: z.string().min(1, "请输入真实姓名"),
  gender: z.enum(["male", "female", "other"], {
    required_error: "请选择性别",
  }),
  birthDate: z.string().min(1, "请选择出生日期"),
  school: z.string().min(1, "请输入学校名称"),
  phone: z
    .string()
    .optional()
    .refine((value) => {
      if (value === undefined || value === null || value === "") return true;
      // 手机号验证: 1开头，11位数字
      const phoneRegex = /^1[3-9]\d{9}$/;
      return phoneRegex.test(value);
    }, "请输入有效的手机号"),
  wechat: z
    .string()
    .optional()
    .refine((value) => {
      if (value === undefined || value === null || value === "") return true;
      // 微信号验证: 6-20位，可包含字母、数字、下划线、减号
      const wechatRegex = /^[a-zA-Z0-9_-]{6,20}$/;
      return wechatRegex.test(value);
    }, "请输入有效的微信号"),
  email: z.string().min(1, "请输入邮箱").email("请输入有效的邮箱地址"),
  resumeUrl: z.string().min(1, "请上传简历"),
  hearAbout: z.string().min(1, "请告诉我们您是如何了解到本次活动的"),
});


// Page 2: Skills Schema
export const skillsSchema = z.object({
  technicalSkills: z.string().min(1, "请输入您的技术技能"),
  pastActivities: z
    .array(
      z.object({
        name: z.string().optional().default(""),
        description: z.string().optional().default(""),
      })
    )
    .optional(),
  portfolioLinks: z.string().optional(),
});

// Page 3: Reflection Questions Schema
export const reflectionSchema = z.object({
  question1: z.object({
    question: z.string().min(1, "请选择问题"),
    answer: z.string().min(1, "请回答问题"),
  }),
  question2: z.object({
    question: z.string().min(1, "请选择问题"),
    answer: z.string().min(1, "请回答问题"),
  }),
  question3: z.string().optional(),
  agreementAccepted: z.boolean().refine(val => val === true, {
    message: "请阅读并同意用户协议和隐私政策"
  }),
});

// Complete Registration Form Schema
export const registrationFormSchema = z.object({
  ...basicInfoSchema.shape,
  ...skillsSchema.shape,
  ...reflectionSchema.shape,
}).refine((data) => {
  return !!(data.phone || (data as any).wechat);
}, {
  message: "请输入手机号或微信号",
  path: ["phone"],
});

export type BasicInfoFormData = z.infer<typeof basicInfoSchema>;
export type SkillsFormData = z.infer<typeof skillsSchema>;
export type ReflectionFormData = z.infer<typeof reflectionSchema>;
export type RegistrationFormData = z.infer<typeof registrationFormSchema>;

// Reflection question options
export const question1Options = [
  "人类的智能本质是否在可被模拟之列？若不可，那人类智能之不可还原性在哪里？",
  "如果人工智能的自我意识只是模仿，那'自我'是否仍然成立？",
  "我们是否有理由相信一个具备情感反应的人工智能也拥有'感受'？",
  "当预测成为常态，我们是否还拥有'自由意志'？",
  "人机关系的终极形式，是主仆、协作、融合，还是超越？",
  "请阐述自己比较相信或坚持的价值观及理解",
];

export const question2Options = [
  "请阐述最近的产品设计或创业思考",
];