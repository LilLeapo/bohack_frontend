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
  padding: theme.spacing(4),
  gap: theme.spacing(2),
  margin: 'auto',
  maxWidth: '800px',
  boxShadow: 'hsla(220, 30%, 5%, 0.05) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.05) 0px 15px 35px -5px',
}));

const Container = styled(Stack)(() => ({
  minHeight: '100vh',
  padding: '2rem',
  backgroundImage: 'radial-gradient(at 50% 50%, hsla(210, 100%, 16%, 0.5), hsl(220, 30%, 5%))',
  backgroundRepeat: 'no-repeat',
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
  const [contactType, setContactType] = useState<"phone" | "wechat">("phone");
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
  } = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationFormSchema),
    defaultValues: {
      gender: "male",
      pastActivities: [],
      question1: { question: "", answer: "" },
      question2: { question: question2Options[0], answer: "" },
      contactType: "phone",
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
        console.log("[RegisterPage] 报名状态响应:", response);
        if ((response.code === 200 || response.code === 0) && response.data && response.data.status === "pending") {
          console.log("[RegisterPage] 用户已报名:", response.data);
          setExistingRegistration(response.data);
        } else {
          console.log("[RegisterPage] 用户未报名");
        }
      } catch (error) {
        console.log("[RegisterPage] 获取报名状态失败:", error);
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
    setApiError("");
  };

  const handleFileRemove = () => {
    setSelectedFile(null);
    setUploadedFileName("");
  };

  const handleNextStep = async () => {
    let fieldsToValidate: any[] = [];
    if (currentStep === 0) {
      fieldsToValidate = ["nickname", "fullName", "gender", "birthDate", "school", "contactType", "phone", "email", "hearAbout"];
    } else if (currentStep === 1) {
      fieldsToValidate = ["technicalSkills"];
    }
    const isValid = await trigger(fieldsToValidate as any);
    if (isValid) setCurrentStep(currentStep + 1);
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
    console.log("[RegisterPage] onSubmit 函数被调用");
    console.log("[RegisterPage] 表单数据:", values);
    console.log("[RegisterPage] 表单验证错误:", errors);
    console.log("[RegisterPage] 用户协议勾选状态:", values.agreementAccepted);
    
    // 检查表单验证是否通过
    const isValid = await trigger();
    console.log("[RegisterPage] 表单验证是否通过:", isValid);
    
    if (!isValid) {
      console.log("[RegisterPage] 表单验证失败，停止提交");
      console.log("[RegisterPage] 详细验证错误:", errors);
      return;
    }
    
    console.log("[RegisterPage] 表单验证通过，开始提交流程");
    setIsFormSubmitting(true);
    setApiError("");
    
    console.log("[RegisterPage] 开始提交报名");
    console.log("[RegisterPage] 用户协议是否勾选:", values.agreementAccepted);

    try {
      let attachmentIds: number[] = [];
      
      // 如果有选中的简历文件，先上传简历
      if (selectedFile) {
        console.log("[RegisterPage] 开始上传简历文件");
        const uploadResponse = await uploadService.uploadFile(selectedFile, "registration");
        console.log("[RegisterPage] 简历上传响应:", uploadResponse);
        
        if (uploadResponse.code === 200 || uploadResponse.code === 0) {
          attachmentIds = [uploadResponse.data.attachment_id];
          console.log("[RegisterPage] 简历上传成功，attachment_id:", uploadResponse.data.attachment_id);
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
          phone: values.phone,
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

      console.log("[RegisterPage] 报名信息:", note);
      const requestData = { 
        description: JSON.stringify(note),
        attachment_id: attachmentIds.length > 0 ? attachmentIds : undefined
      };
      console.log("[RegisterPage] 请求数据:", requestData);

      const response = await registrationService.submitRegistration(requestData);
      console.log("[RegisterPage] API 响应:", response);

      if (response.code === 200 || response.code === 0) {
        console.log("[RegisterPage] 报名成功");
        showToast("报名成功！", "success");
        setTimeout(() => {
          navigate("/");
        }, 3000);
      }
    } catch (error: any) {
      console.error("[RegisterPage] 报名失败:", error);
      setApiError(error.message || "报名失败，请重试");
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
          <Typography variant="h4" textAlign="center">报名参加 BoHack 2025</Typography>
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
                    <TextField {...register("nickname")} error={!!errors.nickname} helperText={errors.nickname?.message} />
                  </FormControl>
                  <FormControl fullWidth>
                    <FormLabel>真实姓名 *</FormLabel>
                    <TextField {...register("fullName")} error={!!errors.fullName} helperText={errors.fullName?.message} />
                  </FormControl>
                  <FormControl fullWidth>
                    <FormLabel>性别 *</FormLabel>
                    <Select {...register("gender")} defaultValue="male">
                      <MenuItem value="male">男</MenuItem>
                      <MenuItem value="female">女</MenuItem>
                      <MenuItem value="other">其他</MenuItem>
                    </Select>
                  </FormControl>
                  <FormControl fullWidth>
                    <FormLabel>出生日期 *</FormLabel>
                    <TextField type="date" {...register("birthDate")} error={!!errors.birthDate} helperText={errors.birthDate?.message} />
                  </FormControl>
                  <FormControl fullWidth>
                    <FormLabel>学校/机构 *</FormLabel>
                    <TextField {...register("school")} error={!!errors.school} helperText={errors.school?.message} />
                  </FormControl>
                  <FormControl fullWidth>
                    <FormLabel>联系方式 *</FormLabel>
                    <Select 
                      {...register("contactType")}
                      value={contactType} 
                      onChange={(e) => setContactType(e.target.value as "phone" | "wechat")}
                      sx={{ mb: 2 }}
                    >
                      <MenuItem value="phone">手机号</MenuItem>
                      <MenuItem value="wechat">微信</MenuItem>
                    </Select>
                    <TextField 
                      {...register("phone")} 
                      error={!!errors.phone} 
                      helperText={errors.phone?.message}
                      placeholder={contactType === "phone" ? "请输入手机号" : "请输入微信号"}
                    />
                  </FormControl>
                  <FormControl fullWidth sx={{ gridColumn: { sm: 'span 2' } }}>
                    <FormLabel>邮箱 *（请确保您的邮箱能收到消息，未来重要通知将通过邮箱发送）</FormLabel>
                    <TextField {...register("email")} error={!!errors.email} helperText={errors.email?.message} />
                  </FormControl>
                </Box>
                <FormControl fullWidth>
                  <FormLabel>您在何处了解到本次活动的 *</FormLabel>
                  <Select {...register("hearAbout")} defaultValue="" error={!!errors.hearAbout}>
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
                <FormControl fullWidth>
                  <FormLabel>上传简历 (可选)</FormLabel>
                  <FileUpload
                    onFileSelect={handleFileSelect}
                    onFileRemove={handleFileRemove}
                    accept=".pdf,.jpg,.jpeg,.png,.gif,.webp"
                    maxSize={10}
                    uploadedFileName={uploadedFileName}
                    error={apiError}
                  />
                  <FormHelperText>
                    支持 PDF、JPG、PNG、GIF、WEBP 格式，最大 10MB
                  </FormHelperText>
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
                  <Select {...register("question1.question")} defaultValue="" fullWidth sx={{ mb: 2 }}>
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
