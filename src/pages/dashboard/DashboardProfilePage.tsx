import Input from "../../components/ui/Input";
import Textarea from "../../components/ui/Textarea";
import Button from "../../components/ui/Button";

const DashboardProfilePage = () => {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold text-text-head">个人资料</h1>
        <p className="text-sm text-text-body">
          完善你的基本信息、技能标签与社交链接，便于队友和导师了解你。
        </p>
      </header>

      <form className="space-y-6 rounded-md border border-border-main bg-bg-surface p-6 shadow-subtle">
        <section className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-head">姓名</label>
            <Input defaultValue="张晨" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-head">昵称</label>
            <Input placeholder="例如：Luna" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-head">所在城市</label>
            <Input placeholder="上海" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-head">公司 / 学校</label>
            <Input placeholder="BoHack Labs" />
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-head">技能标签</label>
            <Input placeholder="如 React, Rust, UI Motion" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-head">社交链接</label>
            <Input placeholder="https://github.com/username" />
          </div>
        </section>

        <div className="space-y-2">
          <label className="text-sm font-medium text-text-head">个人简介</label>
          <Textarea rows={5} placeholder="用几句话介绍你擅长的领域、代表作品或参赛目标。" />
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="secondary" type="button">
            取消
          </Button>
          <Button type="submit">保存修改</Button>
        </div>
      </form>
    </div>
  );
};

export default DashboardProfilePage;
