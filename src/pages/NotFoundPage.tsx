import { Link } from "react-router-dom";
import Container from "../components/ui/Container";
import Button from "../components/ui/Button";

const NotFoundPage = () => {
  return (
    <div data-scroll-section className="flex min-h-[60vh] items-center bg-bg-secondary py-24">
      <Container className="flex flex-col items-center gap-6 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-text-muted">
          404 Not Found
        </p>
        <h1 className="text-4xl font-semibold text-text-head sm:text-5xl">
          你来到了未定义的空间
        </h1>
        <p className="max-w-2xl text-base text-text-body">
          看起来这个页面还在构建中，或者被我们藏进了未来的路线图。返回首页探索更多内容吧。
        </p>
        <Button asChild size="lg">
          <Link to="/">返回首页</Link>
        </Button>
      </Container>
    </div>
  );
};

export default NotFoundPage;
