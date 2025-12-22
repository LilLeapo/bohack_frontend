import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "../hooks/useToast";
import { agreementContent } from "../data/agreementContent";
import type { Language, AgreementType } from "../data/agreementContent";
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import MuiCard from '@mui/material/Card';
import FormLabel from '@mui/material/FormLabel';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Link from '@mui/material/Link';
import { styled } from '@mui/material/styles';
import { Plus, Trash2 } from "lucide-react";
import AppTheme from "../theme/AppTheme";
import { registrationService } from "../lib/api/registrationService";
import { uploadService } from "../lib/api/uploadService";
import { useAuthStore } from "../stores/authStore";
import FileUpload from "../components/ui/FileUpload";
import {
  registrationFormSchema,
  question1Options,
  question2Options,
  type RegistrationFormData,
} from "../schemas/registrationSchema";
import type { RegistrationNote } from "../types/api";

const Card = styled(MuiCard)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignSelf: 'center',
  width: '100%',
  padding: theme.spacing(5),
  gap: theme.spacing(2.5),
  margin: 'auto',
  maxWidth: '800px',
  // Premium card styling with glassmorphism
  background: 'linear-gradient(180deg, rgba(20, 20, 20, 0.6) 0%, rgba(0, 0, 0, 0.8) 100%)',
  border: '1px solid rgba(255, 255, 255, 0.08)',
  borderRadius: 16,
  backdropFilter: 'blur(10px)',
  // Bevel effect with inner highlight
  boxShadow: '0 4px 24px -1px rgba(0, 0, 0, 0.3), inset 0 1px 0 0 rgba(255, 255, 255, 0.06)',
  transition: 'border-color 0.3s ease',
  '&:hover': {
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
}));

const Container = styled(Stack)(() => ({
  minHeight: '100vh',
  padding: '2rem',
  // Deep black background with subtle grid
  backgroundColor: '#050505',
  backgroundImage: `
    linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)
  `,
  backgroundSize: '50px 50px',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'flex-start',
  paddingTop: '4rem',
}));

