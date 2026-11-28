export function Loading({ what = "正在读取" }: { what?: string }) {
  return (
    <p class="loading" role="status">
      {what}……
    </p>
  );
}

export function ErrorState({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <div class="empty" role="alert" style="margin:var(--s4)">
      <p style="margin:0 0 var(--s2)">
        <b>数据没读到。</b>
        {error.message}
      </p>
      <button class="btn" onClick={retry}>
        重试
      </button>
    </div>
  );
}

export function ExternalBanner({ base }: { base: string }) {
  return (
    <div class="banner banner--warn" role="alert">
      正在显示外部数据：{base}。这不是本站自己的内容，标题只按纯文本显示，图片已关闭。
    </div>
  );
}
