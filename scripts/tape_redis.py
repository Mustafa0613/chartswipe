"""Minimal Redis client for TAPE day books. Uses redis-py when installed."""
from __future__ import annotations

import socket
import ssl
import threading
from urllib.parse import unquote, urlparse


class RespError(RuntimeError):
    pass


class RespRedis:
    def __init__(self, host: str, port: int, db: int = 0, password: str | None = None, user: str | None = None, tls: bool = False):
        raw = socket.create_connection((host, port), timeout=8)
        self.sock = ssl.create_default_context().wrap_socket(raw, server_hostname=host) if tls else raw
        self.r = self.sock.makefile("rwb", buffering=0)
        if password:
            if user:
                self.call("AUTH", user, password)
            else:
                self.call("AUTH", password)
        if db:
            self.call("SELECT", str(db))

    @classmethod
    def from_url(cls, url: str) -> "RespRedis":
        u = urlparse(url)
        host = u.hostname or "127.0.0.1"
        port = u.port or (6380 if u.scheme == "rediss" else 6379)
        db = int((u.path or "/0").lstrip("/") or "0")
        password = unquote(u.password) if u.password else None
        user = unquote(u.username) if u.username else None
        return cls(host, port, db=db, password=password, user=user, tls=u.scheme == "rediss")

    def _send(self, parts: list[str]) -> None:
        buf = [f"*{len(parts)}\r\n".encode()]
        for p in parts:
            b = p.encode()
            buf.append(f"${len(b)}\r\n".encode())
            buf.append(b)
            buf.append(b"\r\n")
        self.sock.sendall(b"".join(buf))

    def _read(self):
        line = self.r.readline()
        if not line:
            raise RespError("redis closed")
        t, rest = line[:1], line[1:-2]
        if t == b"+":
            return rest.decode()
        if t == b"-":
            raise RespError(rest.decode())
        if t == b":":
            return int(rest)
        if t == b"$":
            n = int(rest)
            if n < 0:
                return None
            data = self.r.read(n)
            self.r.read(2)
            return data.decode()
        if t == b"*":
            n = int(rest)
            if n < 0:
                return None
            return [self._read() for _ in range(n)]
        raise RespError("bad redis reply")

    def call(self, *args: str):
        self._send(list(args))
        return self._read()

    def get(self, key: str) -> str | None:
        return self.call("GET", key)

    def set(self, key: str, value: str, ex: int | None = None) -> None:
        if ex:
            self.call("SET", key, value, "EX", str(ex))
        else:
            self.call("SET", key, value)

    def hset(self, key: str, mapping: dict[str, str] | None = None, **kwargs: str) -> None:
        items = dict(mapping or {}, **kwargs)
        args = ["HSET", key]
        for k, v in items.items():
            args.extend([str(k), str(v)])
        self.call(*args)

    def hgetall(self, key: str) -> dict[str, str]:
        arr = self.call("HGETALL", key) or []
        return {arr[i]: arr[i + 1] for i in range(0, len(arr), 2)}

    def rpush(self, key: str, *values: str) -> None:
        self.call("RPUSH", key, *values)

    def lrange(self, key: str, start: int, end: int) -> list[str]:
        return list(self.call("LRANGE", key, str(start), str(end)) or [])

    def sadd(self, key: str, *values: str) -> None:
        self.call("SADD", key, *values)

    def smembers(self, key: str) -> set[str]:
        return set(self.call("SMEMBERS", key) or [])

    def expire(self, key: str, seconds: int) -> None:
        self.call("EXPIRE", key, str(seconds))

    def delete(self, *keys: str) -> None:
        if keys:
            self.call("DEL", *keys)

    def pipeline(self) -> "RespPipeline":
        return RespPipeline(self)


class RespPipeline:
    def __init__(self, client: RespRedis):
        self.client = client
        self.cmds: list[list[str]] = []

    def set(self, key: str, value: str, ex: int | None = None) -> None:
        self.cmds.append(["SET", key, value, "EX", str(ex)] if ex else ["SET", key, value])

    def hset(self, key: str, mapping: dict[str, str] | None = None, **kwargs: str) -> None:
        items = dict(mapping or {}, **kwargs)
        args = ["HSET", key]
        for k, v in items.items():
            args.extend([str(k), str(v)])
        self.cmds.append(args)

    def rpush(self, key: str, *values: str) -> None:
        self.cmds.append(["RPUSH", key, *values])

    def expire(self, key: str, seconds: int) -> None:
        self.cmds.append(["EXPIRE", key, str(seconds)])

    def delete(self, *keys: str) -> None:
        if keys:
            self.cmds.append(["DEL", *keys])

    def execute(self) -> list:
        out = []
        for cmd in self.cmds:
            out.append(self.client.call(*cmd))
        self.cmds.clear()
        return out


