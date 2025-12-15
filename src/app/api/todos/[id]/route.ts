import db, { type DB } from '@/lib/db';
import { type Selectable } from 'kysely';
import { NextResponse } from 'next/server';

type TodoDto = {
  id: number;
  title: string;
  completed: boolean;
  created_at: string;
};

function mapTodo(row: Selectable<DB['todos']>): TodoDto {
  const createdAt =
    row.created_at instanceof Date
      ? row.created_at
      : new Date(row.created_at as unknown as string);

  return {
    id: Number(row.id),
    title: row.title,
    completed: Boolean(row.completed),
    created_at: createdAt.toISOString(),
  };
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> | { id: string } },
) {
  const { id } = await context.params;
  const todoId = Number(id);

  if (!Number.isInteger(todoId) || todoId <= 0) {
    return NextResponse.json({ error: 'Invalid todo id' }, { status: 400 });
  }

  try {
    const existing = await db
      .selectFrom('todos')
      .select(['id', 'title', 'completed', 'created_at'])
      .where('id', '=', todoId)
      .executeTakeFirst();

    if (!existing) {
      return NextResponse.json({ error: 'Todo not found' }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const completedField = body?.completed;
    const nextCompleted: 0 | 1 =
      typeof completedField === 'boolean'
        ? completedField
          ? 1
          : 0
        : existing.completed
          ? 0
          : 1;

    await db
      .updateTable('todos')
      .set({ completed: nextCompleted })
      .where('id', '=', todoId)
      .executeTakeFirst();

    const updated = await db
      .selectFrom('todos')
      .select(['id', 'title', 'completed', 'created_at'])
      .where('id', '=', todoId)
      .executeTakeFirst();

    if (!updated) {
      return NextResponse.json({ error: 'Todo not found' }, { status: 404 });
    }

    return NextResponse.json(mapTodo(updated));
  } catch (error) {
    console.error('Failed to update todo', error);
    return NextResponse.json({ error: 'Unable to update todo' }, { status: 500 });
  }
}
