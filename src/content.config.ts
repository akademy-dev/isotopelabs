import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { roles, publicationTypes, announcementKinds, honorKinds } from './lib/labels';

const keys = <T extends Record<string, unknown>>(o: T) =>
  Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];

// File bắt đầu bằng "_" (ví dụ _template.md) là file mẫu để sao chép, không được đưa lên website.
const from = (dir: string) => glob({ base: `./content/${dir}`, pattern: '**/[^_]*.md' });

/** `sample: true` = nội dung minh hoạ, chỉ hiện khi chạy dev hoặc `npm run build:demo`. */
const sample = z.boolean().default(false);

const members = defineCollection({
  loader: from('members'),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      /** Học hàm, học vị hiện trước tên, ví dụ "Dr." */
      prefix: z.string().optional(),
      role: z.enum(keys(roles)),
      title: z.string().optional(),
      photo: image().optional(),
      email: z.email().optional(),
      /** Chỉ ghi mã, ví dụ 0000-0002-1825-0097 */
      orcid: z.string().regex(/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/, 'ORCID có dạng 0000-0000-0000-0000').optional(),
      almaMater: z.array(z.string()).default([]),
      degrees: z.array(z.string()).default([]),
      expertise: z.array(z.string()).default([]),
      skills: z.array(z.string()).default([]),
      /** "opposite": hai mắt của nhân vật nhìn về hai phía ngược nhau. */
      eyes: z.enum(['together', 'opposite']).default('together'),
      order: z.number().default(100),
      links: z
        .object({
          website: z.url().optional(),
          github: z.url().optional(),
          scholar: z.url().optional(),
          linkedin: z.url().optional(),
        })
        .default({}),
      sample,
    }),
});

const publications = defineCollection({
  loader: from('publications'),
  schema: z.object({
    title: z.string(),
    /** "@member-id" để liên kết tới hồ sơ, hoặc tên đầy đủ với tác giả ngoài lab. */
    authors: z.array(z.string()).min(1),
    venue: z.string(),
    type: z.enum(keys(publicationTypes)),
    date: z.coerce.date(),
    topics: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    doi: z.string().optional(),
    links: z
      .object({
        paper: z.url().optional(),
        pdf: z.url().optional(),
        code: z.url().optional(),
        data: z.url().optional(),
        demo: z.url().optional(),
      })
      .default({}),
    bibtex: z.string().optional(),
    /** Abstract nguyên văn. Có thì thay cho phần tóm tắt viết bên dưới. */
    abstract: z.string().optional(),
    references: z
      .array(z.object({ text: z.string(), doi: z.string().optional(), url: z.url().optional() }))
      .default([]),
    sample,
  }),
});

const posts = defineCollection({
  loader: from('posts'),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      date: z.coerce.date(),
      authors: z.array(z.string()).default([]),
      tags: z.array(z.string()).default([]),
      cover: image().optional(),
      /** Mô tả ảnh bìa, cho công cụ tìm kiếm và người dùng trình đọc màn hình. */
      coverAlt: z.string().optional(),
      sample,
    }),
});

const announcements = defineCollection({
  loader: from('announcements'),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    kind: z.enum(keys(announcementKinds)),
    pinned: z.boolean().default(false),
    sample,
  }),
});

const honors = defineCollection({
  loader: from('honors'),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    kind: z.enum(keys(honorKinds)),
    recipients: z.array(z.string()).min(1),
    issuer: z.string().optional(),
    link: z.url().optional(),
    sample,
  }),
});

const areas = defineCollection({
  loader: from('areas'),
  schema: z.object({
    title: z.string(),
    order: z.number().default(100),
    sample,
  }),
});

export const collections = { members, publications, posts, announcements, honors, areas };
