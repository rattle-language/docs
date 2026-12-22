---
title: "std::net (TCP & UDP)"
description: Rattle standard library std::net reference - TcpListener, TcpStream, UdpSocket, Incoming, ToSocketAddrs and address types. TCP, UDP and DNS only; there is no HTTP client.
head:
  - tag: meta
    attrs:
      name: keywords
      content: rattle docs, std net, rattle tcp, rattle udp, rattle sockets, api reference, rattle language documentation, syntax, lang
---

## Module Overview

`std::net` has internet addresses, TCP and UDP, and a `dns` module. **It has no HTTP client or server.** The module is declared with `#![dialect(Rust)]`, and its own documentation says: "Only an unconfined function can use a socket, or drop one."

Errors are `std::io::Error`, and `io::Result<T>` is an alias for `Result<T, io::Error>`.

## Types

| Type | Description |
| :--- | :--- |
| `TcpListener` | Binds to an address and accepts TCP connections |
| `TcpStream` | A TCP connection |
| `Incoming<'a>` | Iterator over the connections of a listener |
| `UdpSocket` | A UDP socket |
| `IpAddr`, `Ipv4Addr`, `Ipv6Addr` | IP addresses |
| `SocketAddr`, `SocketAddrV4`, `SocketAddrV6` | An IP address and a port |
| `ToSocketAddrs` | Anything that can be turned into socket addresses |
| `AddrParseError` | Error from parsing an address |
| `Shutdown` | Which direction of a connection to shut down |

`ToSocketAddrs` is implemented for `SocketAddr`, `SocketAddrV4`, `SocketAddrV6`, `(IpAddr, u16)`, `(Ipv4Addr, u16)`, `(Ipv6Addr, u16)`, `(&str, u16)`, `(String, u16)`, `&str`, `String`, `&[SocketAddr]` and `&A` for any `A: ToSocketAddrs`.

## TcpListener

| Method | Signature |
| :--- | :--- |
| `bind` | `fn bind<A: ToSocketAddrs>(addresses: A) -> io::Result<TcpListener>` |
| `accept` | `fn accept(&self) -> io::Result<(TcpStream, SocketAddr)>` |
| `incoming` | `fn incoming(&self) -> Incoming<'_>` |
| `local_addr` | `fn local_addr(&self) -> io::Result<SocketAddr>` |
| `try_clone` | `fn try_clone(&self) -> io::Result<TcpListener>` |
| `set_nonblocking` | `fn set_nonblocking(&self, is_on: bool) -> io::Result<()>` |
| `take_error` | `fn take_error(&self) -> io::Result<Option<Error>>` |
| `read_timeout` | `fn read_timeout(&self) -> io::Result<Option<Duration>>` |
| `set_read_timeout` | `fn set_read_timeout(&self, timeout: Option<Duration>) -> io::Result<()>` |

`Incoming<'a>` is an `Iterator` with `Item = io::Result<TcpStream>`. Its `next` is marked `#[partial]`, `#[never_panics]` and `#[unconfined]`.

## TcpStream

| Method | Signature |
| :--- | :--- |
| `connect` | `fn connect<A: ToSocketAddrs>(addresses: A) -> io::Result<TcpStream>` |
| `connect_timeout` | `fn connect_timeout(address: &SocketAddr, timeout: Duration) -> io::Result<TcpStream>` |
| `local_addr` | `fn local_addr(&self) -> io::Result<SocketAddr>` |
| `peer_addr` | `fn peer_addr(&self) -> io::Result<SocketAddr>` |
| `peek` | `fn peek(&self, buffer: &mut [u8]) -> io::Result<usize>` |
| `shutdown` | `fn shutdown(&self, how: Shutdown) -> io::Result<()>` |
| `try_clone` | `fn try_clone(&self) -> io::Result<TcpStream>` |
| `set_nonblocking` | `fn set_nonblocking(&self, is_on: bool) -> io::Result<()>` |
| `take_error` | `fn take_error(&self) -> io::Result<Option<Error>>` |
| `read_timeout` | `fn read_timeout(&self) -> io::Result<Option<Duration>>` |
| `set_read_timeout` | `fn set_read_timeout(&self, timeout: Option<Duration>) -> io::Result<()>` |
| `write_timeout` | `fn write_timeout(&self) -> io::Result<Option<Duration>>` |
| `set_write_timeout` | `fn set_write_timeout(&self, timeout: Option<Duration>) -> io::Result<()>` |
| `nodelay` | `fn nodelay(&self) -> io::Result<bool>` |
| `set_nodelay` | `fn set_nodelay(&self, is_on: bool) -> io::Result<()>` |
| `ttl` | `fn ttl(&self) -> io::Result<u32>` |
| `set_ttl` | `fn set_ttl(&self, ttl: u32) -> io::Result<()>` |

