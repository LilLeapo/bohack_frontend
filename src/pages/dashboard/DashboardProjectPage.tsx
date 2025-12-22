import { useState } from "react";
import Input from "../../components/ui/Input";
import Textarea from "../../components/ui/Textarea";
import Button from "../../components/ui/Button";
import BuyAdModal from "../../components/sections/BuyAdModal";
import { Megaphone } from "lucide-react";

const DashboardProjectPage = () => {
  const [isAdModalOpen, setIsAdModalOpen] = useState(false);

  return (
    <div className="space-y-8">
      <BuyAdModal
        isOpen={isAdModalOpen}
        onClose={() => setIsAdModalOpen(false)}
      />

      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold text-text-head">项目提交</h1>
          <p className="text-sm text-text-body">
            提交内容将用于技术验收与决赛评审。请确保信息准确，附件可在截止前反复更新。
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => setIsAdModalOpen(true)}
          className="flex items-center gap-2 border-primary/50 text-primary hover:bg-primary/10"
        >
          <Megaphone className="w-4 h-4" />
          Promote Project
        </Button>
      </header>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <form className="space-y-5 rounded-md border border-border-main bg-bg-surface p-6 shadow-subtle">
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-head">项目名称</label>
            <Input placeholder="输入项目名称" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-head">一句话 Slogan</label>
            <Input placeholder="一句话介绍项目亮点" />
          </div>
          {/* ... 余下代码 ... */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-head">赛道</label>
            <select className="h-12 w-full rounded-md border border-border-main bg-bg-surface px-4 text-sm text-text-body focus:border-accent-purple focus:outline-none focus:ring-0">
              <option>AI 驱动体验</option>
              <option>未来城市</option>
              <option>开放金融</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-head">项目简介</label>
            <Textarea rows={5} placeholder="描述问题、解决方案、目标用户及技术实现" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-head">
                Demo 地址
              </label>
              <Input placeholder="https://demo.example.com" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-head">
                GitHub 仓库
              </label>
              <Input placeholder="https://github.com/your-team/project" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-head">技术栈</label>
            <Textarea rows={4} placeholder="列出主要使用的框架、语言、第三方服务等" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-head">上传附件</label>
            <div className="flex flex-col gap-3 rounded-md border border-dashed border-border-main p-6 text-center text-sm">
              <p className="text-text-muted">
                拖拽文件或点击上传（支持 PDF、PPT、图片，单个不超过 20MB）
              </p>
              <Button variant="secondary" className="mx-auto w-fit text-sm">
                选择文件
              </Button>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary">
              保存草稿
            </Button>
            <Button type="submit">提交项目</Button>
          </div>
        </form>

        <aside className="space-y-5 rounded-md border border-border-main bg-bg-surface p-6 text-sm text-text-body shadow-subtle">
          <div>
            <h2 className="text-base font-semibold text-text-head">提交要求</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>Demo 必须可运行，可附上体验账号。</li>
              <li>代码仓库需包含 README 与部署说明。</li>
              <li>附件建议包含展示文稿或产品介绍文档。</li>
            </ul>
          </div>
          <div>
            <h2 className="text-base font-semibold text-text-head">关键时间节点</h2>
            <ul className="mt-3 space-y-2">
              <li>
                <span className="text-text-head">10 月 30 日 12:00</span> - 提交初稿
              </li>
              <li>
                <span className="text-text-head">11 月 8 日 09:00</span> - 最终提交截止
              </li>
              <li>
                <span className="text-text-head">11 月 8 日 14:00</span> - 决赛路演
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default DashboardProjectPage;