const RegisterPage = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [apiError, setApiError] = useState("");
  const [existingRegistration, setExistingRegistration] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<AgreementType>("terms");
  const [currentLanguage, setCurrentLanguage] = useState<Language>("zh");
  const [isFormSubmitting, setIsFormSubmitting] = useState(false);
  const user = useAuthStore((state) => state.user);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    trigger,
    control,
    watch,
    setError,
    getValues,
    clearErrors,
  } = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationFormSchema),
    defaultValues: {
      gender: "male",
      hearAbout: "",
      pastActivities: [],
      question1: { question: "", answer: "" },
      question2: { question: question2Options[0], answer: "" },
      wechat: "",
      agreementAccepted: false,
    },
    mode: "onChange",
  });

  const agreementAccepted = watch("agreementAccepted");

  const { fields, append, remove } = useFieldArray({
    control,
    name: "pastActivities",
  });

  useEffect(() => {
    const checkRegistrationStatus = async () => {
      try {
        const response = await registrationService.getRegistrationStatus();
        if ((response.code === 200 || response.code === 0) && response.data && response.data.status === "pending") {
          setExistingRegistration(response.data);
        } else {
          setExistingRegistration(null);
        }
      } catch (error) {
        setExistingRegistration(null);
      } finally {
        setLoading(false);
      }
    };
    checkRegistrationStatus();
  }, []);

  useEffect(() => {
    if (user?.email) {
      setValue("email", user.email);
    }
  }, [user, setValue]);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setUploadedFileName(file.name);
    setValue("resumeUrl", file.name); // Set resumeUrl for validation
    clearErrors("resumeUrl");
    setApiError("");
  };

  const handleFileRemove = () => {
    setSelectedFile(null);
    setUploadedFileName("");
    setValue("resumeUrl", ""); // Clear resumeUrl
  };

  const handleNextStep = async () => {
    let fieldsToValidate: any[] = [];
    if (currentStep === 0) {
      fieldsToValidate = ["nickname", "fullName", "gender", "birthDate", "school", "phone", "wechat", "email", "hearAbout", "resumeUrl"];
    } else if (currentStep === 1) {
      fieldsToValidate = ["technicalSkills"];
    }
    const isValid = await trigger(fieldsToValidate as any);
    if (!isValid) return;

    // 当第一页通过字段校验后，额外保证联系方式至少填写一项。
    if (currentStep === 0) {
      const values = getValues();
      const phoneFilled = !!(values as any).phone;
      const wechatFilled = !!(values as any).wechat;
      if (!phoneFilled && !wechatFilled) {
        setError("phone", { type: "manual", message: "请输入手机号或微信号" });
        setError("wechat", { type: "manual", message: "请输入手机号或微信号" });
        return;
      }
      if (phoneFilled || wechatFilled) {
        clearErrors(["phone", "wechat"]);
      }
      // 额外校验：hearAbout 必填（与 schema 保持一致）
      if (!((values as any).hearAbout && (values as any).hearAbout.length > 0)) {
        setError("hearAbout", { type: "manual", message: "请告诉我们您是如何了解到本次活动的" });
        return;
      } else {
        clearErrors(["hearAbout"]);
      }
    }

    setCurrentStep(currentStep + 1);
  };

  const handleOpenDialog = (type: AgreementType) => {
    setDialogType(type);
    setCurrentLanguage("zh"); // 每次打开弹窗时重置为中文
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  const onSubmit = async (values: RegistrationFormData) => {
    // 过滤掉空的 pastActivities 项
    if (values.pastActivities && values.pastActivities.length > 0) {
      const filteredActivities = values.pastActivities.filter(
        activity => activity.name.trim() !== "" && activity.description.trim() !== ""
      );
      setValue("pastActivities", filteredActivities);
    }

    // 检查表单验证是否通过
    const isValid = await trigger();
    if (!isValid) {
      return;
    }

    setIsFormSubmitting(true);
    setApiError("");

    try {
      let attachmentIds: number[] = [];

      // 如果有选中的简历文件，先上传简历
      if (selectedFile) {
        const uploadResponse = await uploadService.uploadFile(selectedFile, "registration");
        if (uploadResponse.code === 200 || uploadResponse.code === 0) {
          attachmentIds = [uploadResponse.data.attachment_id];
        } else {
          throw new Error(uploadResponse.message || "简历上传失败");
        }
      }

      const note: RegistrationNote = {
        basicInfo: {
          nickname: values.nickname,
          fullName: values.fullName,
          gender: values.gender,
          birthDate: values.birthDate,
          school: values.school,
          phone: [values.phone, (values as any).wechat].filter(Boolean).join(' / '),
          email: values.email,
          resumeUrl: selectedFile ? "已通过attachment_id上传" : undefined,
          hearAbout: values.hearAbout,
        },
        skills: {
          technicalSkills: values.technicalSkills,
          pastActivities: values.pastActivities,
          portfolioLinks: values.portfolioLinks,
        },
        reflections: {
          question1: values.question1,
          question2: values.question2,
          question3: values.question3,
        },
      };

      const requestData = {
        // description: JSON.stringify(note),
        note: JSON.stringify(note),
        attachment_id: attachmentIds.length > 0 ? attachmentIds : undefined
      };

      const response = await registrationService.submitRegistration(requestData);
      if (response.code === 200 || response.code === 0) {
        showToast("报名成功！", "success");
        setTimeout(() => {
          navigate("/");
        }, 1000);
      }
    } catch (error: any) {
      console.error("[RegisterPage] 报名失败:", error);
      const errorMessage = error.message || "未知错误";
      setApiError(`报名失败，请重试。\n错误信息：${errorMessage}\n\n您可以将此错误信息截图发送给工作人员以获得帮助。`);
    } finally {
      setIsFormSubmitting(false);
    }
  };

  if (loading) {
    return (
      <AppTheme>
        <Container justifyContent="center" alignItems="center">
          <Typography color="white">加载中...</Typography>
        </Container>
      </AppTheme>
    );
  }

  if (existingRegistration) {
    return (
      <AppTheme>
        <Container justifyContent="center" alignItems="center">
          <Card>
            <Typography variant="h4" textAlign="center">报名状态</Typography>
            <Alert severity="success">
              <Typography variant="h6">您已成功报名 BoHack 2025！</Typography>
              <Typography variant="body2">请耐心等待通知</Typography>
            </Alert>
          </Card>
        </Container>
      </AppTheme>
    );
  }

  return (
    <AppTheme>
      <Container>
        <Card>
          <Typography
            variant="h4"
            textAlign="center"
            sx={{
              background: 'linear-gradient(to bottom, #fff 0%, #888 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontWeight: 700,
              letterSpacing: '-0.02em',
            }}
          >
            报名参加 BoHack 2025
          </Typography>
          <Typography variant="body2" textAlign="center" color="text.secondary">
            感谢您对Bohack 2025的关注，请填写以下报名信息，我们会通过邮箱通知结果和下一步指引。
          </Typography>

          <Stepper activeStep={currentStep} sx={{ my: 3 }}>
            <Step><StepLabel>基本信息</StepLabel></Step>
            <Step><StepLabel>技能经历</StepLabel></Step>
            <Step><StepLabel>思考问题</StepLabel></Step>
          </Stepper>

          {apiError && <Alert severity="error">{apiError}</Alert>}

          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            {currentStep === 0 && (
              <Stack spacing={3}>
                <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }} gap={2}>
                  <FormControl fullWidth>
                    <FormLabel>昵称 *</FormLabel>
                    <TextField {...register("nickname")} autoComplete="nickname" error={!!errors.nickname} helperText={errors.nickname?.message} />
                  </FormControl>
                  <FormControl fullWidth>
                    <FormLabel>真实姓名 *</FormLabel>
                    <TextField {...register("fullName")} autoComplete="name" error={!!errors.fullName} helperText={errors.fullName?.message} />
                  </FormControl>
                  <FormControl fullWidth>
                    <FormLabel>性别 *</FormLabel>
                    <Select {...register("gender")} value={watch("gender") || "male"}>
                      <MenuItem value="male">男</MenuItem>
                      <MenuItem value="female">女</MenuItem>
                      <MenuItem value="other">其他</MenuItem>
                    </Select>
                  </FormControl>
                  <FormControl fullWidth>
                    <FormLabel>出生日期 *</FormLabel>
                    <TextField type="date" {...register("birthDate")} autoComplete="bday" error={!!errors.birthDate} helperText={errors.birthDate?.message} />
                  </FormControl>
                  <FormControl fullWidth>
                    <FormLabel>学校/机构 *</FormLabel>
                    <TextField {...register("school")} autoComplete="organization" error={!!errors.school} helperText={errors.school?.message} />
                  </FormControl>
                  <FormControl fullWidth>
                    <FormLabel>联系方式 *</FormLabel>
                    <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }} gap={2}>
                      <TextField
                        fullWidth
                        {...register("phone")}
                        autoComplete="tel"
                        error={!!errors.phone}
                        helperText={errors.phone?.message}
                        placeholder="请输入手机号"
                      />
                      <TextField
                        fullWidth
                        {...register("wechat")}
                        autoComplete="off"
                        error={!!errors.wechat}
                        helperText={errors.wechat?.message}
                        placeholder="请输入微信号"
                      />
                    </Box>
                  </FormControl>
                  <FormControl fullWidth sx={{ gridColumn: { sm: 'span 2' } }}>
                    <FormLabel>邮箱 *（请确保您的邮箱能收到消息，未来重要通知将通过邮箱发送）</FormLabel>
                    <TextField
                      {...register("email")}
                      autoComplete="email"
                      error={!!errors.email}
                      helperText={errors.email?.message}
                      onChange={(e) => {
                        register("email").onChange(e);
                        // Clear email error when user types a valid email
                        if (e.target.value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.target.value)) {
                          clearErrors("email");
                        }
                      }}
                    />
                  </FormControl>
                </Box>
                <FormControl fullWidth>
                  <FormLabel>您在何处了解到本次活动的 *</FormLabel>
                  <Select {...register("hearAbout")} value={watch("hearAbout") || ""} error={!!errors.hearAbout}>
                    <MenuItem value="">请选择</MenuItem>
                    <MenuItem value="微信朋友圈/社群">微信朋友圈/社群</MenuItem>
                    <MenuItem value="朋友/同事/家人推荐">朋友/同事/家人推荐</MenuItem>
                    <MenuItem value="线下海报/宣传单页">线下海报/宣传单页</MenuItem>
                    <MenuItem value="公众号推文">公众号推文</MenuItem>
                    <MenuItem value="其他">其他</MenuItem>
                  </Select>
                  {errors.hearAbout && <FormHelperText error>{errors.hearAbout.message}</FormHelperText>}
                </FormControl>

                {/* 简历上传功能 */}
                <FormControl fullWidth error={!!errors.resumeUrl}>
                  <FormLabel>上传简历 *</FormLabel>
                  <FileUpload
                    onFileSelect={handleFileSelect}
                    onFileRemove={handleFileRemove}
                    accept=".pdf"
                    maxSize={20}
                    uploadedFileName={uploadedFileName}
                    error={apiError}
                  />
                  {errors.resumeUrl ? (
                    <FormHelperText error>{errors.resumeUrl.message}</FormHelperText>
                  ) : (
                    <FormHelperText>
                      请上传简历，以便我们更好的了解你；仅支持单个 PDF 文件，最大 20MB
                    </FormHelperText>
                  )}
                </FormControl>

                <Box display="flex" justifyContent="flex-end">
                  <Button variant="contained" onClick={handleNextStep}>下一步</Button>
                </Box>
              </Stack>
            )}

            {currentStep === 1 && (
              <Stack spacing={3}>
                <FormControl fullWidth>
                  <FormLabel>你擅长的技术或产品技能 *</FormLabel>
                  <TextField multiline rows={4} {...register("technicalSkills")} error={!!errors.technicalSkills} helperText={errors.technicalSkills?.message} />
                </FormControl>
                <Box>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="body2">请列出你过去的活动/项目/奖项(可选)</Typography>
                    <Button size="small" startIcon={<Plus size={16} />} onClick={() => append({ name: "", description: "" })}>添加</Button>
                  </Box>
                  {fields.map((field, index) => (
                    <Box key={field.id} sx={{ p: 2, mb: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                      <Box display="flex" justifyContent="space-between" mb={1}>
                        <Typography variant="body2">活动/项目/奖项 {index + 1}</Typography>
                        <IconButton size="small" onClick={() => remove(index)}><Trash2 size={16} /></IconButton>
                      </Box>
                      <Stack spacing={2}>
                        <TextField size="small" placeholder="活动/项目/奖项名称" {...register(`pastActivities.${index}.name`)} />
                        <TextField size="small" placeholder="描述" multiline rows={2} {...register(`pastActivities.${index}.description`)} />
                      </Stack>
                    </Box>
                  ))}
                </Box>
                <FormControl fullWidth>
                  <FormLabel>如果你有作品集/个人网站/Github/Linkedln或其他链接，请在下面列出(可选)</FormLabel>
                  <TextField multiline rows={3} {...register("portfolioLinks")} />
                </FormControl>
                <Box display="flex" justifyContent="space-between">
                  <Button variant="outlined" onClick={() => setCurrentStep(0)}>上一步</Button>
                  <Button variant="contained" onClick={handleNextStep}>下一步</Button>
                </Box>
              </Stack>
            )}

            {currentStep === 2 && (
              <Stack spacing={3}>
                <Box>
                  <FormLabel>思考问题 1 *</FormLabel>
                  <Select {...register("question1.question")} value={watch("question1.question") || ""} fullWidth sx={{ mb: 2 }}>
                    <MenuItem value="">请选择一个问题</MenuItem>
                    {question1Options.map((q) => <MenuItem key={q} value={q}>{q}</MenuItem>)}
                  </Select>
                  <FormControl fullWidth>
                    <FormLabel>您的回答</FormLabel>
                    <TextField multiline rows={5} {...register("question1.answer")} error={!!errors.question1?.answer} helperText={errors.question1?.answer?.message} />
                  </FormControl>
                </Box>
                <Box>
                  <FormLabel>思考问题 2 *</FormLabel>
                  <Typography variant="body1" sx={{ mb: 2, fontWeight: 'bold' }}>
                    请阐述最近的产品设计或创业思考
                  </Typography>
                  <FormControl fullWidth>
                    <FormLabel>您的回答</FormLabel>
                    <TextField multiline rows={5} {...register("question2.answer")} error={!!errors.question2?.answer} helperText={errors.question2?.answer?.message} />
                  </FormControl>
                </Box>
                <FormControl fullWidth>
                  <FormLabel>你会推荐身边的哪位朋友参加BoHack黑客松，为什么?(可选)</FormLabel>
                  <TextField multiline rows={3} {...register("question3")} />
                </FormControl>

                {/* 用户协议和隐私政策 */}
                <FormControl fullWidth error={!!errors.agreementAccepted}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        {...register("agreementAccepted")}
                        color="primary"
                      />
                    }
                    label={
                      <Typography variant="body2">
                        我已阅读并同意
                        <Link
                          component="button"
                          type="button"
                          onClick={() => handleOpenDialog("terms")}
                          sx={{ mx: 0.5 }}
                        >
                          用户协议
                        </Link>
                        和
                        <Link
                          component="button"
                          type="button"
                          onClick={() => handleOpenDialog("privacy")}
                          sx={{ mx: 0.5 }}
                        >
                          隐私政策
                        </Link>
                      </Typography>
                    }
                  />
                  {errors.agreementAccepted && (
                    <FormHelperText error>{errors.agreementAccepted.message}</FormHelperText>
                  )}
                </FormControl>

                <Box display="flex" justifyContent="space-between">
                  <Button variant="outlined" onClick={() => setCurrentStep(1)}>上一步</Button>
                  <Button variant="contained" type="submit" disabled={isFormSubmitting}>
                    {isFormSubmitting ? '提交中...' : '提交报名'}
                  </Button>
                </Box>
              </Stack>
            )}
          </Box>
        </Card>

        {/* 用户协议和隐私政策弹窗 */}
        <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h6">
                {dialogType === "terms" ?
                  (currentLanguage === "zh" ? "用户协议" : "User Agreement") :
                  (currentLanguage === "zh" ? "隐私政策" : "Privacy Policy")
                }
              </Typography>
              <Box display="flex" gap={1}>
                <Button
                  variant={currentLanguage === "zh" ? "contained" : "outlined"}
                  size="small"
                  onClick={() => setCurrentLanguage("zh")}
                >
                  中文
                </Button>
                <Button
                  variant={currentLanguage === "en" ? "contained" : "outlined"}
                  size="small"
                  onClick={() => setCurrentLanguage("en")}
                >
                  English
                </Button>
              </Box>
            </Box>
          </DialogTitle>
          <DialogContent>
            <Typography variant="body1" sx={{ mt: 2, whiteSpace: 'pre-line', maxHeight: '400px', overflowY: 'auto' }}>
              {agreementContent[dialogType][currentLanguage]}
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>
              {currentLanguage === "zh" ? "关闭" : "Close"}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </AppTheme>
  );

};

export default RegisterPage;
