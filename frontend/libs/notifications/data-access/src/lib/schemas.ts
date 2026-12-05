import * as z from 'zod/mini';

/** NotificationDto of the Notification service (HTTP and SignalR). */
export const notificationSchema = z.object({
  id: z.string().check(z.minLength(1)),
  type: z.enum(['update', 'admin', 'user']),
  audience: z.enum(['public', 'user']),
  label: z.optional(z.string()),
  title: z.string(),
  text: z.string(),
  createdAt: z.string(),
  read: z.boolean(),
  sender: z.optional(
    z.nullable(
      z.object({ id: z.string(), name: z.string(), initials: z.string() }),
    ),
  ),
  link: z.optional(z.nullable(z.string())),
});

export const notificationListSchema = z.array(notificationSchema);

/** `GET /Notification`: one page, newest first. */
export const notificationPageSchema = z.object({
  items: notificationListSchema,
  nextCursor: z.optional(z.nullable(z.string())),
});

export const unreadCountSchema = z.object({ count: z.number() });

export const deletedIdsSchema = z.object({ deletedIds: z.array(z.string()) });
