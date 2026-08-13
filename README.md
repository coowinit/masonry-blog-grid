# 响应式 Masonry 瀑布流布局

一个用于研究和复用的 **CSS Grid + 原生 JavaScript Masonry** 前端组件。项目重点只有一件事：稳定完成不同高度卡片的瀑布流排列，并尽量让核心 JavaScript 与 WordPress、分页、AJAX 和具体业务数据解耦。

**版本：v1.0.0**

## 技术栈

- HTML5：语义化卡片结构
- CSS Grid：负责列数、断点、间距和移动端布局
- Vanilla JavaScript：根据卡片真实高度计算 `grid-row-end`
- ResizeObserver：卡片或容器尺寸变化后自动重新布局
- MutationObserver：容器新增或删除卡片后自动重新识别
- SVG：本地占位图，不依赖外部图片服务

## 设计目标

核心 JavaScript 不处理以下业务：

- 不负责加载更多
- 不负责分页
- 不负责 Fetch / AJAX 请求
- 不负责 WordPress 查询
- 不负责修改按钮状态
- 不依赖固定文章数量

`masonry.js` 只负责：**发现 Masonry 容器 → 获取卡片 → 计算高度 → 完成排列。**

因此后续接入 WordPress 时，原则上不需要修改核心 JavaScript。

## 目录结构

```text
masonry-blog-grid-v1.0.0/
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   └── masonry.js
└── images/
    ├── blog-01.svg
    ├── blog-02.svg
    ├── ...
    └── blog-09.svg
```

## 核心 HTML 约定

Masonry 容器增加：

```html
<div class="blog-grid" data-masonry>
```

每个参与排列的卡片增加：

```html
<article class="blog-card" data-masonry-item>
```

JavaScript 不依赖 `#blogGrid`、`.blog-card` 等业务选择器，只识别：

```text
[data-masonry]
[data-masonry-item]
```

这样同一页面可以存在多个独立 Masonry 容器。

## 响应式规则

- 桌面端：3 列 Masonry
- 平板端：2 列 Masonry
- 手机端：1 列普通纵向排列

断点和间距全部由 CSS 控制。JavaScript 不写死 `620px`、`900px` 等媒体查询值。

CSS 通过变量告诉 JavaScript 当前是否需要 Masonry：

```css
.blog-grid {
  --masonry-enabled: 1;
}

@media (max-width: 620px) {
  .blog-grid {
    --masonry-enabled: 0;
  }
}
```

以后修改手机断点时，只需要修改 CSS。

## Masonry 核心参数

```css
.blog-grid {
  --masonry-row: 4px;
  --masonry-gap: 32px;
}
```

- `--masonry-row`：Grid 的细分行高度，越小计算越精细
- `--masonry-gap`：卡片纵向间距，同时用于 JS 的跨度计算

JavaScript 会读取这些 CSS 变量，不需要重复维护参数。

## 自动适应内容变化

### ResizeObserver

当以下情况导致卡片高度变化时，会重新计算：

- 图片加载完成
- 标题或摘要高度变化
- 字体或容器宽度变化
- 浏览器尺寸变化

### MutationObserver

如果后续 WordPress、AJAX 或其他程序向 `[data-masonry]` 中新增卡片，只要新增元素仍带有：

```html
 data-masonry-item
```

脚本就会自动识别并参与布局，不需要在业务代码中手动再次调用 Masonry。

## WordPress 接入思路

WordPress 只负责输出文章数据和 HTML，前端布局保持不变。例如：

```php
<div class="blog-grid" data-masonry>
  <?php while (have_posts()) : the_post(); ?>
    <article <?php post_class('blog-card'); ?> data-masonry-item>
      <a class="blog-card__media" href="<?php the_permalink(); ?>">
        <?php the_post_thumbnail('large'); ?>
      </a>

      <div class="blog-card__body">
        <h2 class="blog-card__title">
          <a href="<?php the_permalink(); ?>"><?php the_title(); ?></a>
        </h2>

        <div class="blog-card__excerpt">
          <?php the_excerpt(); ?>
        </div>
      </div>
    </article>
  <?php endwhile; ?>
</div>
```

如果以后使用 WordPress 原生分页、AJAX Load More 或 REST API，这些逻辑应由 WordPress 或独立业务脚本负责，**不要写进 `masonry.js`**。

## 使用方法

直接打开 `index.html` 即可预览，无需构建工具、Node.js 或服务器。

## 维护原则

这个组件建议长期保持简单：

1. CSS 负责视觉、列数、间距和响应式。
2. HTML / WordPress 负责生成内容。
3. `masonry.js` 只负责布局。
4. 分页、筛选、加载更多等功能与 Masonry 分离。

这样即使未来从静态 HTML 迁移到 WordPress、WooCommerce 或其他 PHP 页面，也可以继续复用同一套布局脚本。
