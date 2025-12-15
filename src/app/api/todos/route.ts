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

export async function GET() {
  try {
    const todos = await db
      .selectFrom('todos')
      .select(['id', 'title', 'completed', 'created_at'])
      .orderBy('created_at', 'desc')
      .execute();

    return NextResponse.json(todos.map(mapTodo));
  } catch (error) {
    console.error('Failed to fetch todos', error);
    return NextResponse.json({ error: 'Unable to load todos' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const title = typeof body?.title === 'string' ? body.title.trim() : '';

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const insertResult = await db
      .insertInto('todos')
      .values({ title })
      .executeTakeFirst();

    const insertedIdValue = insertResult?.insertId;
    const todoId =
      typeof insertedIdValue === 'bigint'
        ? Number(insertedIdValue)
        : typeof insertedIdValue === 'number'
          ? insertedIdValue
          : null;

    if (!todoId) {
      return NextResponse.json({ error: 'Unable to create todo' }, { status: 500 });
    }

    const todo = await db
      .selectFrom('todos')
      .select(['id', 'title', 'completed', 'created_at'])
      .where('id', '=', todoId)
      .executeTakeFirst();

    if (!todo) {
      return NextResponse.json({ error: 'Todo not found after creation' }, { status: 500 });
    }

    return NextResponse.json(mapTodo(todo), { status: 201 });
  } catch (error) {
    console.error('Failed to create todo', error);
    return NextResponse.json({ error: 'Unable to create todo' }, { status: 500 });
  }
}
