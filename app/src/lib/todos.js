import { supabase } from './supabase.js'

// Where the todos are kept: the "todos" table in our Supabase database.
//
// The database itself fills in who each todo belongs to (user_id) and only
// ever gives back the signed-in person's rows, so these functions never need
// to say whose list they are working on.

export async function listTodos() {
  const { data, error } = await supabase
    .from('todos')
    .select('*')
    .order('created_at', { ascending: true })

  if (error) throw error
  return data
}

export async function addTodo(title) {
  const { data, error } = await supabase
    .from('todos')
    .insert({ title })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateTodo(id, changes) {
  const { data, error } = await supabase
    .from('todos')
    .update(changes)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteTodo(id) {
  const { error } = await supabase.from('todos').delete().eq('id', id)

  if (error) throw error
}
