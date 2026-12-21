---
title: std::net Reference
description: Standard library std::net documentation, HTTP clients, TCP/UDP sockets, and network primitives in Rattle.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle docs, std net, api reference, rattle language documentation, syntax, lang
---

## Module Overview

`std::net` exposes non-blocking networking primitives, socket listeners, and an asynchronous HTTP/1.1 and HTTP/2 client.

### Struct `TcpListener`

Binds to a network address and listens for incoming TCP stream connections.

```rattle
import std::net::TcpListener

fn run_echo_server(bind_addr: &str) -> Result<(), std::net::Error> {
    let listener = TcpListener::bind(bind_addr)?
    println("Listening on {bind_addr}...")

    for stream in listener.incoming() {
        let mut stream = stream?
        std::async::spawn(fn() => {
            stream.write_all(b"HTTP/1.1 200 OK\r\n\r\nHello from Rattle!")
        })
    }
    Ok(())
}
```

---

## Interactive Playground

👉 **[Test std::net live on that.dev/learn/rattle ↗](https://that.dev/learn/rattle)**