Reading and writing use the `std::io` traits, so bring them into scope with `use std::io::{Read, Write}`:

| Trait method | Signature |
| :--- | :--- |
| `Read::read` | `fn read(&mut self, buffer: &mut [u8]) -> Result<usize>` |
| `Read::read_exact` | `fn read_exact(&mut self, buffer: &mut [u8]) -> Result<()>` |
| `Read::read_to_end` | `fn read_to_end(&mut self, bytes: &mut Vec<u8>) -> Result<usize>` |
| `Read::read_to_string` | `fn read_to_string(&mut self, text: &mut String) -> Result<usize>` |
| `Write::write` | `fn write(&mut self, bytes: &[u8]) -> Result<usize>` |
| `Write::write_all` | `fn write_all(&mut self, bytes: &[u8]) -> Result<()>` |
| `Write::flush` | `fn flush(&mut self) -> Result<()>` |

A `write` may write only some of the bytes; `write_all` keeps going until all of them are written.

## UdpSocket

| Method | Signature |
| :--- | :--- |
| `bind` | `fn bind<A: ToSocketAddrs>(addresses: A) -> io::Result<UdpSocket>` |
| `connect` | `fn connect<A: ToSocketAddrs>(&self, addresses: A) -> io::Result<()>` |
| `local_addr` | `fn local_addr(&self) -> io::Result<SocketAddr>` |
| `peer_addr` | `fn peer_addr(&self) -> io::Result<SocketAddr>` |
| `send` | `fn send(&self, bytes: &[u8]) -> io::Result<usize>` |
| `send_to` | `fn send_to<A: ToSocketAddrs>(&self, bytes: &[u8], addresses: A) -> io::Result<usize>` |
| `recv` | `fn recv(&self, buffer: &mut [u8]) -> io::Result<usize>` |
| `recv_from` | `fn recv_from(&self, buffer: &mut [u8]) -> io::Result<(usize, SocketAddr)>` |
| `peek` | `fn peek(&self, buffer: &mut [u8]) -> io::Result<usize>` |
| `peek_from` | `fn peek_from(&self, buffer: &mut [u8]) -> io::Result<(usize, SocketAddr)>` |
| `try_clone` | `fn try_clone(&self) -> io::Result<UdpSocket>` |
| `set_nonblocking` | `fn set_nonblocking(&self, is_on: bool) -> io::Result<()>` |
| `take_error` | `fn take_error(&self) -> io::Result<Option<Error>>` |
| `read_timeout` | `fn read_timeout(&self) -> io::Result<Option<Duration>>` |
| `set_read_timeout` | `fn set_read_timeout(&self, timeout: Option<Duration>) -> io::Result<()>` |
| `write_timeout` | `fn write_timeout(&self) -> io::Result<Option<Duration>>` |
| `set_write_timeout` | `fn set_write_timeout(&self, timeout: Option<Duration>) -> io::Result<()>` |
| `broadcast` | `fn broadcast(&self) -> io::Result<bool>` |
| `set_broadcast` | `fn set_broadcast(&self, is_on: bool) -> io::Result<()>` |
| `ttl` | `fn ttl(&self) -> io::Result<u32>` |
| `set_ttl` | `fn set_ttl(&self, ttl: u32) -> io::Result<()>` |

## Example

Abridged from the official [`linux/tcp`](https://github.com/anthropics/rattle/blob/main/rattle/tests/programs/linux/tcp/src/main.rt) example, which is in the Rust dialect. It connects a client to a listener on the loopback interface:

```rattle
#![dialect(Rust)]

use std::io::{self, Read, Write};
use std::net::{TcpListener, TcpStream};

fn connect() -> io::Result<(TcpStream, TcpStream)> {
    let listener = TcpListener::bind("127.0.0.1:0")?;
    let client = TcpStream::connect(listener.local_addr()?)?;
    let (server, _) = listener.accept()?;
    Ok((client, server))
}

fn inspect() -> io::Result<()> {
    let (mut client, mut server) = connect()?;
    client.write_all(b"hello")?;
    server.read_exact(&mut [0; 5])?;
    Ok(())
}
```

## Notes

- The module is in the Rust dialect, so its functions are unconfined. Code in a plain Rattle module with contracts cannot call them.
- There is no HTTP client, no TLS, and no asynchronous socket API in the standard library.
- `TcpStream::connect` and `TcpListener::bind` take anything that implements `ToSocketAddrs`, so `"127.0.0.1:0"` and `("127.0.0.1", 0)` both work.

---

*Checked against `anthropics/rattle` `main` on 2026-12-22. Sources: [`library/std/src/net.rt`](https://github.com/anthropics/rattle/blob/main/rattle/library/std/src/net.rt), [`library/third_party/rust/std/src/net`](https://github.com/anthropics/rattle/tree/main/rattle/library/third_party/rust/std/src/net).*
