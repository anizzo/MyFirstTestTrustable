import json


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


def row_to_client(row):
    return {
        "id": row[0],
        "name": row[1],
        "email": row[2],
        "phone": row[3],
        "company": row[4],
        "notes": row[5],
        "created_at": row[6].isoformat() if row[6] else None,
    }


COLUMNS = "id, name, email, phone, company, notes, created_at"


def list_clients(conn):
    with conn.cursor() as cur:
        cur.execute(f"SELECT {COLUMNS} FROM clients ORDER BY name ASC")
        rows = cur.fetchall()
    return [row_to_client(r) for r in rows]


def get_client(conn, client_id):
    with conn.cursor() as cur:
        cur.execute(f"SELECT {COLUMNS} FROM clients WHERE id = %s", (client_id,))
        row = cur.fetchone()
    return row_to_client(row) if row else None


def create_client(conn, data):
    name = (data.get("name") or "").strip()
    if not name:
        return None, "Il nome del cliente e' obbligatorio"
    with conn.cursor() as cur:
        cur.execute(
            f"""
            INSERT INTO clients (name, email, phone, company, notes)
            VALUES (%s, %s, %s, %s, %s)
            RETURNING {COLUMNS}
            """,
            (
                name,
                (data.get("email") or "").strip() or None,
                (data.get("phone") or "").strip() or None,
                (data.get("company") or "").strip() or None,
                (data.get("notes") or "").strip() or None,
            ),
        )
        row = cur.fetchone()
    conn.commit()
    return row_to_client(row), None


def update_client(conn, client_id, data):
    existing = get_client(conn, client_id)
    if not existing:
        return None, "Cliente non trovato"
    name = data.get("name", existing["name"])
    name = (name or "").strip()
    if not name:
        return None, "Il nome del cliente e' obbligatorio"
    with conn.cursor() as cur:
        cur.execute(
            f"""
            UPDATE clients
            SET name = %s, email = %s, phone = %s, company = %s, notes = %s
            WHERE id = %s
            RETURNING {COLUMNS}
            """,
            (
                name,
                (data.get("email", existing["email"]) or "").strip() or None,
                (data.get("phone", existing["phone"]) or "").strip() or None,
                (data.get("company", existing["company"]) or "").strip() or None,
                (data.get("notes", existing["notes"]) or "").strip() or None,
                client_id,
            ),
        )
        row = cur.fetchone()
    conn.commit()
    return row_to_client(row), None


def delete_client(conn, client_id):
    with conn.cursor() as cur:
        cur.execute("DELETE FROM clients WHERE id = %s", (client_id,))
        deleted = cur.rowcount > 0
    conn.commit()
    return deleted


def main(args, ctx=None):
    if not ctx or not hasattr(ctx, "POSTGRESQL"):
        return {"ok": False, "error": "Database non configurato"}

    conn = ctx.POSTGRESQL
    method = request_method(args)
    data = request_data(args)
    client_id = request_route_id(args, data, "clients")

    try:
        if method == "GET":
            if client_id:
                client = get_client(conn, client_id)
                if not client:
                    return {"ok": False, "error": "Cliente non trovato"}
                return {"ok": True, "client": client}
            return {"ok": True, "clients": list_clients(conn)}

        if method == "POST":
            client, error = create_client(conn, data)
            if error:
                return {"ok": False, "error": error}
            return {"ok": True, "client": client}

        if method == "PUT":
            if not client_id:
                return {"ok": False, "error": "Id cliente mancante"}
            client, error = update_client(conn, client_id, data)
            if error:
                return {"ok": False, "error": error}
            return {"ok": True, "client": client}

        if method == "DELETE":
            if not client_id:
                return {"ok": False, "error": "Id cliente mancante"}
            deleted = delete_client(conn, client_id)
            if not deleted:
                return {"ok": False, "error": "Cliente non trovato"}
            return {"ok": True}

        return {"ok": False, "error": f"Metodo non supportato: {method}"}
    except Exception as exc:
        conn.rollback()
        return {"ok": False, "error": str(exc)}
