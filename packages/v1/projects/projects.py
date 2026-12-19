import json

VALID_STATUSES = {"active", "on_hold", "completed"}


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
    projects.id, projects.client_id, projects.name, projects.description,
    projects.status, projects.due_date, projects.created_at, clients.name
"""


def row_to_project(row):
    return {
        "id": row[0],
        "client_id": row[1],
        "name": row[2],
        "description": row[3],
        "status": row[4],
        "due_date": row[5].isoformat() if row[5] else None,
        "created_at": row[6].isoformat() if row[6] else None,
        "client_name": row[7],
    }


def list_projects(conn, client_id=None):
    with conn.cursor() as cur:
        if client_id:
            cur.execute(
                f"""
                SELECT {COLUMNS} FROM projects
                JOIN clients ON clients.id = projects.client_id
                WHERE projects.client_id = %s
                ORDER BY projects.created_at DESC
                """,
                (client_id,),
            )
        else:
            cur.execute(
                f"""
                SELECT {COLUMNS} FROM projects
                JOIN clients ON clients.id = projects.client_id
                ORDER BY projects.created_at DESC
                """
            )
        rows = cur.fetchall()
    return [row_to_project(r) for r in rows]


def get_project(conn, project_id):
    with conn.cursor() as cur:
        cur.execute(
            f"""
            SELECT {COLUMNS} FROM projects
            JOIN clients ON clients.id = projects.client_id
            WHERE projects.id = %s
            """,
            (project_id,),
        )
        row = cur.fetchone()
    return row_to_project(row) if row else None


def client_exists(conn, client_id):
    with conn.cursor() as cur:
        cur.execute("SELECT 1 FROM clients WHERE id = %s", (client_id,))
        return cur.fetchone() is not None


def create_project(conn, data):
    name = (data.get("name") or "").strip()
    client_id = data.get("client_id")
    if not client_id:
        return None, "Il progetto deve essere associato a un cliente"
    if not name:
        return None, "Il nome del progetto e' obbligatorio"
    if not client_exists(conn, client_id):
        return None, "Cliente non trovato"
    status = data.get("status") or "active"
    if status not in VALID_STATUSES:
        status = "active"
    with conn.cursor() as cur:
        cur.execute(
            """
            INSERT INTO projects (client_id, name, description, status, due_date)
            VALUES (%s, %s, %s, %s, %s)
            RETURNING id
            """,
            (
                client_id,
                name,
                (data.get("description") or "").strip() or None,
                status,
                data.get("due_date") or None,
            ),
        )
        new_id = cur.fetchone()[0]
    conn.commit()
    return get_project(conn, new_id), None


def update_project(conn, project_id, data):
    existing = get_project(conn, project_id)
    if not existing:
        return None, "Progetto non trovato"
    name = (data.get("name", existing["name"]) or "").strip()
    if not name:
        return None, "Il nome del progetto e' obbligatorio"
    status = data.get("status", existing["status"])
    if status not in VALID_STATUSES:
        status = existing["status"]
    with conn.cursor() as cur:
        cur.execute(
            """
            UPDATE projects
            SET name = %s, description = %s, status = %s, due_date = %s
            WHERE id = %s
            """,
            (
                name,
                (data.get("description", existing["description"]) or "").strip() or None,
                status,
                data.get("due_date", existing["due_date"]) or None,
                project_id,
            ),
        )
    conn.commit()
    return get_project(conn, project_id), None


def delete_project(conn, project_id):
    with conn.cursor() as cur:
        cur.execute("DELETE FROM projects WHERE id = %s", (project_id,))
        deleted = cur.rowcount > 0
    conn.commit()
    return deleted


def main(args, ctx=None):
    if not ctx or not hasattr(ctx, "POSTGRESQL"):
        return {"ok": False, "error": "Database non configurato"}

    conn = ctx.POSTGRESQL
    method = request_method(args)
    data = request_data(args)
    project_id = request_route_id(args, data, "projects")

    try:
        if method == "GET":
            if project_id:
                project = get_project(conn, project_id)
                if not project:
                    return {"ok": False, "error": "Progetto non trovato"}
                return {"ok": True, "project": project}
            return {"ok": True, "projects": list_projects(conn, data.get("client_id"))}

        if method == "POST":
            project, error = create_project(conn, data)
            if error:
                return {"ok": False, "error": error}
            return {"ok": True, "project": project}

        if method == "PUT":
            if not project_id:
                return {"ok": False, "error": "Id progetto mancante"}
            project, error = update_project(conn, project_id, data)
            if error:
                return {"ok": False, "error": error}
            return {"ok": True, "project": project}

        if method == "DELETE":
            if not project_id:
                return {"ok": False, "error": "Id progetto mancante"}
            deleted = delete_project(conn, project_id)
            if not deleted:
                return {"ok": False, "error": "Progetto non trovato"}
            return {"ok": True}

        return {"ok": False, "error": f"Metodo non supportato: {method}"}
    except Exception as exc:
        conn.rollback()
        return {"ok": False, "error": str(exc)}
