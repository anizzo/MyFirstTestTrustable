import json

MAX_LEVEL = 3
VALID_STATUSES = {"todo", "in_progress", "done"}
VALID_PRIORITIES = {"low", "medium", "high"}


def request_data(args):
    data = dict(args) if isinstance(args, dict) else {}
    body = data.get("body")
    if isinstance(body, str):
        try:
            body = json.loads(body)
        except Exception:
            body = {}
    merged = dict(body) if isinstance(body, dict) else {}
    ignored = {"body", "POSTGRES_URL", "__ow_method", "__ow_headers", "__ow_path"}
    merged.update({k: v for k, v in data.items() if k not in ignored})
    return merged


def request_method(args):
    return (args.get("__ow_method") or args.get("method") or "GET").upper()


def request_route_id(args, data, resource_name):
    for key in ("id", f"{resource_name}_id"):
        value = data.get(key)
        if value not in (None, ""):
            return str(value)

    raw_path = str(args.get("__ow_path") or args.get("path") or "").strip("/")
    if not raw_path:
        return ""

    parts = [part for part in raw_path.split("/") if part]
    if not parts:
        return ""

    if resource_name in parts:
        index = parts.index(resource_name)
        if index + 1 < len(parts):
            return parts[index + 1]

    return parts[-1]


COLUMNS = """
    id, project_id, parent_id, level, title, description, status, priority,
    due_date, position, created_at, updated_at
"""


def row_to_task(row):
    return {
        "id": row[0],
        "project_id": row[1],
        "parent_id": row[2],
        "level": row[3],
        "title": row[4],
        "description": row[5],
        "status": row[6],
        "priority": row[7],
        "due_date": row[8].isoformat() if row[8] else None,
        "position": row[9],
        "created_at": row[10].isoformat() if row[10] else None,
        "updated_at": row[11].isoformat() if row[11] else None,
    }


def list_tasks(conn, project_id):
    with conn.cursor() as cur:
        cur.execute(
            f"""
            SELECT {COLUMNS} FROM tasks
            WHERE project_id = %s
            ORDER BY level ASC, position ASC, created_at ASC
            """,
            (project_id,),
        )
        rows = cur.fetchall()
    return [row_to_task(r) for r in rows]


def get_task(conn, task_id):
    with conn.cursor() as cur:
        cur.execute(f"SELECT {COLUMNS} FROM tasks WHERE id = %s", (task_id,))
        row = cur.fetchone()
    return row_to_task(row) if row else None


def project_exists(conn, project_id):
    with conn.cursor() as cur:
        cur.execute("SELECT 1 FROM projects WHERE id = %s", (project_id,))
        return cur.fetchone() is not None


def next_position(conn, project_id, parent_id):
    with conn.cursor() as cur:
        if parent_id:
            cur.execute(
                "SELECT COALESCE(MAX(position), -1) + 1 FROM tasks WHERE parent_id = %s",
                (parent_id,),
            )
        else:
            cur.execute(
                "SELECT COALESCE(MAX(position), -1) + 1 FROM tasks WHERE project_id = %s AND parent_id IS NULL",
                (project_id,),
            )
        return cur.fetchone()[0]


def create_task(conn, data):
    title = (data.get("title") or "").strip()
    project_id = data.get("project_id")
    if not project_id:
        return None, "L'attivita' deve essere associata a un progetto"
    if not title:
        return None, "Il titolo dell'attivita' e' obbligatorio"
    if not project_exists(conn, project_id):
        return None, "Progetto non trovato"

    parent_id = data.get("parent_id") or None
    level = 1
    if parent_id:
        parent = get_task(conn, parent_id)
        if not parent:
            return None, "Attivita' padre non trovata"
        if parent["project_id"] != int(project_id):
            return None, "L'attivita' padre appartiene a un altro progetto"
        if parent["level"] >= MAX_LEVEL:
            return None, f"Massimo {MAX_LEVEL} livelli di sotto-attivita' raggiunto"
        level = parent["level"] + 1

    status = data.get("status") or "todo"
    if status not in VALID_STATUSES:
        status = "todo"
    priority = data.get("priority") or "medium"
    if priority not in VALID_PRIORITIES:
        priority = "medium"

    position = next_position(conn, project_id, parent_id)

    with conn.cursor() as cur:
        cur.execute(
            """
            INSERT INTO tasks
                (project_id, parent_id, level, title, description, status, priority, due_date, position)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING id
            """,
            (
                project_id,
                parent_id,
                level,
                title,
                (data.get("description") or "").strip() or None,
                status,
                priority,
                data.get("due_date") or None,
                position,
            ),
        )
        new_id = cur.fetchone()[0]
    conn.commit()
    return get_task(conn, new_id), None


def update_task(conn, task_id, data):
    existing = get_task(conn, task_id)
    if not existing:
        return None, "Attivita' non trovata"
    title = (data.get("title", existing["title"]) or "").strip()
    if not title:
        return None, "Il titolo dell'attivita' e' obbligatorio"
    status = data.get("status", existing["status"])
    if status not in VALID_STATUSES:
        status = existing["status"]
    priority = data.get("priority", existing["priority"])
    if priority not in VALID_PRIORITIES:
        priority = existing["priority"]
    position = data.get("position", existing["position"])

    with conn.cursor() as cur:
        cur.execute(
            """
            UPDATE tasks
            SET title = %s, description = %s, status = %s, priority = %s,
                due_date = %s, position = %s, updated_at = now()
            WHERE id = %s
            """,
            (
                title,
                (data.get("description", existing["description"]) or "").strip() or None,
                status,
                priority,
                data.get("due_date", existing["due_date"]) or None,
                position,
                task_id,
            ),
        )
    conn.commit()
    return get_task(conn, task_id), None


def delete_task(conn, task_id):
    with conn.cursor() as cur:
        cur.execute("DELETE FROM tasks WHERE id = %s", (task_id,))
        deleted = cur.rowcount > 0
    conn.commit()
    return deleted


def main(args, ctx=None):
    if not ctx or not hasattr(ctx, "POSTGRESQL"):
        return {"ok": False, "error": "Database non configurato"}

    conn = ctx.POSTGRESQL
    method = request_method(args)
    data = request_data(args)
    task_id = request_route_id(args, data, "tasks")

    try:
        if method == "GET":
            if task_id:
                task = get_task(conn, task_id)
                if not task:
                    return {"ok": False, "error": "Attivita' non trovata"}
                return {"ok": True, "task": task}
            project_id = data.get("project_id")
            if not project_id:
                return {"ok": False, "error": "project_id mancante"}
            return {"ok": True, "tasks": list_tasks(conn, project_id)}

        if method == "POST":
            task, error = create_task(conn, data)
            if error:
                return {"ok": False, "error": error}
            return {"ok": True, "task": task}

        if method == "PUT":
            if not task_id:
                return {"ok": False, "error": "Id attivita' mancante"}
            task, error = update_task(conn, task_id, data)
            if error:
                return {"ok": False, "error": error}
            return {"ok": True, "task": task}

        if method == "DELETE":
            if not task_id:
                return {"ok": False, "error": "Id attivita' mancante"}
            deleted = delete_task(conn, task_id)
            if not deleted:
                return {"ok": False, "error": "Attivita' non trovata"}
            return {"ok": True}

        return {"ok": False, "error": f"Metodo non supportato: {method}"}
    except Exception as exc:
        conn.rollback()
        return {"ok": False, "error": str(exc)}