class MemoryRedis:
    """In-process Redis subset for tests. Not shared across processes."""

    def __init__(self):
        self.kv: dict[str, str] = {}
        self.hashes: dict[str, dict[str, str]] = {}
        self.lists: dict[str, list[str]] = {}
        self.sets: dict[str, set[str]] = {}

    def get(self, key: str) -> str | None:
        return self.kv.get(key)

    def set(self, key: str, value: str, ex: int | None = None) -> None:
        self.kv[key] = value

    def hset(self, key: str, mapping: dict[str, str] | None = None, **kwargs: str) -> None:
        self.hashes.setdefault(key, {}).update(dict(mapping or {}, **kwargs))

    def hgetall(self, key: str) -> dict[str, str]:
        return dict(self.hashes.get(key) or {})

    def rpush(self, key: str, *values: str) -> None:
        self.lists.setdefault(key, []).extend(values)

    def lrange(self, key: str, start: int, end: int) -> list[str]:
        arr = self.lists.get(key) or []
        if end == -1:
            end = len(arr) - 1
        return arr[start : end + 1]

    def sadd(self, key: str, *values: str) -> None:
        self.sets.setdefault(key, set()).update(values)

    def smembers(self, key: str) -> set[str]:
        return set(self.sets.get(key) or [])

    def expire(self, key: str, seconds: int) -> None:
        return None

    def delete(self, *keys: str) -> None:
        for k in keys:
            self.kv.pop(k, None)
            self.hashes.pop(k, None)
            self.lists.pop(k, None)
            self.sets.pop(k, None)

    def pipeline(self) -> RespPipeline:
        return RespPipeline(self)

    def call(self, *args: str):
        cmd = args[0].upper()
        if cmd == "GET":
            return self.get(args[1])
        if cmd == "SET":
            self.set(args[1], args[2])
            return "OK"
        if cmd == "HSET":
            mapping = {args[i]: args[i + 1] for i in range(2, len(args), 2)}
            self.hset(args[1], mapping=mapping)
            return len(mapping)
        if cmd == "HGETALL":
            d = self.hgetall(args[1])
            out: list[str] = []
            for k, v in d.items():
                out.extend([k, v])
            return out
        if cmd == "RPUSH":
            self.rpush(args[1], *args[2:])
            return len(self.lists.get(args[1]) or [])
        if cmd == "LRANGE":
            return self.lrange(args[1], int(args[2]), int(args[3]))
        if cmd == "SADD":
            self.sadd(args[1], *args[2:])
            return len(args) - 2
        if cmd == "SMEMBERS":
            return list(self.smembers(args[1]))
        if cmd == "EXPIRE":
            return 1
        if cmd == "DEL":
            n = sum(1 for k in args[1:] if k in self.kv or k in self.hashes or k in self.lists or k in self.sets)
            self.delete(*args[1:])
            return n
        raise RespError("unknown " + cmd)


def _read_cmd(rfile):
    line = rfile.readline()
    if not line:
        return None
    if line[:1] != b"*":
        return None
    n = int(line[1:-2])
    parts = []
    for _ in range(n):
        hdr = rfile.readline()
        size = int(hdr[1:-2])
        data = rfile.read(size)
        rfile.read(2)
        parts.append(data.decode())
    return parts


def _write_reply(sock, val) -> None:
    if val is None:
        sock.sendall(b"$-1\r\n")
    elif val is True or val == "OK":
        sock.sendall(b"+OK\r\n")
    elif isinstance(val, int):
        sock.sendall(f":{val}\r\n".encode())
    elif isinstance(val, str):
        b = val.encode()
        sock.sendall(f"${len(b)}\r\n".encode() + b + b"\r\n")
    elif isinstance(val, (list, set, tuple)):
        items = list(val)
        sock.sendall(f"*{len(items)}\r\n".encode())
        for x in items:
            _write_reply(sock, x)
    else:
        sock.sendall(b"-ERR type\r\n")


def serve(host: str = "127.0.0.1", port: int = 6379) -> None:
    """Tiny Redis subset so /tape/* works without Docker."""
    store = MemoryRedis()
    ls = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    ls.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    ls.bind((host, port))
    ls.listen()

    def client(c: socket.socket) -> None:
        rfile = c.makefile("rwb", buffering=0)
        try:
            while True:
                parts = _read_cmd(rfile)
                if not parts:
                    break
                cmd = parts[0].upper()
                try:
                    if cmd == "PING":
                        _write_reply(c, "PONG")
                    elif cmd in ("SELECT", "AUTH"):
                        _write_reply(c, "OK")
                    else:
                        _write_reply(c, store.call(*parts))
                except RespError as e:
                    c.sendall(f"-ERR {e}\r\n".encode())
        except Exception:
            pass
        finally:
            c.close()

    print("tape redis %s:%s" % (host, port))
    while True:
        c, _ = ls.accept()
        threading.Thread(target=client, args=(c,), daemon=True).start()


def connect(url: str):
    if url.startswith("memory:"):
        return MemoryRedis()
    parsed = urlparse(url)
    if parsed.scheme == "rediss":
        try:
            import redis as redis_lib

            return redis_lib.from_url(url, decode_responses=True, socket_timeout=8)
        except ImportError:
            return RespRedis.from_url(url)
    return RespRedis.from_url(url)


if __name__ == "__main__":
    serve()

