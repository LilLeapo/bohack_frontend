import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Textarea from "../../components/ui/Textarea";

const DashboardRegistrationPage = () => {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold text-text-head">我的报名</h1>
        <p className="text-sm text-text-body">
          查看报名资料与审核状态，如需修改信息请联系组委会。部分字段开放补充说明。
        </p>
      </header>

      <div className="rounded-md border border-border-main bg-bg-surface p-6 shadow-subtle">
        <div className="flex flex-col gap-3 border-b border-border-main pb-6 text-sm text-text-body sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-text-muted">
              报名状态
            </p>
            <p className="text-lg font-semibold text-accent-purple">待审核</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-text-muted">
              提交时间
            </p>
            <p className="text-sm text-text-head">2025-09-26 14:32</p>
          </div>
        </div>

        <div className="grid gap-6 py-6 sm:grid-cols-2 text-sm">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-text-muted">
              姓名
            </p>
            <p className="mt-2 text-text-head">张晨</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-text-muted">
              邮箱
            </p>
            <p className="mt-2 text-text-head">chen@example.com</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-text-muted">
              参赛角色
            </p>
            <p className="mt-2 text-text-head">工程师</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-text-muted">
              是否需要组队
            </p>
            <p className="mt-2 text-text-head">需要</p>
          </div>
        </div>

        <form className="space-y-4 border-t border-border-main pt-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-head">
              补充信息
            </label>
            <Textarea
              rows={4}
              placeholder="如有额外需求（住宿、饮食、硬件等），请在此说明。"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-head">
              备用联系方式
            </label>
            <Input placeholder="微信 / Telegram / 备用邮箱" />
          </div>
          <div className="flex justify-end">
            <Button type="button">提交更新</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DashboardRegistrationPage;
