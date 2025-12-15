import { type Generated, type Timestamp } from 'kysely';

export interface DB {
  todos: {
    id: Generated<number>;
    title: string;
    completed: Generated<0 | 1>;
    created_at: Generated<Timestamp>;
  };
}
